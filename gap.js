'use strict';
// BiS gap and upgrade ranking. DOM-free: test-bis.cjs runs it in node:vm after catalog.js,
// model.js and bis.js. Ranking reads the globals state and market through line() and lion().
const PAIRS={10:11,11:10,12:13,13:12};
const pickKey=p=>p.id??p.name;
// A list names two rings and two trinkets. Either position matches either pick.
function bisPicks(list,n){
  const k=PAIRS[n];
  return (k==null?[list.picks[n]]:[list.picks[Math.min(n,k)],list.picks[Math.max(n,k)]]).filter(Boolean);
}
// Items ordered by how many lists pick them. Ties keep list order.
function consensus(n,lists=BIS){
  const votes=new Map();
  for(const list of lists)for(const p of bisPicks(list,n)){
    const k=pickKey(p),v=votes.get(k)||{name:p.name,id:p.id,votes:0,lists:[]};
    v.votes++;v.lists.push(list.key);votes.set(k,v);
  }
  const sources=lists.filter(l=>bisPicks(l,n).length).length;
  return {sources,items:[...votes.values()].sort((a,b)=>b.votes-a.votes).slice(0,PAIRS[n]==null?1:2)};
}
// want drops a pick the other ring or trinket slot already wears: it cannot be equipped twice.
// A slot whose picks are all worn by its partner matches.
function gapRow(ids,n,lists=BIS){
  const id=ids[n],other=PAIRS[n]==null?null:ids[PAIRS[n]],want=picks=>picks.filter(p=>p.id==null||p.id!==other);
  const status=picks=>!picks.length?'unknown':picks.some(p=>p.id===id)||!want(picks).length?'match':'gap';
  const cells=lists.map(list=>{const picks=bisPicks(list,n);return {key:list.key,picks,want:want(picks),status:status(picks)}});
  const c=consensus(n,lists);
  return {n,id,cells,consensus:c.items,want:want(c.items),sources:c.sources,status:status(c.items)};
}
function gap(ids,lists=BIS){
  const rows=SLOTS.map((_,n)=>gapRow(ids,n,lists));
  return {rows,matched:rows.filter(r=>r.status==='match').length,known:rows.filter(r=>r.status!=='unknown').length};
}
const bisBadges=(n,id,lists=BIS)=>lists.filter(l=>bisPicks(l,n).some(p=>p.id===id));
// Picks the catalogue cannot show: no ID, or an ID outside that slot's catalogue.
const bisMissing=(lists=BIS)=>lists.flatMap(l=>l.picks.map((p,n)=>
  p&&!(p.id!=null&&CATALOG[KEYS[n]].some(i=>i.id===p.id))?{list:l.key,n,name:p.name}:null).filter(Boolean));

// Upgrade ranking. Gold items use the browser's prices; the rest are ranked by effort tier.
const EFFORT={Quest:[1,'Quest'],Dungeon:[2,'Dungeon'],Other:[2,'Event or vendor'],Reals:[3,'Currency'],PvP:[3,'PvP'],Rep:[4,'Reputation']};
const UPGRADE_METRICS={tps:'Threat / s',dps:'DPS',hp:'Health'};
function swapCost(id){
  const a=DB[id];
  if(id===12640){const s=sum(lion());return {cost:s.missing?null:s.cost}}
  if(instant(a)||a.buy){const l=line(a.buy||id,1,a.name,0);return {cost:l.unknown?null:l.total}}
  const [tier,effort]=EFFORT[a.via]||[4,a.via];
  return {tier,effort};
}
// Accepts only the documented /api/v1/upgrades shape. Unknown IDs and slots are dropped.
function readUpgrades(json){
  if(!json||json.model!=='shield-1'||!Array.isArray(json.swaps))throw Error('Unexpected upgrade response.');
  const fin=Number.isFinite;
  return json.swaps.filter(s=>s&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<SLOTS.length&&
    CATALOG[KEYS[s.slot]].some(i=>i.id===s.id)&&['dps','tps','hp','passiveBossCrit'].every(k=>fin(s[k])))
    .map(({slot,id,dps,tps,hp,passiveBossCrit})=>({slot,id,dps,tps,hp,crit:passiveBossCrit}));
}
// The /api/v1/upgrades fields that mirror Parse Lab's fight settings (not its trials, targets or sets).
const UPGRADE_FIELDS=['seconds','uptime','bonusAp','bonusCrit','armor','ragePerSecond','queueAt','reactionMs','seed'];
// 200 trials per swap, fewer for long fights so the request stays under the API's work cap. The API accepts 100-500.
const upgradeTrials=seconds=>Math.min(200,Math.max(100,Math.round(30000/seconds)));
const upgradeScenario=s=>({...Object.fromEntries(UPGRADE_FIELDS.map(k=>[k,s[k]])),iterations:upgradeTrials(s.seconds)});
function rankUpgrades(swaps,metric='tps',limit=5){
  if(!Object.hasOwn(UPGRADE_METRICS,metric))throw Error('Unknown metric');
  const best=new Map();
  for(const s of swaps)if(s[metric]>0&&!(best.get(s.id)?.[metric]>=s[metric]))best.set(s.id,s);
  const good=[...best.values()].map(s=>({...s,...swapCost(s.id)}));
  const gold=good.filter(s=>Number.isSafeInteger(s.cost)).map(s=>({...s,perGold:s.cost?s[metric]/(s.cost/10000):Infinity}))
    .sort((a,b)=>b.perGold-a.perGold||b[metric]-a[metric]);
  const effort=good.filter(s=>s.tier).sort((a,b)=>a.tier-b.tier||b[metric]-a[metric]);
  return {gold:gold.slice(0,limit),effort:effort.slice(0,limit),unpriced:good.filter(s=>s.cost===null).length};
}
