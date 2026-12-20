'use strict';
// Slots are positional. Identical item families share a catalogue, but each ring
// and trinket position can be changed independently.
const SLOTS = ['Head','Neck','Shoulders','Back','Chest','Wrists','Hands','Waist','Legs','Feet','Ring 1','Ring 2','Trinket 1','Trinket 2','Main hand','Shield','Ranged'];
const KEYS = 'head neck shoulder back chest wrist hands waist legs feet ring ring trinket trinket main shield ranged'.split(' ');
const DB = Object.fromEntries(Object.values(CATALOG).flat().map(i=>[i.id,i]));
const PRESETS = {
  fast: {name:'Buy & craft', ids:[12640,287024,273950,287044,13067,16735,16737,16736,14554,287033,2246,284282,2802,833,279259,1169,2100],
    info:'Auction gear and crafts only. Check your Hyjal quest rewards before buying a necklace.'},
  bis: {name:'Pre-raid BiS', ids:[12640,15411,273950,13340,226862,12936,226861,13142,13498,287033,272408,19325,272437,13965,14555,1169,18323],
    info:'A shield threat target built around 8% melee hit. Includes reputation, dungeon currency and Heroism upgrades.'},
  safe: {name:'Survival', ids:[226869,275736,273950,272415,226872,226865,226870,226866,226868,226871,272409,11669,272440,18466,279259,12602,280020],
    info:'A sturdier swap set for hard physical hits. Work toward Heroism and compare boss damage with your healers.'},
  seen: {name:'Most worn', ids:[22411,275736,226867,272415,226862,226865,226870,226866,13498,226871,19325,272408,272437,18466,13952,19321,18323],
    info:'Most common item per slot among 3,351 logged Protection raiders. Individual players can wear different combinations.'}
};
const SHARES = [28,66,42,35,17,57,59,31,30,39,47,47,57,37,19,29,31];
const MATS = [[12717,1,'Plans: Lionheart Helm'],[12359,80,'Thorium Bar'],[12360,12,'Arcanite Bar'],[8146,40,'Wicked Claw'],[12361,10,'Blue Sapphire'],[12800,4,'Azerothian Diamond']];
const INGREDIENTS = {18357:'Codex of Defense',19267:'Elementals Deck',19257:'Warlords Deck'};
const STAT = {armor:'Armor',str:'Strength',agi:'Agility',sta:'Stamina',ap:'Attack power',hp:'Health',bv:'Block value',def:'Defense',hit:'Hit',crit:'Crit',exp:'Expertise',block:'Block',dodge:'Dodge',parry:'Parry',fr:'Fire resist',nr:'Nature resist',sr:'Shadow resist',frost:'Frost resist',arc:'Arcane resist',dps:'Weapon DPS',speed:'Speed'};
const percent = new Set(['hit','crit','exp','block','dodge','parry','risk']);
const instant = i=>['Craft','AH','Vendor'].includes(i.via);
function conflict(ids,n,id){
  const item=DB[id];
  const other=ids.find((v,k)=>k!==n && (v===id || item.group && item.group===DB[v].group));
  if(!other)return '';
  if(id===other)return item.unique?'Unique item already equipped':'Already in the other slot. This planner uses distinct pairs.';
  return `Conflicts with ${DB[other].name} (${item.group})`;
}
function valid(ids){
  return Array.isArray(ids) && ids.length===SLOTS.length &&
    ids.every((id,n)=>CATALOG[KEYS[n]].some(i=>i.id===id) && !conflict(ids,n,id));
}
function changed(ids,n,id){const copy=ids.slice();copy[n]=id;return copy}
function stats(ids,anticipation=5){
  const gear=ids.map(id=>DB[id]);
  const v=Object.fromEntries(Object.keys(STAT).map(key=>[key,0]));
  for(const item of gear)for(const [k,val] of Object.entries(item.stats)){
    if(k!=='speed' && k!=='dps') v[k]+=val;
  }
  // Apply passive set bonuses once. Triggered buffs are described separately.
  const sets=[];
  for(const name of ['Valor','Heroism','Imperial Plate']){
    let count=gear.filter(i=>name==='Imperial Plate'?i.name.startsWith(name):i.name.endsWith(' of '+name)).length;
    if(count<2)continue;
    let effects=[];
    if(name==='Imperial Plate'){
      v.def+=7;effects.push('+7 Defense');
      if(count>=3){v.hit+=1;effects.push('+1% hit')}
      if(count>=5){v.str+=20;effects.push('+20 Strength')}
      if(count>=6){v.crit+=1;effects.push('+1% crit')}
    }else{
      for(const key of ['fr','nr','sr','arc','frost'])v[key]+=8;
      effects.push('+8 resistances');
      if(name==='Valor' && count>=3){v.str+=15;effects.push('+15 Strength')}
      if(name==='Heroism' && count>=6){v.str+=20;effects.push('+20 Strength')}
      if(count>=(name==='Valor'?6:3))effects.push('+15 health / 5s');
    }
    sets.push({name,count,effects});
  }
  // Unbuffed Human Warrior. All ratings have already been normalized in CATALOG.
  v.str+=120;v.sta+=110;v.agi+=80;
  v.hp+=1689+20+(v.sta-20)*15;
  v.ap+=160+v.str*2;
  v.armor+=v.agi*2;
  v.crit+=1+v.agi/20;
  v.bv+=Math.floor(v.str/20);
  v.def+=300+4*anticipation;
  v.risk=Math.max(0,(440-v.def)*0.04);
  v.dps=gear[14].stats.dps; v.speed=gear[14].stats.speed;
  for(const k in v)v[k]=Math.round(v[k]*100)/100;
  return {...v,sets};
}
const initial=()=>({ids:PRESETS.fast.ids.slice(),mode:'fast',cap:30000000,anticipation:5,method:'craft',tip:0,overrides:{},owned:{},saved:null});
const activePreset=ids=>Object.keys(PRESETS).find(p=>PRESETS[p].ids.every((id,n)=>ids[n]===id));
// Copper stays integral all the way through pricing and cap validation.
function price(id){
  if(Object.hasOwn(state.overrides,id))return state.overrides[id];
  return market.quotes[id]?.[0]??null;
}
function line(id,qty,label,n){
  const unit=price(id), stock=market.quotes[id]?.[1]||0;
  const manual=Object.hasOwn(state.overrides,id);
  const total=state.owned[id]?0:unit===null?null:unit*qty;
  return {id,qty,label,n,unit,total,stock,manual,unknown:total===null || (!state.owned[id]&&!manual&&stock<qty)};
}
function sum(lines){
  return {cost:lines.reduce((s,r)=>s+(r.total??0),0),missing:lines.filter(r=>r.unknown).length};
}
function lion(method=state.method){
  if(method==='buy')return [line(12640,1,'Lionheart Helm',0)];
  const lines=MATS.slice(method==='craft'?0:1).map(m=>line(...m,0));
  if(method==='order')lines.push({id:'tip',qty:1,n:0,label:'Smith fee',unit:state.tip,total:state.tip,manual:true,unknown:false});
  return lines;
}
function cart(ids=state.ids){
  let lines=[],tasks=[];
  ids.forEach((id,n)=>{
    const a=DB[id];
    if(id===12640){lines.push(...lion());return}
    if(instant(a))lines.push(line(id,1,a.name,n));
    else{
      if(a.buy)lines.push(line(a.buy,1,INGREDIENTS[a.buy],n));
      tasks.push({item:a,n});
    }
  });
  const result=sum(lines);
  return {...result,lines,tasks,ok:!result.missing&&result.cost<=state.cap};
}
function sliceMarket(payload){
  if(payload.region!=='us'||payload.faction!=='alliance'||payload.label!=='PvP'||!Number.isFinite(payload.ts)||!Array.isArray(payload.rows))throw Error('Different auction house');
  const index=['id','minp','qty','sfx','bkey'].map(k=>payload.fields.indexOf(k));
  if(index.includes(-1))throw Error('Changed quote format');
  const quotes={},ids=new Set([...Object.keys(DB).map(Number),...MATS.map(m=>m[0]),18357,19257,19267]);
  for(const row of payload.rows){
    const [id,p,q,suffix,key]=index.map(n=>row[n]);
    const match=id===10258?(key==='12727' && suffix==='of the Tiger'):(!suffix && !key);
    if(!ids.has(id)||!match||!(Number.isSafeInteger(p)&&p>0&&Number.isSafeInteger(q)&&q>0))continue;
    quotes[id]=[p,q];
  }
  if(Object.keys(quotes).length<10)throw Error('Insufficient listings');
  return {ts:payload.ts,scanned:payload.scanned,quotes};
}
// Curated paths keep the quick start distinct from the slower maximum-threat goal.
const BEST={
 head:[12640,22411,20521,226869,12620],neck:[275736,15411,287024,22150,19491],
 shoulder:[273950,287042,287022,226867,271959],back:[287044,272414,272415,13340,284262],
 chest:[226862,13067,252484,12618,15413],wrist:[12936,16735,280010,226865,12425],
 hands:[226861,16737,273945,226870,14551],waist:[13142,16736,19051,272403,226866],
 legs:[13498,22385,14554,273944,22672],feet:[287033,226857,226871,13070,273951],
 ring:[272408,19325,2246,17713,284282,18701,12548],trinket:[272437,13965,18466,11815,2802,22321,272440],
 main:[279259,14555,22384,13952,11684],shield:[1169,19321,18696,279262,12602],ranged:[18323,2100,12651,280020,13040]
};
function ranked(n,kind){
  const key=KEYS[n], all=CATALOG[key];
  const head=kind==='instant'?[PRESETS.fast.ids[n],...BEST[key]]:kind==='tank'?[PRESETS.safe.ids[n],...BEST[key]]:[PRESETS.bis.ids[n],...BEST[key]];
  const isFree=i=>!conflict(state.ids,n,i.id);
  const order=[...new Set([...head,...all.map(i=>i.id)])].map(k=>DB[k]);
  const list=kind==='instant'?order.filter(instant):order;
  return [...list.filter(isFree),...list.filter(i=>!isFree(i))];
}
