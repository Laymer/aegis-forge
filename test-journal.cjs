// Armory import and gear journal tests. Run through node test.cjs, or alone with node test-journal.cjs.
// No network. Every fixture below is SYNTHETIC: it follows the documented Profile API equipment
// shape, uses placeholder names and does not describe a real character.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({assert, console});
for (const name of ['catalog.js','model.js','samples.js','armory.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context,{filename:name});
}
vm.runInContext(`
const state=initial(),market=SNAPSHOT;
const types=Object.keys(Armory.TYPES);
// SYNTHETIC armory response: Buy & craft gear plus a shirt, a tabard and one uncatalogued item.
const synthetic=ids=>({character:{name:'Example Tank',realm:{slug:'forever'}},
  equipped_items:[{item:{id:45},slot:{type:'SHIRT'},name:'Placeholder Shirt'},
    ...ids.map((id,n)=>({item:{id},slot:{type:types[n]},name:{en_US:'Synthetic item '+n}})),
    {item:{id:5976},slot:{type:'TABARD'},name:'Placeholder Tabard'}]});
let r=Armory.parse(JSON.stringify(synthetic(PRESETS.fast.ids)));
assert.equal(r.source,'armory');
assert.equal(r.name,'Example Tank');
assert.deepEqual(r.ids,PRESETS.fast.ids);
assert.deepEqual(r.ignored,['SHIRT','TABARD']);
assert(!r.missing.length && !r.issues.length);
let m=Armory.merge(r,PRESETS.bis.ids);
assert(m.ok && !m.filled.length && !m.conflicts.length);

// Missing items are flagged with their slot and keep the base item in the merged loadout.
const odd=PRESETS.fast.ids.slice();odd[0]=999999001;
r=Armory.fromProfile(synthetic(odd));
assert.equal(r.ids[0],null);
assert.deepEqual(r.missing,[{n:0,id:999999001,name:'Synthetic item 0'}]);
m=Armory.merge(r,PRESETS.bis.ids);
assert.deepEqual(m.filled,[0]);
assert.equal(m.ids[0],PRESETS.bis.ids[0]);
assert(m.ok);

// A catalogued item in the wrong slot is an issue, not a missing item.
const wrong=PRESETS.fast.ids.slice();wrong[0]=1169;
r=Armory.fromProfile(synthetic(wrong));
assert.equal(r.ids[0],null);assert.equal(r.issues.length,1);assert(!r.missing.length);

// Conflicts follow the planner's rules: the same ring twice is refused.
const twice=PRESETS.fast.ids.slice();twice[11]=twice[10];
m=Armory.merge(Armory.fromProfile(synthetic(twice)),PRESETS.fast.ids);
assert(!m.ok && m.conflicts.length===2);

// Item ID lists: positional, share links, item links and unordered lists.
r=Armory.parse(PRESETS.bis.ids.join('\\n'));
assert.equal(r.source,'positional');assert.deepEqual(r.ids,PRESETS.bis.ids);
r=Armory.parse('https://example.invalid/?gear='+PRESETS.safe.ids.join('-')+'&ant=5#equipment');
assert.deepEqual(r.ids,PRESETS.safe.ids);
const shuffled=PRESETS.seen.ids.slice().reverse();
r=Armory.parse(shuffled.map(id=>'|cff0070dd|Hitem:'+id+'::::::::60:::::|h[x]|h|r').join(' '));
assert.equal(r.source,'list');
assert(Armory.merge(r,PRESETS.fast.ids).ok);
assert.equal(new Set(r.ids).size,17);
r=Armory.parse('12640, 2246, 284282, 19325, 777777777');
assert.equal(r.ids[0],12640);
assert.deepEqual([r.ids[10],r.ids[11]],[2246,284282]);
assert.deepEqual(r.missing,[{n:null,id:777777777,name:''}]);
assert.equal(r.issues.length,1); // a third ring has no free slot
m=Armory.merge(r,PRESETS.fast.ids);
assert.equal(m.filled.length,14);
// Seventeen positional numbers with 0 leave a slot to the base.
const zeroed=PRESETS.fast.ids.slice();zeroed[16]=0;
r=Armory.parse(zeroed.join(' '));
assert.equal(r.source,'positional');assert.equal(r.ids[16],null);
assert.throws(()=>Armory.parse(''));
assert.throws(()=>Armory.parse('{not json'));
assert.throws(()=>Armory.parse('{"character":{}}'),/equipped_items/);
assert.throws(()=>Armory.parse('no numbers here'));
assert.throws(()=>Armory.parse(Array(61).fill(1).join(' ')));

// API response shape from GET /api/v1/armory/{realm}/{name}.
const apiIds=PRESETS.fast.ids.slice();apiIds[3]=null;
r=Armory.parse(JSON.stringify({name:'Example Tank',realm:'forever',ids:apiIds,missing:[{slot:3,id:888888,name:'Synthetic Cloak'}]}));
assert.equal(r.source,'api');assert.equal(r.ids[3],null);assert.equal(r.missing[0].n,3);
r=Armory.parse(JSON.stringify({name:'x',ids:apiIds,missing:[],issues:['Head: item 1169 belongs to another slot',7]}));
assert.deepEqual(r.issues,['Head: item 1169 belongs to another slot']);

// Escaping for imported names.
assert.equal(Armory.esc('<img src=x onerror="a">&\\''),'&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');

// Journal snapshots.
const s1=Armory.snapshot({date:'2026-12-01',ids:PRESETS.fast.ids,anticipation:5,spent:0});
assert.equal(s1.hp,5489);assert.equal(s1.hit,3);assert.equal(s1.def,344);
assert.equal(s1.median,335.6);assert.equal(s1.medianSource,'sample');
const custom=changed(PRESETS.fast.ids,16,18323);
const s2=Armory.snapshot({date:'2026-12-20',ids:custom,anticipation:5,spent:1234567});
assert.equal(s2.median,null);assert.equal(s2.medianSource,null);
assert.equal(Armory.snapshot({ids:PRESETS.fast.ids,anticipation:4}).median,null);
assert.equal(Armory.snapshot({ids:custom,median:401.5,medianSource:'api'}).medianSource,'api');
assert.throws(()=>Armory.snapshot({date:'2026-02-30',ids:custom}));
assert.throws(()=>Armory.snapshot({ids:custom.slice(1)}));
assert.throws(()=>Armory.snapshot({ids:custom,spent:1.5}));

// New gear and the shopping lines it maps to.
assert.deepEqual(Armory.newGear(s1.ids,s2.ids),[{n:16,id:18323}]);
const swapped=PRESETS.fast.ids.slice();[swapped[10],swapped[11]]=[swapped[11],swapped[10]];
assert.deepEqual(Armory.newGear(PRESETS.fast.ids,swapped),[]);
assert.equal(Armory.newGear(null,PRESETS.fast.ids).length,17);
const lines=Armory.newLines(null,PRESETS.fast.ids);
assert.equal(Armory.newCost(null,PRESETS.fast.ids),22582823);
assert(lines.some(l=>l.id===12717)); // Lionheart craft route lists the plans
assert.deepEqual(Armory.newLines(s1.ids,s2.ids),[]); // Satyr's Bow is a dungeon drop
const bought=changed(PRESETS.fast.ids,4,226862);
assert(Armory.newLines(PRESETS.fast.ids,bought).every(l=>Number.isSafeInteger(l.total??0)));

// Export and import round trip with validation.
const journal={v:1,snapshots:[s2,s1],peers:[]};
const back=Armory.check(JSON.parse(JSON.stringify(journal)));
assert.deepEqual(back.snapshots.map(s=>s.date),['2026-12-01','2026-12-20']);
assert.deepEqual(Armory.series(back.snapshots,'median'),[{date:'2026-12-01',value:335.6}]);
assert.deepEqual(Armory.series(back.snapshots,'spent').map(p=>p.value),[0,123.4567]);
assert.equal(Armory.check([s1]).snapshots.length,1);
for(const bad of [null,{v:2},{v:1,snapshots:'x'},{v:1,snapshots:[{...s1,date:'yesterday'}]},
  {v:1,snapshots:[{...s1,ids:s1.ids.slice(0,16)}]},{v:1,snapshots:[{...s1,spent:-1}]},
  {v:1,snapshots:[{...s1,hp:'5489'}]},{v:1,snapshots:[{...s1,median:1e9}]},
  {v:1,snapshots:Array(501).fill(s1)},{v:1,peers:[{name:'',date:'2026-12-20',ids:[],missing:[]}]}])
  assert.throws(()=>Armory.check(bad));
assert.equal(Armory.check({v:1,snapshots:[{...s1,note:'<b>x</b>'.repeat(30)}]}).snapshots[0].note.length,80);

// A stored journal with one stale entry keeps the rest instead of resetting.
let sv=Armory.salvage({v:1,snapshots:[s1,{...s1,ids:[1,2,3]}],peers:[{name:'',date:'x'}]});
assert.equal(sv.journal.snapshots.length,1);assert.equal(sv.skipped,2);
assert.equal(Armory.salvage(JSON.parse(JSON.stringify(journal))).skipped,0);
assert.equal(Armory.salvage({v:9}).skipped,1);
assert.deepEqual(Armory.salvage({v:9}).journal,Armory.empty());

// Peers keep unknown items as null and compare slot by slot.
const pr=Armory.peer({...Armory.fromProfile(synthetic(odd)),name:'Placeholder Peer'},'2026-12-20');
assert.equal(pr.ids[0],null);assert.deepEqual(pr.missing,[999999001]);
assert.deepEqual(Armory.check({v:1,peers:[pr]}).peers,[pr]);
let cmp=Armory.compare(PRESETS.fast.ids,pr);
assert.equal(cmp.shared,16);assert.equal(cmp.stats,null);
cmp=Armory.compare(PRESETS.fast.ids,Armory.peer({...Armory.parse(PRESETS.bis.ids.join(' ')),name:'Placeholder Two'}));
assert.equal(cmp.stats.hp,4769);
const bisPeer=Armory.peer({...Armory.parse(PRESETS.bis.ids.join(' ')),name:'Placeholder Two'});
assert.deepEqual(Armory.compare(PRESETS.fast.ids,bisPeer,0).stats,stats(PRESETS.bis.ids,0));
assert.throws(()=>Armory.peer({name:' ',ids:PRESETS.bis.ids,missing:[]}));

// Cross-feature: gear from a logged fight (SYNTHETIC aegis-logs-1 fight) and parse links on snapshots.
const logged={player:'Example Tank',gear:PRESETS.bis.ids.map((id,n)=>n===16?0:n===1?999999002:id)};
r=Armory.fromLog(logged);
assert.equal(r.source,'log');assert.equal(r.name,'Example Tank');
assert.equal(r.ids[16],null);assert.equal(r.ids[0],PRESETS.bis.ids[0]);
assert.deepEqual(r.missing,[{n:1,id:999999002,name:''}]);
assert.throws(()=>Armory.fromLog({gear:[1,2,3]}));
const link={code:'AbCdEfGh12345678',fight:7,boss:'Chillhowl',dps:301.25};
assert.deepEqual(Armory.cleanLog(link),link);
assert.deepEqual(Armory.cleanLog({...link,code:'',dps:'x'}),{...link,code:'',dps:null});
for(const bad of [null,{...link,code:'short'},{...link,fight:-1},{...link,boss:''},{...link,code:'<img src=x onerror=1>xx'}])
  assert.equal(Armory.cleanLog(bad),null);
const s3=Armory.snapshot({date:'2026-12-20',ids:PRESETS.fast.ids,log:link});
assert.deepEqual(s3.log,link);assert.equal(s1.log,null);
assert.deepEqual(Armory.check({v:1,snapshots:[s3],peers:[]}).snapshots[0].log,link);
assert.equal(Armory.check({v:1,snapshots:[{...s3,log:{code:'bad'}}],peers:[]}).snapshots[0].log,null);
const {log:_,...old}=s1;assert.equal(Armory.check([old]).snapshots[0].log,null); // saves from before the link load
console.log('PASS armory import, journal, peer and logged-gear assertions.');
`,context);
