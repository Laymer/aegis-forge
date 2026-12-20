'use strict';
// On Pages show Java-generated snapshots. Only the local app POSTs to the same-origin API.
const ParseLab=(()=>{
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const base='https://www.archon.gg/wow-forever/tier-list/tank-rankings/';
  // Cross-faction, normal, Protection Warrior. Rolling 14-day tables retrieved Dec 20, 2026.
  const bosses=[
    ['Chillhowl','10-player/normal/chillhowl',315,18920],
    ['Elder Tangleclaw','10-player/normal/elder-tangleclaw',453,12032],
    ['Amethrax','10-player/normal/amethrax',318,14221],
    ['Bandalar, Summit Guardian','20-player/normal/bandalar-summit-guardian',492,14999],
    ['Old Gloomlurker','20-player/normal/old-gloomlurker',434,14127],
    ['Gharalis the Abyssal','20-player/normal/gharalis-the-abyssal',357,7065],
    ['Sylvestris Dusksong','20-player/normal/sylvestris-dusksong',456,9289],
    ['Anara Chillwind','20-player/normal/anara-chillwind',362,7400],
    ['Onyxia · custom target','',0,0],
    ['Custom encounter','',0,0]
  ];
  const fields={
    seconds:['Fight length (s)',30,600,1,150],uptime:['Melee uptime (%)',10,100,1,95],
    bonusAp:['Extra attack power',0,3000,1,600],bonusCrit:['Extra crit (%)',0,50,.1,8],
    armor:['Armor after debuffs',0,10000,1,900],ragePerSecond:['Incoming rage / s',0,40,.1,12],
    queueAt:['Queue Heroic at',15,101,1,45],reactionMs:['GCD delay (ms)',0,600,1,80],
    iterations:['Trials per set',100,5000,1,1000],seed:['Random seed',0,2147483647,1,6060]
  };
  const names=Object.fromEntries(Object.entries(PRESETS).map(([k,p])=>[k,p.name]));
  const defaults=()=>Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f[4]]));
  // Fight settings as numbers inside the form's own bounds. A missing, non-numeric, out-of-range or
  // fractional (step 1) value falls back to that field's default. Trials are left out: callers choose their own.
  const settings=get=>Object.fromEntries(Object.entries(fields).filter(([k])=>k!=='iterations').map(([k,[,min,max,step,def]])=>{
    const v=get(k),n=v===''||v==null?NaN:Number(v);
    return [k,Number.isFinite(n)&&n>=min&&n<=max&&(step!==1||Number.isInteger(n))?n:def];
  }));
  const saved=()=>valid(state.saved)?{saved:'Saved set'}:{};
  const getIds=k=>k==='current'?state.ids:k==='saved'?state.saved:PRESETS[k].ids;
  const setName=k=>k==='current'?(names[activePreset(state.ids)]||'Custom set'):k==='saved'?'Saved set':names[k];
  const pct=v=>v<1?'<1':v>99?'>99':num(v,1);
  const signed=x=>(x>0?'+':'')+num(x,1);
  let sample=null,last=null,config={...defaults(),boss:0,compare:'bis',targetDps:315,observedDps:null},imported='';
  function nameplate(ids){
    return `<div class="parse-kit">${[0,14,15].map(n=>icon(DB[ids[n]],32)).join('')}<div><b>${activePreset(ids)?names[activePreset(ids)]:'Custom set'}</b><span>${DB[ids[14]].name} · ${DB[ids[15]].name}</span></div></div>`;
  }
  function benchmark(b){
    const [title,path,dps,count]=bosses[b];
    return path?`<div><small>${b<3?'Barrow Deeps':'Hyjal Summit'} · Normal</small>
      <p><b>${title}</b> · <strong>${dps} DPS</strong> at the 95th percentile</p>
      <span>${num(count)} Protection Warrior parses · 14 days · Both factions</span>
      <p>${anchor(base+path,'Archon snapshot')} · Retrieved 20 Dec 2026</p></div>`:
      '<p>No verified 95th-percentile benchmark bundled. Supply a DPS target or leave it at zero to compare sets alone.</p>';
  }
  function input(k){
    const [title,min,max,step]=fields[k];
    return `<label>${title}<input type="number" name="${k}" required value="${config[k]}" min="${min}" max="${max}" step="${step}"></label>`;
  }
  function setup(){
    const link='http://127.0.0.1:8080/?gear='+state.ids.join('-')+'&ant='+state.anticipation+'#parse';
    const clone='git clone https://github.com/Laymer/aegis-forge.git\ncd aegis-forge\ndocker compose up --build --wait';
    return `<section class="card lab-sheet setup"><h2>${svg('swords')} Run your build locally</h2>
      <p>The public site displays saved Java runs. Run these commands once in PowerShell with Docker Desktop running. Already cloned the project? Update it and run the last line.</p>
      <pre>${clone}</pre>
      <div class="filter"><button type="button" class="link" id="copy-start">${svg('copy',14)} Copy setup</button>
       <a class="btn" href="${link}" rel="noreferrer">Open local build ${svg('arrow',15)}</a></div>
      <p>The link carries your current 17 items and Anticipation rank. Your shopping data stays on this device.</p></section>`;
  }
  function view(){
    sample=activePreset(state.ids)||'fast';
    if(config.compare==='saved'&&!valid(state.saved))config.compare='bis';
    const inputKit=local?state.ids:PRESETS[sample].ids;
    return `<div class="pagehead lab-head"><div><small>Protection Warrior · Level 60</small><h1>Parse Lab</h1></div>
      <span class="lab-mode">${local?'Local · Spring Boot':'Preview · Saved Java runs'}</span></div>
      <div class="lab">
       <div class="lab-left">
        <form class="card lab-sheet" id="scenario">
         <h2>${svg('tune')} ${local?'Simulate a fight':'Compare sample runs'}</h2>
         ${local?'':`<label>Sample gear<select id="sampleSet">${options(names,sample)}</select></label>`}
         <div id="pl-kit">${nameplate(inputKit)}</div>
         ${local?`<div class="filter"><button type="button" class="link" data-nav="equipment">Change equipment</button><small>Anticipation ${state.anticipation}/5</small></div>
           <label>Comparison set<select name="compare">${options({...names,...saved()},config.compare)}</select></label>
           <label>Boss benchmark<select name="boss">${options(Object.fromEntries(bosses.map((b,i)=>[i,b[0]])),config.boss)}</select></label>
           <div id="pl-benchmark">${benchmark(config.boss)}</div>
           <div class="fields"><label>Target DPS<input type="number" min="0" max="100000" step="any" name="targetDps" required value="${config.targetDps}"></label>
           <label>Your logged DPS<input type="number" min="0" max="100000" name="observedDps" step="any" placeholder="Optional" value="${config.observedDps??''}"></label>${input('seconds')}${input('uptime')}</div>
           <p class="hint">A boss selection sets the comparison target. Adjust duration and uptime to match your kill. Adds and phases are excluded.</p>
           <details><summary>Combat settings</summary><div class="fields">${Object.keys(fields).slice(2).map(input).join('')}</div>
           <p class="hint">Extra AP and crit are illustrative raid buffs. Incoming rage is a configurable allowance. Set the Heroic Strike threshold to 101 to disable it.</p></details>
           <details><summary>Use your own DPS sample</summary>
            <p class="hint">Paste 10–5,000 DPS results from comparable Protection Warrior kills. Match boss, difficulty, partition, metric and bracket. Use one column without a header or thousands separators. No player names.</p>
            <textarea name="cohort" aria-label="Comparison DPS values" placeholder="Paste values separated by spaces, commas or newlines"></textarea>
            <input id="dps-file" type="file" accept=".csv,.txt,text/csv,text/plain" aria-label="Read a single column of DPS">
            <button type="button" class="link" id="clear-cohort">Remove sample</button>
           </details>
           <button class="btn gold" type="submit" id="run-parse">${svg('swords',16)} Run simulation</button>
           <div class="filter"><button id="reset-parse" type="button" class="link">Reset settings</button><span id="run-status" role="status"></span></div>`:
           `<p>Compared with Pre-raid BiS over 1,000 trials per set, with 150-second fights and 95% melee uptime. Select a different preset to see its results.</p>
           <div id="pl-benchmark">${benchmark(0)}</div>`}
        </form>
        <div id="pl-logs"></div>
        ${local?'':setup()}
       </div>
       <div class="lab-right">
        <div id="pl-result" aria-live="polite"></div>
        <div id="pl-calib" aria-live="polite"></div>
        <section class="card lab-sheet lab-notes"><h2>${svg('book')} Reading a parse</h2>
          <p>Warcraft Logs evaluates eligible recorded kills against comparable performances. A 95th-percentile damage parse means the DPS is around the top 5% for that comparison. Historical scores can differ from a current ranking. A tank’s damage percentile does not measure survival, threat control or handling of mechanics.</p>
          <p><b>Local percentile</b> ranks your median DPS, or your entered DPS, against the comparison set’s simulated trials or the kills you imported. Half of ties count. Target reached counts fights at or above the chosen DPS goal. It does not predict a Warcraft Logs percentile.</p>
          <details><summary>Model assumptions and sources</summary>
          <p>Single level 63 target, attacking from the front. Two-second incoming swing opportunities, Shield Block on cooldown, then Shield Slam IV, Revenge V and Sunder V. Heroic Strike VIII replaces a white swing at the configured rage threshold. Threat uses a separate approximation with Defiance. Uptime loss is one centered gap. The engine includes Iceblade’s flat frost damage, but omits random item procs, consumables, executes, movement patterns, deaths, raid mechanics and add damage. Health and passive crit exposure are gear indicators only.</p>
          <p>${anchor('https://www.archon.gg/wow-forever/articles/help/rankings-and-parses','Rankings and parses')} · ${anchor('https://www.archon.gg/wow-forever/articles/news/warcraft-logs-on-the-pull-10-podcast','Forever ranking rules')} · ${anchor('https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-rotation-cooldowns-abilities','Tank rotation')} · ${anchor('https://github.com/Laymer/aegis-forge#parse-lab','Model documentation')}</p>
          </details>
        </section>
       </div>
      </div>`;
  }
  function histogram(h){
    const high=Math.max(...h.current,...h.comparison,1),bottom=h.start+h.width*h.current.length;
    return `<div class="pl-bars" role="img" aria-label="Histogram comparing both sets’ simulated DPS. Each pair of bars is a range of ${h.width} DPS.">${h.current.map((v,i)=>{
      const start=h.start+h.width*i;
      return `<div title="${start}–${start+h.width} DPS · ${v} selected, ${h.comparison[i]} reference"><i style="height:${100*v/high}%"></i><i style="height:${100*h.comparison[i]/high}%"></i></div>`;
    }).join('')}</div><div class="pl-axis">${[0,.25,.5,.75,1].map(x=>`<span>${num(h.start+x*(bottom-h.start),0)}</span>`).join('')}</div>`;
  }
  function display(r,labels,p){
    const a=r.current,b=r.comparison,diff=a.median-b.median;
    const source=r.reference==='imported'?num(r.sampleSize)+' imported kills':num(r.sampleSize)+' '+labels[1]+' trials';
    const amount=r.observedPercentile??r.localPercentile;
    const performance=(val,unit)=>`<strong>${val}<em>${unit}</em></strong>`;
    const cols=[
      ['Median DPS',num(a.median,1),num(b.median,1)],['Mean threat / s',num(a.meanTps,0),num(b.meanTps,0)],
      ['Unbuffed health',num(a.gear.hp),num(b.gear.hp)],['Armor',num(a.gear.armor),num(b.gear.armor)],
      ['Hit',a.gear.hit+'%',b.gear.hit+'%'],['Expertise',a.gear.expertise+'%',b.gear.expertise+'%'],
      ['Passive boss crit',a.passiveBossCrit+'%',b.passiveBossCrit+'%']
    ];
    if(p.targetDps>0)cols.splice(1,0,['Trials ≥ '+num(p.targetDps)+' DPS',a.targetPercent+'%',b.targetPercent+'%']);
    $('#pl-result').innerHTML=`<section class="card lab-sheet report">
       <div class="titleline"><h2>${svg('stats')} Damage distribution</h2><small>${num(p.iterations)} trials / set</small></div>
       <div class="pl-metrics">
         <div><small>Median DPS</small>${performance(num(a.median,1),'')}<span>${signed(diff)} vs comparison</span></div>
         <div><small>Middle 80%</small>${performance(num(a.p10,0)+'–'+num(a.p90,0),'')}<span>DPS per full fight</span></div>
         <div><small>Target reached</small>${performance(a.targetPercent==null?'—':num(a.targetPercent,1)+'%','')}<span>${p.targetDps>0?'Trials ≥ '+num(p.targetDps)+' DPS':'No target entered'}</span></div>
       </div>
       <div class="pl-legend"><span>${labels[0]}</span><span>${labels[1]}</span></div>
       ${histogram(r.histogram)}
       <div class="pl-axis-label">Damage per second</div>
       <div class="pl-pct"><div><small>Local percentile</small><strong>${pct(amount)}</strong></div><div>
         <b>${p.observedDps!=null?'Logged '+num(p.observedDps)+' DPS':'Median of '+labels[0]} against ${source}</b>
         <p>Sample median ${num(r.referenceMedian,1)} · P95 ${num(r.referenceP95,1)} DPS. Target reached uses the DPS goal. This percentile uses the full comparison sample.</p>
         ${p.observedDps!=null?`<p>Simulated median percentile against the same sample · ${pct(r.localPercentile)}</p>`:''}</div></div>
       <p class="hint">${p.seconds} seconds · ${p.uptime}% uptime · +${p.bonusAp} AP · +${p.bonusCrit}% crit · ${p.armor} target armor · ${p.ragePerSecond} rage/s · Queue at ${p.queueAt} · ${p.reactionMs} ms delay · Seed ${p.seed}</p>
       </section>
       <section class="card lab-sheet"><h2>${svg('shield')} Tank comparison</h2>
         <div class="pl-grid"><small>Metric</small><b>${labels[0]}</b><b>${labels[1]}</b>
         ${cols.map(c=>`<span>${c[0]}</span><span>${c[1]}</span><span>${c[2]}</span>`).join('')}</div>
         <p class="hint">${a.gear.hit<8?num(8-a.gear.hit)+' percentage points short of the hit cap. ':'Hit cap reached. '}${a.gear.expertise<6.5?num(6.5-a.gear.expertise)+' points of dodge reduction still available. ':''}Passive boss crit assumes no active Shield Block. Verify incoming damage with your healers.</p></section>
       <section class="card lab-sheet"><div class="titleline"><h2>${svg('swords')} Ability breakdown</h2><button class="link" type="button" id="export-parse">Export JSON</button></div>
        <p class="hint">${labels[0]} · averages per fight</p>
        <div class="pl-grid attacks"><small>Ability</small><small>Attempts</small><small>Landed</small><small>DPS</small>
         ${a.abilities.map(row=>`<span>${row.name}</span><span>${num(row.attempts,1)}</span><span>${num(row.landed,1)}</span><span>${num(row.dps,1)}</span>`).join('')}</div>
       </section>`;
    $('#export-parse').onclick=()=>{
      const file=new Blob([JSON.stringify({model:'shield-1',sets:labels,benchmark:bosses[config.boss],request:p,result:r},null,2)],{type:'application/json'});
      const url=URL.createObjectURL(file),a=document.createElement('a');
      a.href=url;a.download='aegis-parse.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    document.dispatchEvent(new CustomEvent('parse:result',{detail:{result:r,request:p,labels}}));
  }
  function example(){
    config.boss=0;
    $('#pl-kit').innerHTML=nameplate(PRESETS[sample].ids);
    display(PARSE_SAMPLES[sample],[names[sample],names.bis],{...defaults(),targetDps:315,observedDps:null,cohort:[],
      ids:PRESETS[sample].ids,compareIds:PRESETS.bis.ids,anticipation:5});
  }
  function parseCohort(text){
    if(!text.trim())return [];
    const rows=text.trim().split(/[\s,;]+/);
    if(rows.length<10||rows.length>5000||rows.some(v=>!/^\d+(?:\.\d+)?$/.test(v)||Number(v)>100000))
      throw Error('Use 10–5,000 plain DPS numbers, from 0 to 100,000. Remove headers and player names.');
    return rows.map(Number);
  }
  function bind(){
    if(typeof LogsLab==='object')LogsLab.bind();
    if(!local){
      example();
      $('#sampleSet').onchange=e=>{sample=e.target.value;example()};
      $('#copy-start').onclick=()=>copy($('.setup pre').textContent,'Setup copied.');
      return;
    }
    const form=$('#scenario'),f=form.elements,box=$('#pl-result'),status=$('#run-status');
    f.cohort.value=imported;
    const fail=text=>{status.textContent=text;status.className='warn'};
    form.oninput=()=>{box.classList.add('outdated');status.className='';status.textContent='Run to update';last=null;config={...config,...settings(k=>f[k]?.value)}};
    f.boss.onchange=()=>{
      f.targetDps.value=bosses[f.boss.value][2];
      $('#pl-benchmark').innerHTML=benchmark(Number(f.boss.value));
      f.cohort.value='';f.observedDps.value='';$('#dps-file').value='';imported='';
      fail('New encounter. Check settings and run again.');
    };
    $('#clear-cohort').onclick=()=>{f.cohort.value='';$('#dps-file').value='';imported='';form.oninput()};
    $('#dps-file').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>100000)throw Error('Use a file smaller than 100 KB.');
        const contents=await file.text();parseCohort(contents);f.cohort.value=contents;form.oninput();
      }catch(err){f.cohort.value='';e.target.value='';fail(err.message)}
    };
    $('#reset-parse').onclick=()=>{last=null;imported='';config={...defaults(),boss:0,compare:'bis',targetDps:315,observedDps:null};render()};
    async function run(event){
      event?.preventDefault();
      if(!form.reportValidity())return;
      const button=$('#run-parse');
      try{
        const inputs=Object.fromEntries(Object.keys(fields).map(k=>[k,Number(f[k].value)]));
        const cohort=parseCohort(f.cohort.value);
        const compare=f.compare.value,boss=Number(f.boss.value);
        const targetDps=Number(f.targetDps.value),observedDps=f.observedDps.value===''?null:Number(f.observedDps.value);
        const p={ids:state.ids.slice(),compareIds:getIds(compare).slice(),anticipation:state.anticipation,...inputs,targetDps,observedDps,cohort};
        const labels=[setName('current'),setName(compare)];
        const key=JSON.stringify(p);
        if(last?.key===key){display(last.result,labels,p);box.classList.remove('outdated');status.textContent='Complete';return}
        config={...inputs,compare,boss,targetDps,observedDps};imported=f.cohort.value;
        status.className='';status.textContent='Running…';button.disabled=true;
        const revision=new FormData(form);
        const response=await fetch('/api/v1/simulate',{method:'POST',headers:{'Content-Type':'application/json'},body:key,signal:AbortSignal.timeout(60000)});
        if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Spring Boot is unavailable. Check docker compose ps.');
        const result=await response.json();
        if(!response.ok)throw Error(result.error||'Simulation failed.');
        if(!form.isConnected)return;
        if([...revision].some(([k,v])=>typeof v==='string' && f[k].value!==v)){fail('Inputs changed. Run again.');return}
        last={key,result};display(result,labels,p);box.classList.remove('outdated');
        status.textContent='Complete';
        if(event&&matchMedia('(max-width:900px)').matches)box.scrollIntoView({block:'start'});
      }catch(error){
        fail(error.message);
        if(!box.children.length)box.innerHTML='<section class="card lab-sheet"><h2>Simulation unavailable</h2><p>Start the Compose stack and open its local address. Check the form and try again.</p></section>';
      }finally{button.disabled=false}
    }
    form.onsubmit=run;
    run();
  }
  // Read-only: the fight settings last typed or run in Parse Lab, or the defaults if never opened.
  return {view,bind,settings:()=>settings(k=>config[k]),clean:settings};
})();
