// Tests for logs.js. No network. The import below is SYNTHETIC: invented numbers and a
// placeholder name in the aegis-logs-1 shape, matching the Java test fixtures.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({assert, console});
for (const name of ['catalog.js','model.js','logs.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context,{filename:name});
}
context.synthetic = JSON.stringify({format:'aegis-logs-1',code:'SynthCode0000001',title:'Synthetic <b>raid</b>',host:'www.warcraftlogs.com',truncated:false,
  fights:[{id:2,encounterId:9001,encounter:'Chillhowl',kill:true,size:10,difficulty:3,seconds:150,player:'Placeholdertank',damage:37500,dps:250,
    abilities:[{name:'Shield Slam',id:23925,casts:25,hits:20,crits:4,damage:15000,dps:100},{name:'Revenge',id:25288,casts:20,hits:18,crits:3,damage:12000,dps:80},
      {name:'Melee',id:1,casts:60,hits:50,crits:8,damage:9000,dps:60},{name:'Thunder Clap',id:11581,casts:6,hits:6,crits:0,damage:1500,dps:10}],
    avoidance:{swings:75,miss:4,dodge:6,parry:5,block:20},rageGained:1800,rageFromMelee:600,
    gear:[12640,0,0,0,0,0,0,0,0,0,2246,0,0,0,279259,1169,0]}]});
vm.runInContext(`
const state=initial(),market=SNAPSHOT;
assert.equal(logCode('SynthCode0000001'),'SynthCode0000001');
assert.equal(logCode(' https://www.warcraftlogs.com/reports/SynthCode0000001#fight=2 '),'SynthCode0000001');
for(const bad of ['', 'short', 'SynthCode00000012', '../../x/SynthCode000000', null])assert.equal(logCode(bad),null);
assert.equal(logEsc('<img src=x onerror="a">'),'&#60;img src=x onerror=&#34;a&#34;&#62;');

const r=logParse(synthetic),f=r.fights[0];
assert.equal(r.fights.length,1);
assert.equal(f.encounter,'Chillhowl');
assert.throws(()=>logParse('{'),/valid JSON/);
assert.throws(()=>logParse('{"format":"other","fights":[]}'),/aegis-logs-1/);
const bad=JSON.parse(synthetic);bad.fights[0].dps=-1;
assert.throws(()=>logParse(JSON.stringify(bad)));
const extra=JSON.parse(synthetic);extra.fights[0].script='<x>';extra.fights[0].gear.pop();
assert.throws(()=>logParse(JSON.stringify(extra)));
assert.equal('script' in logClean({...JSON.parse(synthetic),script:1}),false);

// 60 swings × 2.4 s over 150 s = 96% uptime. (1800 − 600) / 150 = 8 rage/s.
const c=logCalibrate(f,2.4);
assert.deepEqual(c.values,{seconds:150,uptime:96,ragePerSecond:8});
assert.equal(c.observedDps,250);
const long=logCalibrate({...f,seconds:900,rageGained:60000,rageFromMelee:0},2.4);
assert.equal(long.values.seconds,600);
assert.equal(long.values.uptime,16);
assert.equal(long.values.ragePerSecond,40);
assert(long.notes.some(n=>n.includes('Fight length 900')));
assert(long.notes.some(n=>n.includes('upper bound')));
assert.equal('uptime' in logCalibrate(f,0).values,false);

const sim=[{name:'Melee',dps:50},{name:'Shield Slam',dps:110},{name:'Revenge',dps:80},{name:'Sunder Armor',dps:0}];
const cmp=logCompare(sim,f);
assert.deepEqual(cmp.rows.map(x=>x.name),['Melee','Shield Slam','Revenge','Sunder Armor']);
assert.equal(cmp.logged,240);
assert.equal(cmp.simulated,240);
assert.equal(cmp.error,8.3);
assert.equal(cmp.bias,0);
assert.deepEqual(cmp.other,{names:['Thunder Clap'],dps:10});

let h=logHistoryAdd(null,'Chillhowl',{ts:1,model:'shield-1',error:8.3});
for(let i=2;i<=40;i++)h=logHistoryAdd(h,'Chillhowl',{ts:i,model:'shield-1',error:i});
assert.equal(h.Chillhowl.length,LOG_HISTORY_CAP);
assert.equal(h.Chillhowl[0].ts,11);
assert.deepEqual(logHistoryClean({x:[{ts:'bad'}],y:'no'}),{x:[]});
assert.deepEqual(logHistoryClean([1]),{});
assert.deepEqual(logHistoryClean({x:[{ts:9e15,model:'shield-1',error:1}]}),{x:[]});
for(const boss of ['__proto__','constructor','toString']){
  assert.deepEqual(logHistoryGet({},boss),[]);
  const p=logHistoryAdd({},boss,{ts:1,model:'shield-1',error:1});
  assert.equal(Object.getPrototypeOf(p),Object.prototype);
  assert.equal(logHistoryGet(p,boss).length,1);
  assert.equal(logHistoryGet(JSON.parse(JSON.stringify(p)),boss).length,1);
}
const nulls=JSON.parse(synthetic);nulls.fights[0].abilities.push(null);
assert.throws(()=>logParse(JSON.stringify(nulls)),/aegis-logs-1/);

const g=logGear(f);
assert.equal(g.complete,false);
assert.deepEqual(g.missing,[]);
assert.equal(logGear({...f,gear:PRESETS.fast.ids}).complete,true);
assert.deepEqual(logGear({...f,gear:[...PRESETS.fast.ids.slice(0,16),987654321]}).missing,[987654321]);

const rows=[{encounterId:9001,size:10,difficulty:3,partition:1,metric:'dps',dps:300},
  {encounterId:9001,size:20,difficulty:3,partition:1,metric:'dps',dps:500},{encounterId:9001,size:10,difficulty:3,partition:1,metric:'dps',dps:NaN}];
const peers=logPeers(rows,{encounterId:9001,size:10,partition:1,bracket:undefined});
assert.deepEqual(peers,{values:[300],dropped:2,enough:false});
assert.equal(logPeers(null).values.length,0);
console.log('PASS logs.js import, calibration, comparison, history, gear and peer assertions.');
`,context);
