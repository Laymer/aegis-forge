'use strict';
// Armory import and gear journal logic. DOM-free, so test-journal.cjs runs it in node:vm.
// Reads SLOTS, KEYS, CATALOG, DB, conflict(), valid(), stats(), cart() and activePreset() from
// model.js, and the globals state and market at call time.
const Armory=(()=>{
  const RUNBOOK='.claude/skills/add-catalog-item/SKILL.md';
  // Blizzard Profile API equipment slot types. Shirt and tabard have no planner slot.
  const TYPES={HEAD:0,NECK:1,SHOULDER:2,BACK:3,CHEST:4,WRIST:5,HANDS:6,WAIST:7,LEGS:8,FEET:9,
    FINGER_1:10,FINGER_2:11,TRINKET_1:12,TRINKET_2:13,MAIN_HAND:14,OFF_HAND:15,RANGED:16};
  const MAX_TEXT=200000, MAX_SNAPSHOTS=500, MAX_PEERS=50;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const isId=x=>Number.isSafeInteger(x)&&x>0&&x<1e9;
  const fits=(n,id)=>CATALOG[KEYS[n]].some(i=>i.id===id);
  const keyOf=id=>Object.keys(CATALOG).find(k=>CATALOG[k].some(i=>i.id===id))||'';
  const label=s=>typeof s==='string'?s.slice(0,80):s&&typeof s.en_US==='string'?s.en_US.slice(0,80):'';
  const blank=()=>Array(SLOTS.length).fill(null);
  const cleanName=s=>typeof s==='string'?s.trim().slice(0,40):'';

  // Profile API shape: {character:{name}, equipped_items:[{item:{id}, slot:{type}, name}]}.
  function fromProfile(o){
    if(!o||!Array.isArray(o.equipped_items))throw Error('Expected an armory equipment JSON with equipped_items.');
    const ids=blank(),missing=[],issues=[],ignored=[];
    for(const e of o.equipped_items.slice(0,40)){
      const type=e?.slot?.type,id=e?.item?.id,n=TYPES[type];
      if(n===undefined){if(typeof type==='string')ignored.push(type.slice(0,20));continue}
      if(!isId(id)){issues.push(`${SLOTS[n]}: invalid item ID`);continue}
      if(fits(n,id))ids[n]=id;
      else if(DB[id])issues.push(`${SLOTS[n]}: ${DB[id].name} belongs to another slot`);
      else missing.push({n,id,name:label(e.name)});
    }
    return {source:'armory',name:cleanName(o.character?.name),ids,missing,issues,ignored};
  }
  // Response of GET /api/v1/armory/{realm}/{name}. ids already hold 17 positions.
  function fromApi(o){
    if(!o||!Array.isArray(o.ids)||o.ids.length!==SLOTS.length)throw Error('Unexpected armory API response.');
    const ids=o.ids.map((id,n)=>isId(id)&&fits(n,id)?id:null);
    const missing=(Array.isArray(o.missing)?o.missing:[]).filter(m=>isId(m?.id)).slice(0,40)
      .map(m=>({n:Number.isInteger(m.slot)&&m.slot>=0&&m.slot<SLOTS.length?m.slot:null,id:m.id,name:label(m.name)}));
    const issues=(Array.isArray(o.issues)?o.issues:[]).filter(t=>typeof t==='string').slice(0,40).map(t=>t.slice(0,120));
    return {source:'api',name:cleanName(o.name),ids,missing,issues,ignored:[]};
  }
  // Item IDs: a share link, item links such as |Hitem:12640:...|h, or plain numbers.
  // Seventeen numbers that fit their positions are read positionally (0 leaves a slot empty).
  function fromList(text){
    const gear=/[?&]gear=([\d-]+)/.exec(text);
    const links=[...text.matchAll(/item:(\d+)/g)].map(m=>m[1]);
    const tokens=(gear?gear[1].split('-'):links.length?links:text.match(/\d+/g)||[]).map(Number);
    if(!tokens.length)throw Error('No item IDs found. Paste armory JSON, a share link or a list of item IDs.');
    if(tokens.length>60||tokens.some(t=>!Number.isSafeInteger(t)||t<0||t>=1e9))throw Error('Paste at most 60 item IDs below 1,000,000,000.');
    const ids=blank(),missing=[],issues=[];
    const positional=tokens.length===SLOTS.length&&tokens.every((id,n)=>id===0||!DB[id]||fits(n,id));
    if(positional)tokens.forEach((id,n)=>{if(!id)return;if(DB[id])ids[n]=id;else missing.push({n,id,name:''})});
    else for(const id of tokens){
      if(!id)continue;
      if(!DB[id]){missing.push({n:null,id,name:''});continue}
      if(ids.includes(id)){issues.push(`${DB[id].name} is listed twice`);continue}
      const n=KEYS.findIndex((k,i)=>k===keyOf(id)&&ids[i]===null);
      if(n<0)issues.push(`No free ${keyOf(id)} slot for ${DB[id].name}`);else ids[n]=id;
    }
    return {source:positional?'positional':'list',name:'',ids,missing,issues,ignored:[]};
  }
  // One fight from a Warcraft Logs import (logs.js, aegis-logs-1): 17 positional IDs, 0 for an empty slot.
  function fromLog(f){
    if(!f||!Array.isArray(f.gear)||f.gear.length!==SLOTS.length||!f.gear.every(id=>Number.isSafeInteger(id)&&id>=0&&id<1e9))
      throw Error('This logged fight has no 17-slot gear list.');
    return {...fromList(f.gear.join(' ')),source:'log',name:cleanName(f.player)};
  }
  // A journal snapshot may point at one imported parse: {code, fight, boss, dps}. Anything else is null.
  function cleanLog(x){
    if(!x||typeof x!=='object'||typeof x.code!=='string'||!/^([A-Za-z0-9]{16})?$/.test(x.code))return null;
    if(!Number.isSafeInteger(x.fight)||x.fight<0||x.fight>1e6||typeof x.boss!=='string'||!x.boss)return null;
    const dps=typeof x.dps==='number'&&Number.isFinite(x.dps)&&x.dps>=0&&x.dps<=100000?x.dps:null;
    return {code:x.code,fight:x.fight,boss:x.boss.slice(0,80),dps};
  }
  function parse(text){
    text=String(text??'').trim();
    if(!text)throw Error('Paste armory JSON or a list of item IDs first.');
    if(text.length>MAX_TEXT)throw Error('Paste less than 200 KB.');
    if(!/^[{[]/.test(text))return fromList(text);
    let o;
    try{o=JSON.parse(text)}catch{throw Error('This JSON could not be read.')}
    return Array.isArray(o?.ids)?fromApi(o):fromProfile(o);
  }
  // Fill unmapped slots from a base loadout, then apply the planner's own legality rules.
  function merge(result,base){
    const ids=result.ids.map((id,n)=>id??base[n]);
    const filled=result.ids.flatMap((id,n)=>id===null?[n]:[]);
    const conflicts=ids.flatMap((id,n)=>{const c=conflict(ids,n,id);return c?[{n,text:c}]:[]});
    return {ids,filled,conflicts,ok:valid(ids)};
  }

  // Journal: {v:1, snapshots:[...], peers:[...]} under localStorage aegis-v1-journal.
  const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  const fin=(x,lo,hi)=>typeof x==='number'&&Number.isFinite(x)&&x>=lo&&x<=hi;
  const empty=()=>({v:1,snapshots:[],peers:[]});
  // Median DPS from the bundled Java sample when the loadout matches a preset at Anticipation 5.
  function sampleMedian(ids,anticipation){
    const p=activePreset(ids);
    return p&&anticipation===5&&typeof PARSE_SAMPLES!=='undefined'?PARSE_SAMPLES[p]?.current?.median??null:null;
  }
  function snapshot({date=today(),ids,anticipation=5,spent=0,median=null,medianSource=null,note='',log=null}){
    if(!isDate(date))throw Error('Use a date in the form 2026-12-20.');
    if(!valid(ids))throw Error('The snapshot needs a legal 17-slot loadout.');
    if(!Number.isInteger(anticipation)||anticipation<0||anticipation>5)throw Error('Anticipation must be 0–5.');
    if(!Number.isSafeInteger(spent)||spent<0)throw Error('Gold spent must be a whole number of copper.');
    if(median===null){median=sampleMedian(ids,anticipation);medianSource=median===null?null:'sample'}
    if(median!==null&&!fin(median,0,100000))throw Error('Median DPS must be 0–100,000.');
    const v=stats(ids,anticipation);
    return {date,ids:ids.slice(),anticipation,spent,median,medianSource:median===null?null:medianSource,
      hp:v.hp,hit:v.hit,exp:v.exp,def:v.def,note:String(note).slice(0,80),log:cleanLog(log)};
  }
  function checkSnapshot(s,i){
    const where=`Snapshot ${i+1}: `;
    if(!s||typeof s!=='object')throw Error(where+'not an object.');
    if(!isDate(s.date))throw Error(where+'invalid date.');
    if(!valid(s.ids))throw Error(where+'the items are not a legal 17-slot loadout in this catalogue.');
    if(!Number.isInteger(s.anticipation)||s.anticipation<0||s.anticipation>5)throw Error(where+'invalid Anticipation.');
    if(!Number.isSafeInteger(s.spent)||s.spent<0)throw Error(where+'gold spent must be whole copper.');
    if(s.median!==null&&!fin(s.median,0,100000))throw Error(where+'invalid median DPS.');
    for(const [k,lo,hi] of [['hp',0,100000],['hit',0,100],['exp',0,100],['def',0,1000]])
      if(!fin(s[k],lo,hi))throw Error(where+`invalid ${k}.`);
    return {date:s.date,ids:s.ids.slice(),anticipation:s.anticipation,spent:s.spent,median:s.median,
      medianSource:s.median===null?null:['api','sample','manual'].includes(s.medianSource)?s.medianSource:'manual',
      hp:s.hp,hit:s.hit,exp:s.exp,def:s.def,note:typeof s.note==='string'?s.note.slice(0,80):'',log:cleanLog(s.log)};
  }
  // Peers may wear items this catalogue lacks: unknown positions stay null and are listed.
  function peer(result,date=today()){
    const name=cleanName(result.name);
    if(!name)throw Error('Name the peer first.');
    const ids=result.ids.map((id,n)=>isId(id)&&fits(n,id)?id:null);
    const missing=result.missing.filter(m=>isId(m.id)).map(m=>m.id).slice(0,40);
    return {name,date,ids,missing};
  }
  function checkPeer(p,i){
    const where=`Peer ${i+1}: `;
    if(!p||!cleanName(p.name))throw Error(where+'missing name.');
    if(!isDate(p.date))throw Error(where+'invalid date.');
    if(!Array.isArray(p.ids)||p.ids.length!==SLOTS.length||p.ids.some((id,n)=>id!==null&&!(isId(id)&&fits(n,id))))
      throw Error(where+'items must be 17 positions of catalogue IDs or null.');
    if(!Array.isArray(p.missing)||p.missing.length>40||!p.missing.every(isId))throw Error(where+'invalid missing items.');
    return {name:cleanName(p.name),date:p.date,ids:p.ids.slice(),missing:p.missing.slice()};
  }
  function check(data){
    if(Array.isArray(data))data={v:1,snapshots:data,peers:[]};
    if(!data||typeof data!=='object'||data.v!==1)throw Error('Expected an Aegis Forge journal (version 1).');
    const snaps=data.snapshots??[],peers=data.peers??[];
    if(!Array.isArray(snaps)||snaps.length>MAX_SNAPSHOTS)throw Error(`Use at most ${MAX_SNAPSHOTS} snapshots.`);
    if(!Array.isArray(peers)||peers.length>MAX_PEERS)throw Error(`Use at most ${MAX_PEERS} peers.`);
    return {v:1,snapshots:sorted(snaps.map(checkSnapshot)),peers:peers.map(checkPeer)};
  }
  // Lenient read of the stored journal: entries that no longer pass check() (for example after a
  // catalogue change) are skipped and counted instead of discarding the whole journal.
  function salvage(data){
    try{return {journal:check(data),skipped:0}}catch{}
    if(!data||typeof data!=='object'||data.v!==1)return {journal:empty(),skipped:data==null?0:1};
    const keep=(list,fn)=>(Array.isArray(list)?list:[]).flatMap((x,i)=>{try{return [fn(x,i)]}catch{return []}});
    const snapshots=sorted(keep(data.snapshots,checkSnapshot)).slice(-MAX_SNAPSHOTS),peers=keep(data.peers,checkPeer).slice(-MAX_PEERS);
    const total=(Array.isArray(data.snapshots)?data.snapshots.length:0)+(Array.isArray(data.peers)?data.peers.length:0);
    return {journal:{v:1,snapshots,peers},skipped:total-snapshots.length-peers.length};
  }
  const sorted=list=>list.map((s,i)=>[s,i]).sort((a,b)=>a[0].date<b[0].date?-1:a[0].date>b[0].date?1:a[1]-b[1]).map(x=>x[0]);
  // Items in ids that the previous loadout did not hold anywhere (ring and trinket order is ignored).
  const newGear=(prev,ids)=>ids.flatMap((id,n)=>prev&&prev.includes(id)?[]:[{n,id}]);
  // Shopping-list lines for the new slots: what "mark as owned" ticks, and what it cost.
  function newLines(prev,ids){
    const slots=new Set(newGear(prev,ids).map(g=>g.n));
    return cart(ids).lines.filter(l=>slots.has(l.n)&&l.id!=='tip');
  }
  const newCost=(prev,ids)=>newLines(prev,ids).reduce((s,l)=>s+(l.total??0),0);
  const METRICS=[['hp','Health',''],['hit','Hit','%'],['exp','Expertise','%'],['def','Defense',''],['median','Median DPS',''],['spent','Gold spent','g']];
  function series(snaps,key){
    return snaps.map(s=>({date:s.date,value:key==='spent'?s.spent/10000:s[key]})).filter(p=>p.value!==null&&p.value!==undefined);
  }
  // Slot-by-slot peer comparison. Stats only when the peer's loadout is complete and legal here.
  // Both sides use the same Anticipation rank, so only the items differ.
  function compare(mine,p,anticipation=5){
    const rows=SLOTS.map((s,n)=>({n,slot:s,mine:mine[n],theirs:p.ids[n],same:mine[n]===p.ids[n]}));
    return {rows,stats:valid(p.ids)?stats(p.ids,anticipation):null,shared:rows.filter(r=>r.same).length};
  }
  return {RUNBOOK,TYPES,esc,parse,fromProfile,fromApi,fromList,fromLog,cleanLog,merge,today,isDate,empty,sampleMedian,snapshot,
    check,salvage,peer,newGear,newLines,newCost,METRICS,series,compare,sorted};
})();
