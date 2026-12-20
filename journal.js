'use strict';
// #journal view: armory import, dated snapshots, charts and peers. Pure logic lives in armory.js.
// Loaded before app.js and called only after it has run, so app helpers (state, render, say,
// change, save, icon, svg, num, gold, read, storeLocal, copy) are available here.
const Journal=(()=>{
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const runbook='https://github.com/Laymer/aegis-forge/blob/main/'+Armory.RUNBOOK;
  const esc=Armory.esc;
  let journal=null,pending=null,peerAt=0,busy=false,note='';
  // Peer sources: {label, list:()=>[{text, result:()=>Armory result}]}. The Warcraft Logs import
  // (calibrate.js) registers one when it is loaded. Rankings rows (logPeers) are deferred, see ROADMAP.md.
  const peerSources=[];
  if(typeof LogsLab==='object')peerSources.push({label:'Logged fights imported in Parse Lab',
    list:()=>(LogsLab.current()?.fights||[]).map(f=>({text:`${f.encounter} · ${f.player||'Unnamed'} · ${num(f.dps,1)} DPS`,result:()=>Armory.fromLog(f)}))});
  // Parses recorded in Parse Lab history (aegis-v1-parses), newest first, for linking to a snapshot.
  const parses=()=>typeof logHistoryClean!=='function'?[]:Object.entries(logHistoryClean(read('parses')))
    .flatMap(([boss,list])=>list.map(e=>({ts:e.ts,log:Armory.cleanLog({code:e.code,fight:e.fight,boss,dps:e.loggedDps})})))
    .filter(x=>x.log).sort((a,b)=>b.ts-a.ts).slice(0,20);
  const parseText=l=>`${esc(l.boss)}${l.dps==null?'':' · '+num(l.dps,1)+' DPS'}${l.code?' · '+l.code+'#'+l.fight:''}`;
  function load(){
    if(journal)return journal;
    const raw=read('journal'),{journal:j,skipped}=Armory.salvage(raw??Armory.empty());
    journal=j;
    if(skipped){
      // Keep the unreadable original once, so a catalogue change never silently erases the journal.
      if(read('journal-backup')==null)storeLocal('journal-backup',raw);
      note=`!${skipped} saved journal ${skipped===1?'entry no longer matches':'entries no longer match'} this catalogue and ${skipped===1?'was':'were'} skipped. The original is kept under aegis-v1-journal-backup.`;
    }
    return journal;
  }
  const store=()=>storeLocal('journal',journal);
  const last=()=>journal.snapshots.at(-1)||null;
  const nameOf=id=>id==null?'<em>Empty</em>':DB[id]?DB[id].name:'<em>Not in catalogue</em>';
  const chip=id=>DB[id]?`<span class="jr-item q${DB[id].q}">${icon(DB[id],24)}${DB[id].name}</span>`:`<span class="jr-item">${nameOf(id)}</span>`;
  const value=(k,v)=>v==null?'—':k==='spent'?gold(v,0):k==='hit'||k==='exp'?num(v)+'%':k==='median'?num(v,1):num(v,0);

  function chart([key,title]){
    const pts=Armory.series(journal.snapshots,key);
    const head=`<div class="jr-charthead"><small>${title}</small><b>${pts.length?value(key,key==='spent'?pts.at(-1).value*10000:pts.at(-1).value):'—'}</b></div>`;
    if(!pts.length)return `<figure class="jr-chart">${head}<p class="tiny">No values yet.${key==='median'?' Median DPS comes from the local API or a matching saved sample.':''}</p></figure>`;
    const W=260,H=110,L=40,R=10,T=10,B=20;
    // Even spacing in date order, so several snapshots on one day stay readable.
    const t=pts.map((p,i)=>i),t0=0,t1=pts.length-1;
    let lo=Math.min(...pts.map(p=>p.value)),hi=Math.max(...pts.map(p=>p.value));
    if(lo===hi){lo-=1;hi+=1}
    const x=v=>t1===t0?(L+W-R)/2:L+(v-t0)/(t1-t0)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
    const xy=pts.map((p,i)=>[x(t[i]),y(p.value)]);
    const lab=v=>num(v,key==='hit'||key==='exp'||key==='median'?1:0);
    return `<figure class="jr-chart">${head}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title} over ${pts.length} snapshots, from ${lab(pts[0].value)} on ${pts[0].date} to ${lab(pts.at(-1).value)} on ${pts.at(-1).date}">
      <line class="grid" x1="${L}" x2="${W-R}" y1="${T}" y2="${T}"/><line class="grid" x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}"/>
      <text x="${L-6}" y="${T+4}" text-anchor="end">${lab(hi)}</text><text x="${L-6}" y="${H-B+4}" text-anchor="end">${lab(lo)}</text>
      <text x="${L}" y="${H-4}">${pts[0].date}</text>${pts.length>1?`<text x="${W-R}" y="${H-4}" text-anchor="end">${pts.at(-1).date}</text>`:''}
      ${xy.length>1?`<polyline points="${xy.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`:''}
      ${xy.map(([a,b],i)=>`<g><circle class="dot" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4"/><circle class="hit" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="11"><title>${pts[i].date} · ${title} ${lab(pts[i].value)}${key==='spent'?'g':''}</title></circle></g>`).join('')}
    </svg></figure>`;
  }
  function report(){
    if(!pending)return '';
    const {result:r,merged:m}=pending;
    const mapped=r.ids.filter(id=>id!==null).length;
    return `<div class="jr-report">
      <p><b>${r.name?esc(r.name)+' · ':''}${mapped} of 17 slots mapped</b> from ${{armory:'armory JSON',api:'the armory API',positional:'17 positional IDs',list:'an item list',log:'a logged fight'}[r.source]}.
        ${r.ignored.length?`Ignored: ${r.ignored.map(esc).join(', ')}.`:''}</p>
      ${r.missing.length?`<div class="warn"><b>Missing from the catalogue</b><ul>${r.missing.map(x=>`<li>${x.n==null?'Unknown slot':SLOTS[x.n]} · item ${x.id}${x.name?' · '+esc(x.name):''} · <a href="https://www.wowhead.com/forever/item=${x.id}" target="_blank" rel="noopener noreferrer">Tooltip</a></li>`).join('')}</ul>
        <p class="tiny">Add an item with the ${anchor(runbook,'add-catalog-item runbook')}. Take stats from the tooltip, never estimate them.</p></div>`:''}
      ${r.issues.length?`<ul class="warn">${r.issues.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
      ${m.filled.length?`<p class="muted">Kept from your current set: ${m.filled.map(n=>SLOTS[n]).join(', ')}.</p>`:''}
      ${m.conflicts.length?`<ul class="warn">${m.conflicts.map(c=>`<li>${SLOTS[c.n]}: ${c.text}</li>`).join('')}</ul>`:''}
      <div class="jr-grid">${m.ids.map((id,n)=>`<div class="${m.filled.includes(n)?'jr-kept':''}"><small>${SLOTS[n]}</small>${chip(id)}</div>`).join('')}</div>
      <div class="filter jr-actions">
        <button class="btn gold" data-j="equip" ${m.ok?'':'disabled'}>Equip imported set</button>
        <label class="jr-inline">Peer name <input id="jr-peername" maxlength="40" value="${esc(r.name)}" placeholder="Example Tank"></label>
        <button class="btn" data-j="peer">Add as peer</button>
      </div>
      ${m.ok?'':'<p class="warn">Resolve the conflicts before equipping. You can still add the import as a peer.</p>'}</div>`;
  }
  function snapshots(){
    const s=journal.snapshots;
    if(!s.length)return '<p>No snapshots yet. Save your equipped set to start the journal.</p>';
    const prev=s.at(-2)||null,latest=last(),fresh=Armory.newGear(prev?.ids,latest.ids),lines=prev?Armory.newLines(prev.ids,latest.ids):[];
    return `<div class="rankwrap"><table class="jr-table"><thead><tr><th>Date</th><th>Health</th><th>Hit</th><th>Expertise</th><th>Defense</th><th>Median DPS</th><th>Gold spent</th><th>Parse</th><th>Note</th><th><span class="sr">Remove</span></th></tr></thead><tbody>
      ${s.map((x,i)=>`<tr><td>${x.date}</td><td>${num(x.hp,0)}</td><td>${num(x.hit)}%</td><td>${num(x.exp)}%</td><td>${x.def}</td>
        <td>${x.median==null?'—':num(x.median,1)+` <em>${x.medianSource}</em>`}</td><td>${gold(x.spent,0)}</td><td>${x.log?parseText(x.log):'—'}</td><td>${esc(x.note)}</td>
        <td><button class="link" data-j="del" data-i="${i}" aria-label="Remove snapshot ${x.date}">${svg('close',14)}</button></td></tr>`).join('')}
    </tbody></table></div>
    ${prev?`<h3 class="gap">New since ${prev.date}</h3>${fresh.length?`<p>${fresh.map(g=>chip(g.id)).join(' ')}</p>
      <button class="btn" data-j="owned" ${lines.length?'':'disabled'}>Mark ${lines.length} shopping ${lines.length===1?'line':'lines'} owned</button>
      <p class="tiny">Ticks the shopping-list lines for the new slots, using your Lionheart route. Gear from dungeons, quests or reputation has no line.</p>`:'<p class="muted">Same items as the previous snapshot.</p>'}`:''}`;
  }
  function peers(){
    const p=journal.peers;
    const picks=peerSources.flatMap(s=>s.list().map(x=>({...x,source:s.label})));
    const hook=(picks.length?`<div class="filter jr-actions"><label class="jr-inline">Logged gear <select id="jr-src">${picks.map((x,i)=>`<option value="${i}">${esc(x.source)} · ${esc(x.text)}</option>`).join('')}</select></label>
      <button class="btn" data-j="src">Import logged gear</button></div>`:peerSources.length?'<p class="tiny">Import a Warcraft Logs report in Parse Lab to use its logged gear here.</p>':'')+
      '<p class="tiny">Warcraft Logs rankings as a peer source are not built yet.</p>';
    if(!p.length)return `<p>Import a Protection Warrior above, the same way as your own gear, then choose <b>Add as peer</b>.</p>${hook}`;
    peerAt=Math.min(peerAt,p.length-1);
    const c=Armory.compare(state.ids,p[peerAt],state.anticipation),mine=stats(state.ids,state.anticipation);
    return `<label class="setting">Peer <select id="jr-peer">${p.map((x,i)=>`<option value="${i}" ${i===peerAt?'selected':''}>${esc(x.name)} · ${x.date}</option>`).join('')}</select></label>
      <p>${c.shared} of 17 slots match your equipped set.${p[peerAt].missing.length?` ${p[peerAt].missing.length} of their items are not in this catalogue (${p[peerAt].missing.join(', ')}).`:''}</p>
      ${c.stats?`<div class="pl-grid"><small>Stat</small><b>You</b><b>${esc(p[peerAt].name)}</b>${[['hp','Health'],['hit','Hit'],['exp','Expertise'],['def','Defense'],['bv','Block value']].map(([k,t])=>`<span>${t}</span><span>${value(k,mine[k])}</span><span>${value(k,c.stats[k])}</span>`).join('')}</div>`:'<p class="muted">Stats need all 17 of their items in the catalogue.</p>'}
      <div class="rankwrap"><table class="jr-table"><thead><tr><th>Slot</th><th>You</th><th>${esc(p[peerAt].name)}</th></tr></thead><tbody>
      ${c.rows.map(r=>`<tr class="${r.same?'jr-same':''}"><th>${r.slot}</th><td>${chip(r.mine)}</td><td>${chip(r.theirs)}</td></tr>`).join('')}</tbody></table></div>
      <button class="link" data-j="unpeer">Remove this peer</button>${hook}`;
  }
  function view(){
    load();
    const prev=last(),spent=(prev?.spent||0)+Armory.newCost(prev?.ids||null,state.ids);
    return `<div class="pagehead"><div><small>Armory · Snapshots · Peers</small><h1>Gear journal</h1></div></div>
    <div class="journal" id="journal">
     <section class="card sheet"><h2>${svg('copy',21)} Import gear</h2>
      <p>Paste a Blizzard Profile API equipment JSON, an Aegis Forge share link, or item IDs from an addon export. Seventeen IDs in slot order are read by position. Other lists fill slots by item type.</p>
      <textarea id="jr-paste" aria-label="Armory JSON or item IDs" placeholder='{"equipped_items":[{"item":{"id":12640},"slot":{"type":"HEAD"}}]}  or  12640 287024 …'></textarea>
      <div class="filter jr-actions"><input id="jr-file" type="file" accept=".json,.txt,application/json,text/plain" aria-label="Read an armory or ID file">
       <button class="btn" data-j="read">Read paste</button></div>
      ${local?`<form id="jr-api" class="jr-api"><label>Realm <input name="realm" value="forever" required pattern="[a-z]+(-[a-z]+)*" maxlength="40"></label>
        <label>Character <input name="name" required maxlength="25" placeholder="firstname-surname"></label>
        <button class="btn" type="submit" ${busy?'disabled':''}>${busy?'Fetching…':'Fetch from armory'}</button></form>
        <p class="tiny">Uses the local Spring Boot API. It needs Battle.net client keys in <code>.env</code>. Forever is realmless: keep <code>forever</code> as the realm.</p>`:
        '<p class="tiny">The armory fetch runs only in the local Spring Boot app, with your own Battle.net keys. On this public site, paste instead.</p>'}
      <p id="jr-status" role="status" class="${note.startsWith('!')?'warn':'muted'}">${esc(note.replace(/^!/,''))}</p>
      ${report()}
     </section>
     <section class="card sheet"><h2>${svg('save',21)} Snapshots</h2>
      <form id="jr-snap" class="jr-api"><label>Date <input type="date" name="date" required value="${Armory.today()}"></label>
       <label>Gold spent <input type="number" name="spent" min="0" max="1000000" step="0.0001" required value="${spent/10000}"></label>
       <label>Note <input name="note" maxlength="80" placeholder="Optional"></label>
       ${parses().length?`<label>Parse <select name="log"><option value="">None</option>${parses().map((x,i)=>`<option value="${i}">${parseText(x.log)}</option>`).join('')}</select></label>`:''}
       <button class="btn gold" type="submit" ${busy?'disabled':''}>Save equipped set</button></form>
      <p class="tiny">Gold spent defaults to the previous total plus today’s prices for new purchases. ${local?'Median DPS comes from a local run with the example.json settings and your Anticipation rank.':'Median DPS comes from the saved Java sample when the set matches a preset at Anticipation 5.'} ${credit()}</p>
      <div class="filter"><button class="link" data-j="export" ${journal.snapshots.length||journal.peers.length?'':'disabled'}>Export JSON</button>
       <label class="link jr-file">Import JSON <input id="jr-import" type="file" accept=".json,application/json"></label></div>
      <p class="tiny">Export saves snapshots and peers in one file. Import checks every entry against this catalogue and replaces the journal on this device.</p>
     </section>
     <section class="card sheet jr-wide"><h2>${svg('book',21)} History</h2>${snapshots()}</section>
     <section class="card sheet jr-wide"><h2>${svg('stats',21)} Progress</h2>
      <div class="jr-charts">${Armory.METRICS.map(chart).join('')}</div>
      <p class="tiny">Each chart has its own scale. Points are evenly spaced in date order. Hover a point for its date and value. Stats are unbuffed planner estimates.</p>
     </section>
     <section class="card sheet jr-wide"><h2>${svg('swords',21)} Peers</h2>${peers()}</section>
    </div>`;
  }
  function say2(text,bad){note=(bad?'!':'')+text;const el=$('#jr-status');if(el){el.textContent=text;el.className=bad?'warn':'muted'}}
  function accept(result){pending={result,merged:Armory.merge(result,state.ids)};note='';render()}
  async function median(ids){
    if(!local)return null;
    const body={ids,compareIds:PRESETS.bis.ids,anticipation:state.anticipation,seconds:150,uptime:95,bonusAp:600,bonusCrit:8,armor:900,
      ragePerSecond:12,queueAt:45,reactionMs:80,iterations:1000,seed:6060,targetDps:315,observedDps:null,cohort:[]};
    try{
      const r=await fetch('/api/v1/simulate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
      const x=r.ok&&r.headers.get('content-type')?.includes('application/json')?await r.json():null;
      return Number.isFinite(x?.current?.median)?x.current.median:null;
    }catch{return null}
  }
  async function readFile(input,max){
    const f=input.files[0];if(!f)return null;
    if(f.size>max)throw Error(`Use a file smaller than ${max/1000} KB.`);
    return f.text();
  }
  const actions={
    read(){try{accept(Armory.parse($('#jr-paste').value))}catch(e){say2(e.message,true)}},
    equip(){if(pending?.merged.ok){const ids=pending.merged.ids;pending=null;change(ids,activePreset(ids)||'bis');say('Imported set equipped. Undo restores the previous set.')}},
    peer(){
      try{
        const p=Armory.peer({...pending.result,name:$('#jr-peername').value});
        journal.peers=[...journal.peers.filter(x=>x.name!==p.name),p].slice(-50);peerAt=journal.peers.length-1;
        store();pending=null;render();say(p.name+' added as a peer.');
      }catch(e){say2(e.message,true)}
    },
    src(){
      const picks=peerSources.flatMap(s=>s.list()),x=picks[Number($('#jr-src')?.value)];
      if(x)try{accept(x.result())}catch(e){say2(e.message,true)}
    },
    unpeer(){journal.peers.splice(peerAt,1);peerAt=0;store();render()},
    del(i){journal.snapshots.splice(i,1);store();render()},
    owned(){
      const s=journal.snapshots,lines=Armory.newLines(s.at(-2).ids,s.at(-1).ids);
      for(const l of lines)state.owned[l.id]=true;
      save();render();say(lines.length+' shopping '+(lines.length===1?'line':'lines')+' marked owned.');
    },
    export(){
      const file=new Blob([JSON.stringify(journal,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(file),a=document.createElement('a');
      a.href=url;a.download='aegis-journal-'+Armory.today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }
  };
  function bind(){
    const root=$('#journal');
    root.onclick=e=>{const b=e.target.closest('button[data-j]');if(b&&!b.disabled)actions[b.dataset.j](Number(b.dataset.i))};
    $('#jr-peer')?.addEventListener('change',e=>{peerAt=Number(e.target.value);render()});
    $('#jr-file').onchange=async e=>{
      try{const t=await readFile(e.target,200000);if(t!=null){$('#jr-paste').value=t;actions.read()}}catch(err){e.target.value='';say2(err.message,true)}
    };
    $('#jr-import').onchange=async e=>{
      try{
        const t=await readFile(e.target,1000000);if(t==null)return;
        let data;try{data=JSON.parse(t)}catch{throw Error('This file is not JSON.')}
        journal=Armory.check(data);store();render();say(`Journal imported · ${journal.snapshots.length} snapshots, ${journal.peers.length} peers.`);
      }catch(err){e.target.value='';say2(err.message,true)}
    };
    $('#jr-snap').onsubmit=async e=>{
      e.preventDefault();
      const f=e.target.elements,spent=Math.round(Number(f.spent.value)*10000),ids=state.ids.slice();
      const log=f.log&&f.log.value!==''?parses()[Number(f.log.value)]?.log??null:null;
      if(!e.target.reportValidity())return;
      busy=true;say2(local?'Running the local simulation…':'');
      try{
        const m=await median(ids);
        const snap=Armory.snapshot({date:f.date.value,ids,anticipation:state.anticipation,spent,note:f.note.value,log,median:m,medianSource:m===null?null:'api'});
        journal.snapshots=Armory.sorted([...journal.snapshots,snap]).slice(-500);store();note='';say('Snapshot saved for '+snap.date+'.');
      }catch(err){note='!'+err.message}
      finally{busy=false;render()}
    };
    const api=$('#jr-api');
    if(api)api.onsubmit=async e=>{
      e.preventDefault();
      const f=api.elements,realm=f.realm.value.trim().toLowerCase(),name=f.name.value.trim().toLowerCase();
      busy=true;say2('Fetching…');api.querySelector('button').disabled=true;
      try{
        const r=await fetch(`/api/v1/armory/${encodeURIComponent(realm)}/${encodeURIComponent(name)}`,{signal:AbortSignal.timeout(20000)});
        if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Spring Boot is unavailable. Check docker compose ps.');
        const x=await r.json();
        if(!r.ok)throw Error(typeof x.error==='string'?x.error:'Armory request failed.');
        busy=false;accept(Armory.parse(JSON.stringify(x)));
      }catch(err){busy=false;note='!'+err.message;render()}
    };
  }
  return {view,bind,peerSources};
})();
