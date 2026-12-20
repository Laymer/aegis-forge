'use strict';
// Parse Lab calibration: import a Warcraft Logs fight (local API or paste-in), fill the
// scenario form and compare simulated with logged ability DPS. Pure logic lives in logs.js.
const LogsLab=(()=>{
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  let report=null,pick=0,last=null,filled=null;
  const fight=()=>report?.fights[pick];
  const clock=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
  const share=(n,a)=>a.swings?num(100*n/a.swings,1):0;
  const say=(text,warn)=>{const s=$('#log-status');if(s){s.textContent=text;s.className=warn?'warn':''}};
  const history=()=>logHistoryClean(read('parses'));

  function card(){
    return `<section class="card lab-sheet logs"><h2>${svg('book')} Import a logged fight</h2>
      ${local?`<label>Warcraft Logs report code or link<input id="log-code" maxlength="200" autocomplete="off" spellcheck="false" placeholder="16 letters and digits"></label>
       <div class="filter"><button type="button" class="btn" id="log-fetch">Import report</button></div>
       <p class="hint">Needs Warcraft Logs keys in <code>.env</code>. Only the report code is sent. Kills with a Protection Warrior are listed.</p>`:''}
      <details${local?'':' open'}><summary>Paste an import</summary>
       <p class="hint">Paste an aegis-logs-1 JSON export from the local app. It stays in this browser.</p>
       <textarea id="log-paste" aria-label="aegis-logs-1 JSON"></textarea>
       <input id="log-file" type="file" accept=".json,application/json" aria-label="Read an aegis-logs-1 file">
       <button type="button" class="link" id="log-read">Read import</button></details>
      <div id="log-pick">${picker()}</div>
      <span id="log-status" role="status"></span></section>`;
  }

  function picker(){
    const f=fight();if(!f)return '';
    const a=f.avoidance,g=logGear(f),speed=DB[f.gear[14]]?.stats.speed||0;
    const link=g.complete&&valid(g.ids)?'?gear='+g.ids.join('-')+'&ant='+state.anticipation+'#equipment':'';
    return `<label>Logged fight<select id="log-fight">${report.fights.map((x,i)=>`<option value="${i}"${i===pick?' selected':''}>${logEsc(x.encounter)} · ${logEsc(x.player)} · ${clock(x.seconds)} · ${num(x.dps,1)} DPS</option>`).join('')}</select></label>
      <p class="hint">${logEsc(report.title)}${report.truncated?' · Some pulls were left out':''} · ${num(f.seconds,1)} s · ${num(f.dps,1)} DPS · ${num(f.rageGained)} rage gained</p>
      <p class="hint">Incoming swings ${num(a.swings)} · Miss ${share(a.miss,a)}% · Dodge ${share(a.dodge,a)}% · Parry ${share(a.parry,a)}% · Block ${share(a.block,a)}%</p>
      <p class="hint">${g.missing.length?num(g.missing.length)+' logged items are not in the catalogue: '+g.missing.map(logEsc).join(', ')+'.':g.complete?'Every logged item is in the catalogue.':'Some slots were empty in the log.'}${link?' <a href="'+link+'">Open the logged gear</a>':''}${speed?'':' The main hand has no catalogue speed, so uptime stays manual.'}</p>
      <div class="filter">${local?'<button type="button" class="btn gold" id="log-fill">Fill Parse Lab</button>':''}<button type="button" class="link" id="log-export">Export import</button></div>
      <ul class="hint" id="log-notes"></ul>`;
  }

  function compare(){
    const box=$('#pl-calib'),f=fight();
    if(!box)return;
    if(!f||!last){box.innerHTML='';return}
    const c=logCompare(last.result.current.abilities,f),p=last.request;
    const matched=filled&&filled.key===report.code+'/'+f.id&&p.seconds===filled.values.seconds;
    const past=logHistoryGet(history(),f.encounter).slice(-8).reverse();
    const cell=x=>`<span class="${Math.abs(x)>=5?'warn':''}">${x>0?'+':''}${num(x,1)}</span>`;
    box.innerHTML=`<section class="card lab-sheet"><div class="titleline"><h2>${svg('stats')} Simulated against logged</h2>${local?'<button class="link" type="button" id="log-save">Record in history</button>':''}</div>
      <p class="hint">${logEsc(last.labels[0])} · ${logEsc(f.encounter)} · ${matched?'Parse Lab was filled from this fight.':local?'Fill Parse Lab from this fight and run again to calibrate.':'Saved runs use 150 seconds and default settings. Run locally to calibrate.'}</p>
      <div class="pl-grid attacks"><small>Ability</small><small>Simulated DPS</small><small>Logged DPS</small><small>Gap</small>
       ${c.rows.map(r=>`<span>${r.name}</span><span>${num(r.sim,1)}</span><span>${num(r.logged,1)}</span>${cell(r.diff)}`).join('')}
       <span>Modelled total</span><span>${num(c.simulated,1)}</span><span>${num(c.logged,1)}</span>${cell(c.simulated-c.logged)}
       ${c.other.dps?`<span>Not modelled</span><span>—</span><span>${num(c.other.dps,1)}</span><span>—</span>`:''}</div>
      <p class="hint">Ability error ${c.error==null?'—':num(c.error,1)+'%'} · Total bias ${c.bias==null?'—':(c.bias>0?'+':'')+num(c.bias,1)+'%'}. Error sums the absolute gaps over modelled abilities. ${c.other.names.length?'Not modelled: '+c.other.names.map(logEsc).join(', ')+'.':''} Simulated values are per-fight averages of the selected set. Logged values come from one pull.</p>
      ${past.length?`<p class="hint"><b>${logEsc(f.encounter)} history</b> · ${past.map(e=>`${new Date(e.ts).toISOString().slice(0,10)} ${e.error==null?'—':num(e.error,1)+'%'}${e.calibrated?'':'*'}`).join(' · ')}</p><p class="hint">${past.some(e=>!e.calibrated)?'* Recorded without filling from the fight. ':''}A lasting error decides when shield-1 needs a new version.</p>`:''}
      </section>`;
    const save=$('#log-save');
    if(save)save.onclick=()=>{
      storeLocal('parses',logHistoryAdd(history(),f.encounter,{ts:Date.now(),model:'shield-1',code:report.code,fight:f.id,
        seconds:p.seconds,simDps:c.simulated,loggedDps:c.logged,error:c.error,bias:c.bias,calibrated:!!matched}));
      compare();say('Recorded in this browser.');
    };
  }

  function load(r,text){
    report=r;pick=0;filled=null;
    $('#log-pick').innerHTML=picker();bindPick();compare();
    say(text);
  }

  function fill(){
    const f=fight(),form=$('#scenario');if(!f||!form)return;
    const c=logCalibrate(f,DB[f.gear[14]]?.stats.speed||0),el=form.elements;
    const option=[...el.boss.options].find(o=>o.text===f.encounter)||[...el.boss.options].find(o=>o.text==='Custom encounter');
    if(option&&el.boss.value!==option.value){el.boss.value=option.value;el.boss.dispatchEvent(new Event('change'))}
    for(const [k,v] of Object.entries(c.values))el[k].value=v;
    el.observedDps.value=c.observedDps;
    form.dispatchEvent(new Event('input',{bubbles:true}));
    filled={key:report.code+'/'+f.id,values:c.values};
    $('#log-notes').innerHTML=c.notes.map(n=>`<li>${logEsc(n)}</li>`).join('');
    say('Filled from the log. Run the simulation to compare.');
  }

  function bindPick(){
    const sel=$('#log-fight');if(!sel)return;
    sel.onchange=()=>{pick=Number(sel.value);filled=null;$('#log-pick').innerHTML=picker();bindPick();compare()};
    const fillBtn=$('#log-fill');if(fillBtn)fillBtn.onclick=fill;
    $('#log-export').onclick=()=>{
      const file=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(file),a=document.createElement('a');
      a.href=url;a.download='aegis-logs.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
  }

  function bind(){
    const box=$('#pl-logs');if(!box)return;
    box.innerHTML=card();bindPick();compare();
    $('#log-read').onclick=()=>{try{load(logParse($('#log-paste').value),'Import read.')}catch(e){say(e.message,true)}};
    $('#log-file').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{if(file.size>300000)throw Error('Use a file smaller than 300 KB.');load(logParse(await file.text()),'Import read.')}
      catch(err){e.target.value='';say(err.message,true)}
    };
    const go=$('#log-fetch');
    if(go)go.onclick=async()=>{
      const code=logCode($('#log-code').value);
      if(!code){say('Use the 16-letter report code or a report link.',true);return}
      go.disabled=true;say('Importing…');
      try{
        const response=await fetch('/api/v1/logs/'+code,{credentials:'omit',signal:AbortSignal.timeout(90000)});
        if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Spring Boot is unavailable. Check docker compose ps.');
        const body=await response.json();
        if(!response.ok)throw Error(body.error||'Import failed.');
        if(Array.isArray(body.fights)&&!body.fights.length)throw Error('No Protection Warrior kills in that report.');
        const r=logClean(body);
        load(r,'Imported '+num(r.fights.length)+' pulls.');
      }catch(e){say(e.name==='TimeoutError'?'Warcraft Logs took too long. Try again.':e.message,true)}
      finally{go.disabled=false}
    };
  }

  // parse.js announces every displayed result, including the saved Pages samples.
  document.addEventListener('parse:result',e=>{last=e.detail;compare()});
  // The journal reads the loaded report (validated by logClean) to offer its fights as peers.
  return {bind,current:()=>report};
})();
