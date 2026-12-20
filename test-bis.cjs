// BiS lists, gap view and upgrade ranking. Run through node test.cjs. No network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({assert, console, location:{hostname:'example.test'}});
for (const name of ['catalog.js','model.js','parse.js','bis.js','gap.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context,{filename:name});
}
vm.runInContext(`
const state=initial();let market=SNAPSHOT;
// Shape of the hand-entered lists.
assert(BIS.length>=3 && new Set(BIS.map(l=>l.key)).size===BIS.length);
for(const l of BIS){
  assert(l.url.startsWith('https://') && l.name && l.note && /^\\d{1,2} [A-Z][a-z]+ \\d{4}$/.test(l.retrieved),l.key);
  assert.equal(l.picks.length,SLOTS.length,l.key);
  l.picks.forEach((p,n)=>{
    if(!p)return;
    assert(typeof p.name==='string' && p.name,l.key+' '+n);
    // An ID must name the same item in the same slot of the catalogue.
    if(p.id!=null)assert.equal(CATALOG[KEYS[n]].find(i=>i.id===p.id)?.name,p.name,l.key+' '+n);
    else assert(!CATALOG[KEYS[n]].some(i=>i.name===p.name),'Add the catalogue ID for '+p.name);
  });
}
// Synthetic lists: not real source data.
const fake=[
  {key:'a',picks:SLOTS.map((_,n)=>n===0?{name:DB[22411].name,id:22411}:n===10?{name:DB[19325].name,id:19325}:n===11?{name:DB[272408].name,id:272408}:null)},
  {key:'b',picks:SLOTS.map((_,n)=>n===0?{name:DB[12640].name,id:12640}:n===10?{name:DB[272408].name,id:272408}:n===11?{name:'Synthetic Ring',id:null}:null)},
  {key:'c',picks:SLOTS.map((_,n)=>n===0?{name:DB[22411].name,id:22411}:null)}
];
const ids=PRESETS.bis.ids.slice();
const g=gap(ids,fake);
assert.equal(g.rows.length,17);
assert.equal(g.rows[0].consensus[0].id,22411);
assert.equal(g.rows[0].consensus[0].votes,2);
assert.equal(g.rows[0].sources,3);
assert.equal(g.rows[0].status,'gap');
assert.deepEqual(g.rows[0].cells.map(c=>c.status),['gap','match','gap']);
assert.equal(g.rows[1].status,'unknown');
// Rings compare as a pair, in either position.
assert.deepEqual(g.rows[10].consensus.map(p=>p.id),[272408,19325]);
assert.equal(g.rows[10].status,'match');
assert.equal(g.rows[11].status,'match');
assert.deepEqual(g.rows[10].cells.map(c=>c.status),['match','match','unknown']);
assert.deepEqual(g.rows[11].cells.map(c=>c.status),['match','gap','unknown']);
// A gap never suggests the ring the other slot already wears.
assert.deepEqual(g.rows[11].cells[1].want.map(p=>p.name),['Synthetic Ring']);
assert.deepEqual(g.rows[11].want.map(p=>p.id),[19325]);
// A list that names only the partner's ring leaves this slot matched.
const solo=[{key:'d',picks:SLOTS.map((_,n)=>n===10?{name:DB[272408].name,id:272408}:null)}];
assert.equal(gap(ids,solo).rows[11].status,'match');
assert.equal(gap(ids.map((id,n)=>n===10?19325:n===11?272408:id),solo).rows[10].status,'match');
assert.equal(g.known,3);
assert.equal(g.matched,2);
assert.deepEqual(bisBadges(11,272408,fake).map(l=>l.key),['a','b']);
assert.deepEqual(bisBadges(0,22411,fake).map(l=>l.key),['a','c']);
assert.deepEqual(bisMissing(fake),[{list:'b',n:11,name:'Synthetic Ring'}]);
// The bundled lists run through the same code.
assert.equal(gap(PRESETS.fast.ids).rows.length,17);
assert.equal(bisMissing().length,BIS.flatMap(l=>l.picks).filter(p=>p&&p.id==null).length);

// Synthetic /api/v1/upgrades response in the documented shape. Numbers are invented.
const response={model:'shield-1',iterations:200,seed:6060,simulated:4,base:{dps:330,tps:900,hp:5489,passiveBossCrit:3.84},swaps:[
  {slot:2,id:287042,dps:4,tps:10,hp:0,passiveBossCrit:0},
  {slot:0,id:22411,dps:-1,tps:-2,hp:345,passiveBossCrit:-0.2},
  {slot:16,id:18323,dps:3,tps:12,hp:0,passiveBossCrit:0},
  {slot:11,id:272408,dps:5,tps:8,hp:0,passiveBossCrit:0},
  {slot:10,id:272408,dps:5,tps:9,hp:0,passiveBossCrit:0},
  {slot:5,id:12936,dps:2,tps:6,hp:-30,passiveBossCrit:0},
  {slot:0,id:999999,dps:99,tps:99,hp:0,passiveBossCrit:0},
  {slot:0,id:22411,dps:'x',tps:1,hp:0,passiveBossCrit:0}
]};
const swaps=readUpgrades(response);
assert.equal(swaps.length,6);
assert.throws(()=>readUpgrades({model:'shield-2',swaps:[]}));
assert.throws(()=>rankUpgrades(swaps,'risk'));
state.ids=PRESETS.fast.ids.slice();
let r=rankUpgrades(swaps,'tps');
// 287042 is a craft with a price, 18323 a dungeon drop, 272408 Reals, 12936 a dungeon drop.
assert(r.gold.every(s=>Number.isSafeInteger(s.cost)));
assert.deepEqual(r.effort.map(s=>s.id),[18323,12936,272408]);
assert.equal(r.effort.find(s=>s.id===272408).tps,9);
assert(r.gold.concat(r.effort).every(s=>s.id!==22411));
assert.equal(rankUpgrades(swaps,'hp').effort.length+rankUpgrades(swaps,'hp').gold.length,1);
// Owned items cost nothing and rank first. A manual price changes the order.
const priced=price(287042);
if(priced!=null){
  assert.equal(r.gold[0].id,287042);
  assert.equal(r.gold[0].perGold,10/(priced/10000));
}
state.owned[287042]=true;
r=rankUpgrades(swaps,'tps');
assert.equal(r.gold[0].cost,0);
assert.equal(r.gold[0].perGold,Infinity);
state.owned={};
state.overrides[287042]=0;
assert.equal(rankUpgrades(swaps,'tps').gold[0].cost,0);
delete state.overrides[287042];
// Missing quotes are counted, never ranked as free.
state.overrides={};
const noQuote={...market,quotes:{...market.quotes}};delete noQuote.quotes[287042];
market=noQuote;
r=rankUpgrades(swaps,'tps');
assert.equal(r.unpriced,1);
assert(r.gold.every(s=>s.id!==287042));
assert.equal(rankUpgrades(swaps,'tps',2).effort.length,2);
// Parse Lab settings feed the ranking. Never opened: the old fixed scenario.
assert.deepEqual(upgradeScenario(ParseLab.settings()),{seconds:150,uptime:95,bonusAp:600,bonusCrit:8,armor:900,ragePerSecond:12,queueAt:45,reactionMs:80,iterations:200,seed:6060});
const raw={seconds:'300',uptime:'80',bonusAp:'0',bonusCrit:'12.5',armor:'1200',ragePerSecond:'20.5',queueAt:'101',reactionMs:'120',seed:'42',iterations:'5000',targetDps:'999'};
assert.deepEqual(ParseLab.clean(k=>raw[k]),{seconds:300,uptime:80,bonusAp:0,bonusCrit:12.5,armor:1200,ragePerSecond:20.5,queueAt:101,reactionMs:120,seed:42});
// Only the API's fields are sent, with bounded trials.
const sc=upgradeScenario(ParseLab.clean(k=>raw[k]));
assert.deepEqual(Object.keys(sc).sort(),[...UPGRADE_FIELDS,'iterations'].sort());
assert.equal(sc.iterations,100);
assert.equal(sc.seconds,300);
// Invalid, missing, out-of-range or fractional-integer values fall back to their defaults, per field.
const bad={seconds:'abc',uptime:'101',bonusAp:'',bonusCrit:'-1',armor:'900.5',ragePerSecond:'NaN',queueAt:'14',reactionMs:null,seed:'-3'};
assert.deepEqual(ParseLab.clean(k=>bad[k]),ParseLab.clean(()=>undefined));
assert.deepEqual(ParseLab.clean(k=>k==='uptime'?'60':undefined).uptime,60);
// Trials stay within the API's 100-500 and its work cap for every legal fight length.
for(let s=30;s<=600;s++){const n=upgradeTrials(s);assert(n>=100&&n<=200,s);if(s<=300)assert(n*s<=30000+s,s)}
assert.equal(upgradeTrials(150),200);
assert.equal(upgradeTrials(30),200);
assert.equal(upgradeTrials(600),100);
console.log('PASS BiS',BIS.length,'lists,',bisMissing().length,'picks outside the catalogue, gap and upgrade ranking assertions.');
`,context);
