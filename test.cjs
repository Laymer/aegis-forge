// Run with Node 20+ from a checkout. No network or third-party packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({assert, console});
for (const name of ['catalog.js','model.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context,{filename:name});
}
vm.runInContext(`
const state=initial(),market=SNAPSHOT;
assert.equal(Object.keys(DB).length,Object.values(CATALOG).flat().length);
assert.equal(SLOTS.length,17);
let checked=0;
for(const p of Object.values(PRESETS)){
  assert(valid(p.ids),p.name);
  state.ids=p.ids.slice();
  assert.equal(new Set(state.ids).size,17);
  for(const [n,k] of KEYS.entries()){
    for(const mode of ['instant','bis','tank']){
      const rows=ranked(n,mode);
      assert(rows.length>=5,k);
      if(mode==='instant')assert(rows.every(instant));
    }
    for(const a of CATALOG[k]){
      assert(a.url.startsWith('https://'));
      assert(a.sprite>=0 && a.sprite<110 && a.note && a.source);
      assert(Object.keys(a.stats).every(key=>key in STAT));
      if(conflict(state.ids,n,a.id))continue;
      const test=changed(state.ids,n,a.id);
      assert(valid(test));
      assert(Object.values(stats(test)).every(v=>Array.isArray(v)||Number.isFinite(v)));
      assert(Number.isSafeInteger(cart(test).cost));
      checked++;
    }
  }
}
state.ids=PRESETS.fast.ids.slice();
assert(state.ids.every(id=>instant(DB[id])));
assert.equal(stats(state.ids).hit,3);
assert.equal(stats(state.ids).def-stats(state.ids,0).def,20);
assert.equal(stats(PRESETS.bis.ids).hit,8);
assert.equal(stats(PRESETS.bis.ids).exp,5);
assert.equal(stats(state.ids).sets[0].count,3);
assert.equal(stats(state.ids).sets[0].name,'Valor');
assert.equal(stats(changed(state.ids,0,22411)).hp-stats(state.ids).hp,23*15);
assert(conflict(state.ids,11,state.ids[10]));
assert(conflict(state.ids,6,273945));
assert(conflict(PRESETS.bis.ids,4,15413));
assert(conflict(PRESETS.bis.ids,12,13966));
assert(!valid(changed(state.ids,0,1169)));
assert(!valid(state.ids.slice(1)));
assert(cart().ok);
const c=cart().cost;
assert.equal(c,22582823);
assert.equal(sum(lion('craft')).cost,6326002);
assert.equal(sum(lion('buy')).cost,4750000);
state.cap=c-1;
assert(!cart().ok);
state.cap=c;
assert(cart().ok);
state.owned[12717]=true;
assert.equal(cart().cost,c-1980000);
state.owned[12717]=false;
state.ids[8]=22385;
assert(!cart().ok && cart().missing===1);
state.overrides[22385]=1000000;
assert(cart().ok);
assert.throws(()=>sliceMarket({region:'eu'}));
console.log('PASS',Object.keys(DB).length,'items,',checked,'legal swaps and all budget, set, conflict and stat assertions.');
`,context);
require('./test-journal.cjs');
require('./test-bis.cjs');
require('./logs.test.cjs');
