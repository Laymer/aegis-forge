'use strict';
const $=sel=>document.querySelector(sel);
const main=$('#app'), dlg=$('#modal');
const paths={
 shield:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6L12 2ZM12 6v12',
 bag:'M5 8h14l2 13H3L5 8Zm3 1V6a4 4 0 0 1 8 0v3',
 book:'M12 5Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15',
 coin:'M4 7a8 3 0 1 0 16 0 8 3 0 1 0-16 0v10a8 3 0 0 0 16 0V7M4 12a8 3 0 0 0 16 0',
 undo:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
 share:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 11l8-5M8 13l8 5',
 save:'M6 3h12v18l-6-4-6 4V3Z',stats:'M3 20h18M5 16v-5m7 5V4m7 12V8',
 tune:'M3 6h4m4 0h10M3 18h10m4 0h4M7 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm6 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
 swords:'m4 3 4 1 12 13-3 3L4 7 4 3Zm10 17 6-6m-2 4 4 4M3 21l6-6m1 5-6-6m10-6 4-4 3-1-1 4-4 4',
 close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',check:'m4 12 5 5 11-11',arrow:'m9 6 6 6-6 6',
 heart:'M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',external:'M13 4h7v7m0-7L10 14M8 5H4v15h15v-5',
 copy:'M8 8h12v13H8ZM4 16V3h11',hammer:'m2 20 2 2 11-12-2-2L2 20ZM9 6l5-4 8 8-4 4-9-8Z'
};
const svg=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const num=(v,d=2)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
const gold=(c,d=2)=>c==null?'No quote':num(c/10000,d)+'g';
const fmt=(v,k)=>num(v)+(percent.has(k)?'%':'');
const icon=(a,size=44)=>`<i class="icon q${a.q}" style="--s:${size}px;--x:${a.sprite%11*10}%;--y:${Math.floor(a.sprite/11)*100/9}%"></i>`;
const anchor=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${svg('external',12)}</a>`;
const credit=()=>anchor('https://umbralmarket.com/forever','Data by Umbral Market');
const stamp=()=>new Date(market.ts*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const asStats=a=>Object.entries(a.stats).map(([k,v])=>`${fmt(v,k)} ${STAT[k]}`).join(' · ')||'See item effect';
const pages={equipment:['shield','Equipment'],parse:['stats','Parse Lab'],shopping:['bag','Shopping list'],guide:['book','Raid guide'],journal:['save','Journal']};
const read=k=>{try{return JSON.parse(localStorage.getItem('aegis-v1-'+k))}catch{return null}};
const storeLocal=(k,x)=>{try{localStorage.setItem('aegis-v1-'+k,JSON.stringify(x))}catch{say('Storage unavailable. Changes last for this visit.')}};
let state=read('build')||initial(),market=read('market')||SNAPSHOT;
if(!valid(state.ids)||!PRESETS[state.mode]||!Number.isSafeInteger(state.cap))state=initial();
if(!market.quotes||market.ts<SNAPSHOT.ts)market=SNAPSHOT;
let previous=null, activeSlot=0, sort='instant', browse='instant', expanded=false, timer, refreshBusy=false, shared=false;
const params=new URLSearchParams(location.search);
if(params.has('gear')){
  const ids=params.get('gear').split('-').map(Number);
  if(valid(ids)){
    previous={...state};state.ids=ids;state.mode=activePreset(ids)||'bis';
    if(/^[0-5]$/.test(params.get('ant')))state.anticipation=Number(params.get('ant'));
    shared=true;
  }
}
function say(s){let box=$('#toast');box.textContent=s;box.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>box.classList.remove('show'),3700)}
function save(){
  if(shared){shared=false;try{history.replaceState(null,'',location.pathname+location.hash)}catch{}}
  storeLocal('build',state);
}
function change(ids,mode=state.mode){
  if(!valid(ids))return say('This combination has a slot or uniqueness conflict.');
  previous={ids:state.ids.slice(),mode:state.mode,anticipation:state.anticipation};
  state.ids=ids.slice();state.mode=mode;save();render();
}
function go(page){if(dlg.open)dlg.close();if(page===current())window.scrollTo(0,0);else location.hash=page}
const current=()=>Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'equipment';
function drawHeader(){
  $('nav').innerHTML=Object.entries(pages).map(([k,[i,label]])=>`<button data-nav="${k}" ${current()===k?'aria-current="page"':''}>${svg(i)}${label}</button>`).join('');
  const c=cart(),el=$('.wallet');
  el.classList.toggle('over',c.cost>state.cap);
  el.innerHTML=`${svg('coin',20)}<b>${gold(c.cost,0)}${c.missing?'+':''}</b><span>/ ${gold(state.cap,0)}</span>`;
  el.title=`${gold(c.cost)} for priced items of ${gold(state.cap)} · Data by Umbral Market`;
}
function tool(act,ic,label,show=true,disabled=false){
  return `<button data-act="${act}" title="${label}" aria-label="${label}" class="tool" ${disabled?'disabled':''}>${svg(ic)}${show?`<span>${label}</span>`:''}</button>`;
}
function slot(n){
  const a=DB[state.ids[n]];
  return `<button class="slot q${a.q}" data-slot="${n}" aria-label="${SLOTS[n]}, ${a.name}. Compare items" title="${SLOTS[n]} · ${a.name}&#10;${asStats(a)}&#10;${a.source}">${icon(a,48)}<span><small>${SLOTS[n]}</small><b>${a.name}</b></span></button>`;
}
const row=(label,val)=>`<div class="row"><span>${label}</span><b>${val}</b></div>`;
const meter=(v,limit)=>`<div class="meter"><div style="width:${Math.min(100,v/limit*100)}%"></div></div>`;
function panel(){
  const v=stats(state.ids,state.anticipation);
  return `<aside class="card stats">
    <div class="paneltitle"><h2>${svg('stats',22)} Character stats</h2>${tool('base','tune','Model settings',false)}</div>
    <div class="vitals">
      <div>${svg('heart',18)}<span>Health</span><strong>${num(v.hp)}</strong></div>
      <div>${svg('shield',18)}<span>Armor</span><strong>${num(v.armor)}</strong></div>
    </div>
    <section><h3>${svg('swords',16)}Threat</h3>
      ${row('Melee hit',`${fmt(v.hit,'hit')} <em>/ 8%</em>`)}${meter(v.hit,8)}
      ${row('Expertise',`${fmt(v.exp,'exp')} <em>/ 6.5%</em>`)}${meter(v.exp,6.5)}
      ${row('Attack power',num(v.ap))}${row('Critical strike',fmt(v.crit,'crit'))}
      ${row('Block value',v.bv)}
    </section>
    <section class="defense"><h3>${svg('shield',16)}Defense</h3>
      ${row('Defense skill',`${v.def} <em>/ 440</em>`)}${meter(v.def-300,140)}
      ${row('Boss crit chance',`<span class="${v.risk?'warn':'good'}">${fmt(v.risk,'risk')}</span>`)}
      ${row('Fire resistance',v.fr)}
    </section>
    <div class="attr">${['str','agi','sta'].map(k=>`<div><small>${STAT[k]}</small><b>${v[k]}</b></div>`).join('')}</div>
    <button class="more" data-act="base">Level 63 boss · Unbuffed ${svg('arrow',14)}</button>
  </aside>`;
}
function controls(){
  const preset=activePreset(state.ids);
  return `<div class="toolbar">
    <div class="tabs" aria-label="Gear presets">${Object.entries(PRESETS).map(([k,p])=>`<button data-mode="${k}" aria-pressed="${preset===k}" title="${p.info}">${p.name}</button>`).join('')}</div>
    <div class="actions">${tool('undo','undo','Undo',false,!previous)}${tool('save','save',state.saved?'Saved set':'Save set')}${tool('share','share','Share')}</div>
  </div>`;
}
function table(){
  return `<div class="titleline"><h2>Top 5 by slot</h2><select aria-label="Rankings" id="browse">
    ${options({instant:'Buy & craft',bis:'Pre-raid threat',tank:'Survival swaps'},browse)}</select></div>
    <p>${browse==='instant'?'Tradeable items only. An unlisted craft may require a commission.':browse==='bis'?'Ranked for a shield threat set. Check the preview for hit beyond 8%.':'Each row starts with a survival pick, followed by practical alternatives.'} Choose an item to preview its effect.</p>
    <div class="rankwrap"><table><thead><tr><th>Slot</th>${[1,2,3,4,5].map(x=>`<th>#${x}</th>`).join('')}</tr></thead><tbody>
    ${SLOTS.map((s,n)=>`<tr><th><button data-slot="${n}">${s}</button></th>${ranked(n,browse).slice(0,5).map(a=>`<td><button class="q${a.q}" data-preview="${n},${a.id}">${icon(a,30)}<span>${a.name}</span></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function equipment(){
  const preset=activePreset(state.ids),v=stats(state.ids,state.anticipation);
  return `${controls()}<div class="layout">
   <article class="card character">
    <div class="portrait" role="img" aria-label="Illustrated Human shield warrior wearing a golden lion helm"></div>
    <div class="charname"><small>WoW Forever <i></i> US PvP</small><h1>Laymer Migii</h1>
    <div>Level 60 Human <span>·</span> Protection Warrior</div></div>
    <div class="slotarea">
     <div class="left">${[0,1,2,3,4,5,6].map(slot).join('')}</div>
     <div class="right">${[7,8,9,10,11,12,13].map(slot).join('')}</div>
    </div>
    <div class="weapons">${[14,15,16].map(slot).join('')}</div>
   </article>
   <details class="card mobile-equipment"><summary>Equipped items · 17 slots</summary><div>${SLOTS.map((s,n)=>`<button data-slot="${n}" class="q${DB[state.ids[n]].q}"><small>${s}</small>${DB[state.ids[n]].name}</button>`).join('')}</div></details>
   ${panel()}</div>
   <div class="context"><div><b>${shared?'Shared set':preset?PRESETS[preset].name:'Custom set'}</b>
    <span>${preset?PRESETS[preset].info:'Choose any equipped item to compare alternatives.'}</span>
    ${v.sets.map(s=>`<span class="good">${s.name} (${s.count}) · ${s.effects.join(' · ')}</span>`).join('')}
    </div><button class="btn" data-nav="shopping">${svg('bag',17)} Review costs ${svg('arrow',14)}</button></div>
    <section class="card lower" id="ranking">${table()}</section>${typeof BisView==='object'?BisView.section():''}`;
}
function options(obj,val){
  return Object.entries(obj).map(([k,label])=>`<option value="${k}" ${String(val)===k?'selected':''}>${label}</option>`).join('');
}
function modal(title,body,wide=false){
  dlg.className=wide?'wide':'';
  dlg.innerHTML=`<div class="modalhead"><h2 id="modalName">${title}</h2>${tool('close','close','Close',false)}</div><div class="modalbody">${body}</div>`;
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}
function delta(n,id){
  const a=stats(state.ids,state.anticipation),b=stats(changed(state.ids,n,id),state.anticipation);
  return Object.keys({...STAT,risk:0}).filter(k=>a[k]!==b[k]&&k!=='speed').map(k=>{
    const d=b[k]-a[k],good=k==='risk'?d<0:d>0;
    return `<span class="${good?'good':'bad'}">${d>0?'+':''}${fmt(d,k)} ${STAT[k]||'Boss crit'}</span>`;
  }).join('') || '<span>Same modeled totals</span>';
}
function shopHint(a){
  if(!instant(a)&&!a.buy)return a.via;
  const c=a.id===12640?sum(lion()):{cost:price(a.buy||a.id)};
  return c.missing?'Quote needed':gold(c.cost)+(a.id===12640?' · '+{buy:'AH',order:'order',craft:'craft'}[state.method]:a.buy?' · input':'');
}
function choose(n,focusId){
  activeSlot=n;
  const equipped=DB[state.ids[n]];
  let list=ranked(n,sort);
  const count=list.length;
  if(!expanded)list=list.slice(0,5);
  if(focusId&&list.some(i=>i.id===focusId))list.sort((a,b)=>(b.id===focusId)-(a.id===focusId));
  const order=ranked(n,sort);
  modal(`${SLOTS[n]} <em>· Compare gear</em>`,`
    <div class="equipped">${icon(equipped)}<div><small>Equipped</small><strong class="q${equipped.q}">${equipped.name}</strong><p>${asStats(equipped)}</p></div></div>
    <div class="filter"><div class="tabs">${Object.entries({instant:'Buy & craft',bis:'Pre-raid',tank:'Survival'}).map(([k,v])=>`<button data-sort="${k}" aria-pressed="${sort===k}">${v}</button>`).join('')}</div>
    ${count>5?`<button class="link" data-act="expand">${expanded?'Top 5 only':'Show all '+count}</button>`:'<small>Top 5</small>'}</div>
    <div class="comparelist">${list.map(a=>{
      let issue=conflict(state.ids,n,a.id),same=a.id===equipped.id;
      const next=cart(changed(state.ids,n,a.id));
      return `<article class="choice ${same?'selected':''}">
        <div class="choicehead">${icon(a,39)}<div><strong class="q${a.q}">${order.indexOf(a)+1}. ${instant(a)?anchor('https://umbralmarket.com/forever/item/'+a.id,a.name):a.name}</strong><small>${a.source}</small>${typeof BisView==='object'?BisView.badges(n,a.id):''}</div>
        <div class="rightprice">${shopHint(a)}</div></div>
        <div class="choicebody"><p>${asStats(a)}</p><p class="muted">${a.note}</p>
        ${!same&&!issue?`<div class="deltas">${delta(n,a.id)}</div>`:''}
        ${!same?`<p class="${issue||next.cost>state.cap?'warn':'muted'}">${issue||'New shopping list · '+gold(next.cost)+(next.missing?' + missing quotes':'')+(next.cost>state.cap?' · Over cap':'')}</p>`:''}
        <div class="choicefoot">${anchor(a.url,'Item details')}<button class="btn" data-equip="${a.id}" ${issue||same?'disabled':''}>${same?'Equipped':issue?'Conflict':'Equip'}</button></div></div>
      </article>`;
    }).join('')}</div><p class="tiny">Changes include set bonuses. Weapon DPS refers to the main hand. Extra effects are described separately. ${credit()} · ${stamp()}</p>`,true);
}
function settings(){
  const v=stats(state.ids,state.anticipation);
  modal('Character model',`<p>Level 60 Human · Shield equipped · Level 63 target</p>
   <label class="setting">Anticipation <select id="ant">${options(Object.fromEntries(Array.from({length:6},(_,n)=>[n,`${n}/5 · +${4*n} Defense`])),state.anticipation)}</select></label>
   ${row('Main hand · physical DPS',v.dps)}${row('Main hand · swing time',v.speed+' s')}
   ${row('Dodge from items',fmt(v.dodge,'dodge'))}${row('Parry from items',fmt(v.parry,'parry'))}${row('Block chance from items',fmt(v.block,'block'))}
   ${row('Defense above 300','+'+(v.def-300))}
   ${row('Nature / Fire / Frost',[v.nr,v.fr,v.frost].join(' / '))}${row('Shadow / Arcane',[v.sr,v.arc].join(' / '))}
   <p class="muted">The three avoidance entries show direct item bonuses only. Defense, Agility, active skills and other talents can raise your paper-doll percentages.</p>
   <p>${v.risk?`${440-v.def} Defense short of passive crit immunity. Shield Block can cover ordinary swings while active if total table coverage reaches 100%.`:'Passive melee crit immunity against a level 63 target.'}</p>
   <button class="btn" data-nav="guide">Read the calculations ${svg('arrow',15)}</button>`);
}

function priceBox(id,val,desc,ph,locked=false){
  return `<input type="number" inputmode="decimal" step="0.0001" min="0" max="1000000" aria-label="${desc}" data-price="${id}" placeholder="${ph}" value="${val==null?'':val/10000}" ${locked?'disabled':''}>`;
}
function itemRow(l){
  const item=DB[state.ids[l.n]],isTip=l.id==='tip';
  const label=isTip?l.label:anchor('https://umbralmarket.com/forever/item/'+l.id,l.label);
  return `<div class="priceRow ${state.owned[l.id]?'paid':''}">
   ${isTip?'<span></span>':`<input type="checkbox" aria-label="Already owned · ${l.label}" data-have="${l.id}" ${state.owned[l.id]?'checked':''}>`}
   <div><b>${l.qty>1?l.qty+' × ':''}${label}</b>
    <small>${state.owned[l.id]?'Owned before this plan':isTip?'Enter a local quote':l.manual?'Manual price':l.unknown?'Check stock or enter price':num(l.stock)+' listed'}${item.buy?' · for '+item.name:''}</small></div>
   ${priceBox(l.id,isTip?state.tip:state.overrides[l.id],l.label+' unit price in gold',l.unit==null?'Quote':l.unit/10000,!!state.owned[l.id])}
   <strong class="${l.unknown?'warn':''}">${gold(l.total)}</strong></div>`;
}
function shopping(){
  const c=cart(),diff=state.cap-c.cost;
  const make=sum(lion('craft')),buy=sum(lion('buy')),mats=sum(lion('craft').slice(1)),equipped=state.ids[0]===12640;
  const reason=diff<0?'Over cap':c.missing?'Missing quotes':'Within cap';
  return `<div class="pagehead"><div><small>US PvP · Alliance</small><h1>Shopping list</h1></div>
    <button class="btn" data-act="refresh" ${refreshBusy?'disabled':''}>${svg('undo',16)} ${refreshBusy?'Checking…':'Refresh prices'}</button></div>
    <div class="marketline">${credit()} · ${stamp()} · Lowest unit buyouts · ${market===SNAPSHOT?'Bundled snapshot':'Saved scan'}</div>
    <div class="shopping">
    <div class="card sheet"><h2>${svg('bag',21)} Shopping budget</h2>
      <label class="setting">Gold cap ${priceBox('cap',state.cap,'Budget in gold','3000')}</label>
      <div class="total">${gold(c.cost)} <em>/ ${gold(state.cap)}</em></div>${meter(c.cost,Math.max(1,state.cap))}
      <p class="${c.ok?'good':'warn'}">${reason} · ${gold(Math.abs(diff))} ${diff<0?'over':'left'}${c.missing?' · '+c.missing+' unverified':''}</p>
      <p>${c.tasks.length?c.tasks.length+' non-market slots. ':''}The cap covers listed purchases only. Verify stacks, commissions, quest costs and enchants before buying. The lowest price may cover only one unit.</p>
      <button class="btn gold" data-act="copylist" ${c.ok&&c.lines.length?'':'disabled'}>${svg('copy')} Copy shopping list</button>
      <div class="divider"></div>
      <h2>${svg('hammer',21)} Lionheart Helm</h2>
      <p>${equipped?'Choose how to obtain your helm.':'Preview only. Equip Lionheart to include its cost.'}</p>
      ${[['craft','Plans + materials'],['buy','Buy finished'],['order','Commission + fee']].map(([key,title])=>{
        const s=sum(lion(key));return `<label class="method"><input type="radio" name="method" value="${key}" ${state.method===key?'checked':''}><span>${title}</span><b>${s.missing?'Verify':gold(s.cost)}</b></label>`;
      }).join('')}
      <p>${mats.missing?'Check material quotes first.':'Materials · '+gold(mats.cost)+'. '}${!make.missing&&!buy.missing?make.cost>buy.cost?'Buying finished saves '+gold(make.cost-buy.cost)+' for one helm. The plans stay useful for future crafts.':'Learning and crafting saves '+gold(buy.cost-make.cost)+' at these prices.':''}</p>
      ${state.method==='order'&&state.tip===0?'<p class="warn">Commission assumes zero fee until you enter a quote.</p>':''}
      ${!equipped?'<button data-slot="0" class="btn">Compare helmets</button>':''}
      <p>${anchor('https://www.foreverwiki.net/w/Lionheart_Helm/','Recipe & materials')}</p>
      <div class="divider"></div>
      <button class="link" data-act="resetprices">Clear manual prices</button>
    </div>
    <div class="card sheet"><h2>${svg('coin',20)} Auction purchases</h2>
     <p>Check items you owned before this plan to exclude their cost. Edit the unit price in gold to override a quote. Clear it to use the scan again.</p>
     ${c.lines.length?`<div class="priceRow labels"><span></span><small>Item / quantity</small><small>Unit (g)</small><small>Total</small></div>${c.lines.map(itemRow).join('')}`:'<p>No auction purchases in this set.</p>'}
     ${c.tasks.length?`<h2 class="gap">Beyond the auction house</h2>${c.tasks.map(({item,n})=>`<button class="task q${item.q}" data-slot="${n}">${icon(item,34)}<span>${item.name}<small>${item.source}</small></span>${svg('arrow')}</button>`).join('')}`:''}
     <p class="tiny">${credit()} · US PvP mapping supplied by the provider. Individual listings can disappear. Manual prices remain local after a refresh.</p>
    </div></div>`;
}
function guide(){
  const routes=[
   ['Start in the auction house','Buy Bracers, Gauntlets and Belt of Valor together. Three pieces give 15 Strength and 8 to all resistances. Compare Pauldrons of the Stone Guardian with Glory before spending on your one Artisan’s Tier slot.',[16735,16737,16736,287042]],
   ['Check Hyjal and visit Dire Maul','Look for Horn of Ve’han from Work Well Done. Buy the Warrior Codex of Defense and turn it in at the Dire Maul library for 30 block value. Run Dire Maul East for Satyr’s Bow. Swap out Lifestone first.',[275736,18466,18323]],
   ['Make Upper Blackrock Spire count','Target Battleborn Armbraces, Brigam Girdle and Handcrafted Mastersmith Leggings. Complete General Drakkisath’s Demise for Blackhand’s Breadth if you still have the choice. This excludes Mark of Tyranny.',[12936,13142,13498,13965]],
   ['Build a shield swap in Scholomance','Ras Frostwhisper can supply both Iceblade Hacker and Intricately Runed Shield. Keep the high block value shield for Shield Slam and heavy hits. For more health, take the Undead Stratholme route for Helm of the Executioner.',[13952,18696,22411]],
   ['Spend Reals where the upgrade lasts','Aim for Adaptive Combat Assistant at 125 Tarnished Undermine Reals. If short on hit, Cutthroat’s Signet or a cloak costs 75 each at Pix Xizzix in Booty Bay. Check set totals before spending.',[272437,272408,272414,272415]],
   ['Finish the slower upgrades','Deliana in Ironforge starts the Heroism upgrades. Keep your Valor pieces for turn-ins. Work toward Stormpike Guard Exalted for Don Julio’s Band and The Immovable Object. Use Blackstone Ring in the meantime.',[226865,226861,19325,19321,17713]]
  ];
  return `<div class="pagehead"><div><small>Alliance · Shield threat</small><h1>Road to raiding</h1></div><button class="btn" data-mode="bis">Load pre-raid BiS ${svg('arrow',15)}</button></div>
  <div class="guide"><div class="card sheet">
  <h2>Fastest practical route</h2>
  <p>For a direct path from 3% to 8% hit, keep Ironwood Blade and Lionheart. Add Satyr’s Bow, Battleborn Armbraces, Brigam Girdle, Blackstone Ring and Howler’s Furs for 1% each. A Hyjal necklace can cover a missing drop.</p>
  <button class="btn" data-act="route">Try these five swaps ${svg('arrow',15)}</button>
  <p class="tiny">Starts from Buy & craft. Swapping the Valor wrist and belt also removes the three-piece Strength bonus.</p>
  ${routes.map(([title,p,items],i)=>`<section class="step"><b>${i+1}</b><div><h3>${title}</h3><p>${p}</p>
    ${items.map(id=>{
      let n=KEYS.findIndex(k=>CATALOG[k].some(a=>a.id===id));
      if([10,12].includes(n)&&state.ids[n+1]===id)n++;
      return `<button class="chip q${DB[id].q}" data-preview="${n},${id}">${icon(DB[id],24)}${DB[id].name}</button>`;
    }).join('')}</div></section>`).join('')}</div>
  <div class="readings">
   <div class="card sheet"><h2>First raid checks</h2>
   <p>Blizzard’s opening raids are Barrow Deeps (10), Hyjal Summit (20) and Onyxia’s Lair (40). Treat Molten Core as a future planning case. Keep Blazing Emblem for fire damage and review boss requirements with your raid lead.</p>
   <p>Threat gear can leave you vulnerable. Against a level 63 target, 440 Defense removes ordinary melee crits passively. Shield Block adds 75% block chance while active. Confirm total coverage and uptime in game before depending on it.</p>
   <p>${anchor('https://worldofwarcraft.blizzard.com/en-us/news/24303009','Blizzard raid overview')}</p>
   <h2 class="gap">What raiders wear</h2>
   <p>WoW Forever Progress matched 3,351 public guilded Protection Warriors with kills on at least three raid bosses to Armory snapshots. These are individual slot shares across regions on 20 Dec 2026. They include progression gear.</p>
   ${PRESETS.seen.ids.map((id,n)=>row(DB[id].name,SHARES[n]+'%')).join('')}
   <p>${anchor('https://wowforeverprogress.com/en/bis/warrior-protection','Raider sample & method')}</p></div>
   <div class="card sheet"><h2>How to read the stats</h2>
    <p>Equipment estimates use a level 60 Human at 120 Strength, 80 Agility and 110 Stamina. Health starts at 3,059 and gains 15 per additional Stamina. Melee AP is 160 + twice Strength + gear AP. Agility adds 2 armor and 0.05% crit per point. Human crit adds 1%. Every 20 Strength adds 1 block value.</p>
    <p>Defense starts at 300 plus 4 per Anticipation rank. Boss crit chance estimates normal swings before active coverage, at 0.04 percentage points per Defense below 440. The Defense bar covers 300–440.</p>
    <p>Hit caps at 8% with a shield. Expertise reduces dodge and parry together through 6.5%, then still reduces frontal parry through 14%. Extra hit does not cancel dodges. Look for Strength and block value after accuracy.</p>
    <p>Rankings combine acquisition speed, permanent stats and published shield builds. Pre-raid BiS prioritizes threat at 8% hit. Buy & craft favors listed items, plate and inexpensive set bonuses. Static estimates exclude buffs, enchants, temporary effects, most talents and rotation. No threat-per-second prediction is implied. Portrait art stays fixed.</p>
    <p>${anchor('https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-stat-priority','Tank stat priorities')} · ${anchor('https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-gear-best-in-slot','Threat and survival sets')} · ${anchor('https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear','Wowhead')} · ${anchor('https://pkg.go.dev/github.com/wowsims/forever/sim/core','WoWSims baseline')} · ${anchor('https://foreverdb.net/stats/warrior','Rating conversions')} · ${anchor('https://worldofwarcraft.blizzard.com/en-us/news/24315281','Blizzard hotfixes')}</p>
   </div>
  </div></div>`;
}
function render(){
  drawHeader();
  main.innerHTML=({equipment,shopping,guide,parse:ParseLab.view,journal:Journal.view})[current()]();
  if(current()==='parse')ParseLab.bind();
  if(current()==='journal')Journal.bind();
}
async function refresh(){
  if(refreshBusy)return;
  if(Date.now()-(read('lastcheck')||0)<3600000)return say('Recently checked. Try again in an hour.');
  refreshBusy=true;render();
  try{
    const base='https://umbralmarket.com/api/forever/v1/';
    const get=async path=>{
      const response=await fetch(base+path,{signal:AbortSignal.timeout(16000),credentials:'omit'});
      if(!response.ok)throw Error('Request failed');
      return response.json();
    };
    const house=(await get('houses?region=us')).sets.find(h=>h.ruleset==='pvp'&&!h.empty);
    if(!house||!/^[A-E]$/.test(house.set))throw Error('No matching house');
    const next=sliceMarket(await get(`items?region=us&set=${house.set}&faction=alliance`));
    if(next.ts<market.ts)throw Error('Older scan');
    const newer=next.ts>market.ts;
    market=next;storeLocal('market',market);storeLocal('lastcheck',Date.now());
    say(newer?'US PvP Alliance prices updated.':'Already using the latest available scan.');
  }catch{say('Could not verify a newer auction scan. Your previous prices are still in use.')}
  finally{refreshBusy=false;render()}
}
async function copy(txt,msg){
  try{await navigator.clipboard.writeText(txt);say(msg)}
  catch{modal('Copy manually','<textarea readonly aria-label="Copy this text"></textarea>');$('textarea').value=txt;$('textarea').select()}
}
function bookmark(){
  if(!state.saved){
    state.saved=state.ids.slice();save();render();say('Set saved on this device.');return;
  }
  const s=stats(state.saved,state.anticipation);
  modal('Saved set',`<p>${activePreset(state.saved)?PRESETS[activePreset(state.saved)].name:'Custom set'} · ${num(s.hp)} health · ${fmt(s.hit,'hit')} hit · ${fmt(s.exp,'exp')} expertise</p>
  <p>${state.saved.map(id=>DB[id].name).join(' · ')}</p>
  <div class="actions"><button data-act="load" class="btn gold">Load set</button><button data-act="replace" class="btn">Replace with current</button></div>`);
}
const actions={
 route(){
   const ids=PRESETS.fast.ids.slice();
   for(const [n,id] of [[16,18323],[5,12936],[7,13142],[11,17713],[3,272414]])ids[n]=id;
   browse='bis';change(ids,'bis');go('equipment');
 },
 undo(){if(previous){const old=previous;previous=null;state.ids=old.ids;state.mode=old.mode;state.anticipation=old.anticipation;save();render()}},
 share(){
   const url=new URL(location.href);url.search='';url.hash='equipment';
   url.searchParams.set('gear',state.ids.join('-'));url.searchParams.set('ant',state.anticipation);
   copy(url.href,'Link copied. Prices and budget stay on this device.');
 },
 save:bookmark,base:settings,refresh,
 load(){dlg.close();change(state.saved,activePreset(state.saved)||'bis')},
 replace(){state.saved=state.ids.slice();dlg.close();save();say('Saved set replaced.')},
 close(){dlg.close()},
 expand(){expanded=!expanded;choose(activeSlot)},
 resetprices(){state.overrides={};state.tip=0;save();render();say('Scan prices restored.')},
 copylist(){
   const c=cart();if(!c.ok)return;
   copy(['Aegis Forge · US PvP Alliance',...c.lines.filter(r=>!state.owned[r.id]).map(r=>`${r.qty} × ${r.label} · ${gold(r.total,4)}`),
     'Shopping total '+gold(c.cost,4)+' of '+gold(state.cap),...c.tasks.map(t=>t.item.name+' — '+t.item.source),
     'Data by Umbral Market · https://umbralmarket.com/forever · '+stamp()].join('\n'),'Shopping list copied.');
 }
};
document.addEventListener('click',e=>{
  if(e.target===dlg){
    const r=dlg.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
    return;
  }
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const d=btn.dataset;
  if(d.nav)go(d.nav);
  if(d.mode){change(PRESETS[d.mode].ids,d.mode);browse=d.mode==='fast'?'instant':d.mode==='safe'?'tank':'bis';if(current()!=='equipment')go('equipment');else $('#ranking').innerHTML=table()}
  if(d.act)actions[d.act]();
  if(d.slot!=null){
    sort=state.mode==='fast'?'instant':state.mode==='safe'?'tank':'bis';
    const item=DB[state.ids[Number(d.slot)]];
    if(sort==='instant'&&!instant(item))sort='bis';
    expanded=false;choose(Number(d.slot));
  }
  if(d.preview){
    const [n,id]=d.preview.split(',').map(Number);
    sort=current()==='guide'?'bis':browse;
    expanded=!ranked(n,sort).slice(0,5).some(a=>a.id===id);choose(n,id);
  }
  if(d.sort){sort=d.sort;expanded=false;choose(activeSlot)}
  if(d.equip){
    const id=Number(d.equip),n=activeSlot;
    if(conflict(state.ids,n,id))return;
    dlg.close();change(changed(state.ids,n,id));
    const c=cart();say(DB[id].name+' equipped.'+(c.cost>state.cap?' Over budget.':c.missing?' Check missing prices.':''));
  }
});
document.addEventListener('change',e=>{
  const x=e.target;
  if(x.id==='ant'){state.anticipation=Number(x.value);save();render();settings();return}
  if(x.id==='browse'){browse=x.value;$('#ranking').innerHTML=table();return}
  if(x.name==='method')state.method=x.value;
  else if(x.dataset.have)state.owned[x.dataset.have]=x.checked;
  else if(x.dataset.price){
    const key=x.dataset.price, c=Math.round(Number(x.value)*10000);
    if(!x.validity.valid||!Number.isSafeInteger(c)||c<0||key==='cap'&&!c){say('Enter a valid gold amount.');render();return}
    if(key==='cap'||key==='tip')state[key]=c;
    else if(x.value==='')delete state.overrides[key];
    else state.overrides[key]=c;
  }else return;
  save();render();
});
window.addEventListener('hashchange',()=>{if(dlg.open)dlg.close();render();window.scrollTo(0,0)});
browse=state.mode==='fast'?'instant':state.mode==='safe'?'tank':'bis';
render();
