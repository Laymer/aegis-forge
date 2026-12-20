'use strict';
// BiS gap view and upgrade ranking on #equipment. Pure logic lives in gap.js. Loaded after app.js,
// so it registers its action and draws once more when it arrives.
const BisView=(()=>{
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
  // Parse Lab's current fight settings (defaults until it is opened), at a reduced trial count.
  const scenario=()=>upgradeScenario(ParseLab.settings());
  let metric='tps',result=null,busy=false,error='';
  const loadout=()=>state.ids.join('-')+':'+state.anticipation+':'+JSON.stringify(scenario());
  const signed=(v,unit='')=>`${v>0?'+':''}${num(v,1)}${unit}`;
  function pick(p,n){
    const a=p.id!=null&&DB[p.id];
    return a?`<button class="q${a.q}" data-bispick="${n},${a.id}">${icon(a,24)}<span>${a.name}</span></button>`:
      `<span class="bis-out" title="Not in the catalogue yet">${esc(p.name)} <em>· not in catalogue</em></span>`;
  }
  function cell(c,n,list){
    if(c.status==='unknown')return `<td class="bis-unknown" title="${esc(list.note)}">—</td>`;
    return `<td class="bis-${c.status}">${c.status==='match'?`<span class="good">${svg('check',14)} Equipped</span>`:c.want.map(p=>pick(p,n)).join('')}</td>`;
  }
  function badges(n,id){
    return bisBadges(n,id).map(l=>`<span class="bis-badge" title="${esc(l.name)} best in slot">${esc(l.short)}</span>`).join('');
  }
  function deltas(s){
    return `${signed(s.tps)} TPS · ${signed(s.dps)} DPS · ${signed(s.hp)} HP${s.crit?' · '+signed(s.crit,'%')+' boss crit':''}`;
  }
  function ranking(){
    if(!local)return `<h3 class="gap">Upgrade ranking</h3><p>Ranking simulates every legal single-slot swap with the local Spring Boot API. This public site has no API, so it shows the gap only. ${anchor('https://github.com/Laymer/aegis-forge#bis-gap-and-upgrades','Run it locally')}</p>`;
    const fresh=result?.key===loadout();
    const r=fresh?rankUpgrades(result.swaps,metric):null;
    const row=(s,extra)=>`<tr><td><button class="q${DB[s.id].q}" data-bispick="${s.slot},${s.id}">${icon(DB[s.id],24)}<span>${DB[s.id].name}</span></button></td><td>${SLOTS[s.slot]}</td><td>${deltas(s)}</td>${extra}</tr>`;
    return `<div class="titleline gap"><h3>Next upgrades</h3><div class="filter">
      <select id="bis-metric" aria-label="Rank by">${options(UPGRADE_METRICS,metric)}</select>
      <button class="btn" data-act="rankUpgrades" ${busy?'disabled':''}>${svg('swords',16)} ${busy?'Simulating…':result?'Rank again':'Rank upgrades'}</button></div></div>
      <p role="status" class="${error?'warn':'muted'}">${error?esc(error):busy?'Simulating every legal swap.':result&&!fresh?'Equipment or Parse Lab settings changed. Rank again.':''}</p>
      ${r?`<p>${num(result.iterations)} trials per swap on seed ${result.seed}, ${result.scenario.seconds}-second fights at ${result.scenario.uptime}% uptime, with your Parse Lab settings. Gains are <code>shield-1</code> model outputs and carry trial noise. Gold ranks gain per gold at your prices. Owned items rank first.</p>
      ${r.gold.length?`<div class="rankwrap"><table class="bis-rank"><thead><tr><th>Buy or craft</th><th>Slot</th><th>Change</th><th>Cost</th><th>${UPGRADE_METRICS[metric]} per gold</th></tr></thead><tbody>
       ${r.gold.map(s=>row(s,`<td>${s.cost||!state.owned[s.id]?gold(s.cost):'Owned'}</td><td>${s.perGold===Infinity?'—':num(s.perGold,3)}</td>`)).join('')}</tbody></table></div>`:'<p>No priced swap improves this metric.</p>'}
      ${r.effort.length?`<div class="rankwrap"><table class="bis-rank"><thead><tr><th>Earn</th><th>Slot</th><th>Change</th><th>Effort</th><th>Source</th></tr></thead><tbody>
       ${r.effort.map(s=>row(s,`<td>${s.tier} · ${esc(s.effort)}</td><td>${DB[s.id].source}</td>`)).join('')}</tbody></table></div>`:''}
      ${r.unpriced?`<p class="warn">${r.unpriced} improving auction ${r.unpriced>1?'items need':'item needs'} a quote. Enter it under Shopping list.</p>`:''}
      <p class="tiny">${credit()} · ${stamp()}</p>`:''}`;
  }
  function section(){
    const g=gap(state.ids),missing=bisMissing();
    return `<section class="card lower" id="bisgap">
      <div class="titleline"><h2>${svg('book',21)} BiS gap</h2><small>${g.known?`${g.matched} of ${g.known} listed slots match the consensus`:'No list verified yet'}</small></div>
      <p>Each slot compares your item with public best-in-slot lists. Consensus is the item most lists pick. Rings and trinkets compare as pairs. A dash means the list could not be read.</p>
      <ul class="bis-sources">${BIS.map(l=>`<li>${anchor(l.url,l.name)} · ${l.retrieved}. ${esc(l.note)}</li>`).join('')}</ul>
      <div class="rankwrap"><table class="bis-table"><thead><tr><th>Slot</th><th>Equipped</th>${BIS.map(l=>`<th>${esc(l.name)}</th>`).join('')}<th>Consensus</th></tr></thead><tbody>
      ${g.rows.map(r=>{const a=DB[r.id];return `<tr><th><button data-slot="${r.n}">${SLOTS[r.n]}</button></th>
        <td><button class="q${a.q}" data-slot="${r.n}">${icon(a,24)}<span>${a.name}</span></button></td>
        ${r.cells.map((c,i)=>cell(c,r.n,BIS[i])).join('')}
        <td class="bis-${r.status}">${r.status==='unknown'?'—':(r.status==='match'?r.consensus:r.want).map(p=>pick(p,r.n)+`<small>${p.votes}/${r.sources}</small>`).join('')}</td></tr>`}).join('')}
      </tbody></table></div>
      ${missing.length?`<p class="tiny">${missing.length} listed items are not in the catalogue yet: ${missing.map(m=>esc(m.name)).join(', ')}.</p>`:''}
      ${ranking()}</section>`;
  }
  const redraw=()=>{const el=$('#bisgap');if(el)el.outerHTML=section()};
  async function run(){
    if(busy)return;
    busy=true;error='';redraw();
    const key=loadout(),sc=scenario(),body=JSON.stringify({ids:state.ids.slice(),anticipation:state.anticipation,...sc});
    try{
      const response=await fetch('/api/v1/upgrades',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(60000)});
      if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Spring Boot is unavailable. Check docker compose ps.');
      const json=await response.json();
      if(!response.ok)throw Error(json.error||'Ranking failed.');
      result={key,scenario:sc,swaps:readUpgrades(json),iterations:Number(json.iterations)||0,seed:Number(json.seed)||0};
    }catch(e){error=e.name==='TimeoutError'?'The ranking took too long. Try again.':e.message}
    finally{busy=false;redraw()}
  }
  actions.rankUpgrades=run;
  // Open the full Pre-raid list so non-tradeable picks are visible, with the pick first.
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-bispick]');if(!b)return;
    const [n,id]=b.dataset.bispick.split(',').map(Number);
    sort='bis';expanded=true;choose(n,id);
  });
  document.addEventListener('change',e=>{if(e.target.id==='bis-metric'&&Object.hasOwn(UPGRADE_METRICS,e.target.value)){metric=e.target.value;redraw();$('#bis-metric')?.focus()}});
  return {section,badges};
})();
// app.js drew the page before this file loaded. Draw it again once BisView exists.
if(current()==='equipment')render();
