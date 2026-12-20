'use strict';
// Pure helpers for imported Warcraft Logs fights in the "aegis-logs-1" shape that
// GET /api/v1/logs/{code} returns. DOM-free: test.cjs runs this file in node:vm.
// Every global here starts with log or LOG_ to stay clear of other scripts.
const LOG_FORMAT='aegis-logs-1';
// Ability labels the shield-1 result reports. Anything else in a log is "not modelled".
// Name mapping is deferred, not forgotten. The simulator row 'Iceblade frost' (Simulator.java) has no confirmed
// logged name. On 20 December 2026 the Wowhead Classic tooltip for item 13952
// (https://www.wowhead.com/classic/item=13952) showed "+ 1 - 5 Frost Damage" as plain weapon damage, with no
// Chance on hit text and no spell link or ID. The Forever page (https://www.wowhead.com/forever/item=13952/iceblade-hacker)
// returned 403 to curl and no tooltip to the page fetcher. Warcraft Logs ability names for the other rows are also
// unconfirmed, because its docs returned 403. Map a name here only once a source or a real log confirms it.
const LOG_MODELLED=['Melee','Shield Slam','Revenge','Heroic Strike','Sunder Armor','Iceblade frost'];
const LOG_HISTORY_CAP=30;
const logEsc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const logRound=(x,d=1)=>Math.round(x*10**d)/10**d;
const logClamp=(x,min,max)=>Math.min(max,Math.max(min,x));

// Accepts a bare 16-character code or a report link. Returns null if neither.
function logCode(input){
  const s=String(input??'').trim(),m=s.match(/\/reports\/([A-Za-z0-9]{16})(?:[/?#]|$)/);
  const code=m?m[1]:s;
  return /^[A-Za-z0-9]{16}$/.test(code)?code:null;
}

// Validates and copies an import. Only known fields survive. Throws a readable Error.
function logClean(x){
  const fail=()=>{throw Error('This is not an aegis-logs-1 import. Export one from the local API or Parse Lab.')};
  const str=v=>typeof v==='string'&&v.length<=80?v:fail();
  const n=(v,max=1e9)=>Number.isFinite(v)&&v>=0&&v<=max?v:fail();
  const int=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:fail();
  if(!x||typeof x!=='object'||x.format!==LOG_FORMAT||!Array.isArray(x.fights)||!x.fights.length||x.fights.length>50)fail();
  return {format:LOG_FORMAT,code:typeof x.code==='string'&&logCode(x.code)?x.code:'',title:str(x.title??''),
    host:str(x.host??''),truncated:!!x.truncated,fights:x.fights.map(f=>{
      if(!f||typeof f!=='object'||!Array.isArray(f.abilities)||f.abilities.length>40||!Array.isArray(f.gear)||f.gear.length!==17)fail();
      if(f.abilities.some(b=>!b||typeof b!=='object'))fail();
      const a=f.avoidance&&typeof f.avoidance==='object'?f.avoidance:fail();
      return {id:int(f.id),encounterId:int(f.encounterId),encounter:str(f.encounter),kill:!!f.kill,size:int(f.size??0,100),
        difficulty:int(f.difficulty??0,1000),seconds:n(f.seconds,86400),player:str(f.player??''),damage:n(f.damage),dps:n(f.dps,100000),
        abilities:f.abilities.map(b=>({name:str(b.name),id:int(b.id),casts:int(b.casts),hits:int(b.hits),crits:int(b.crits),
          damage:n(b.damage),dps:n(b.dps,100000)})),
        avoidance:Object.fromEntries(['swings','miss','dodge','parry','block'].map(k=>[k,int(a[k])])),
        rageGained:n(f.rageGained),rageFromMelee:n(f.rageFromMelee??0),gear:f.gear.map(id=>int(id))};
    })};
}

function logParse(text){
  if(typeof text!=='string'||!text.trim())throw Error('Paste an import first.');
  if(text.length>300000)throw Error('Use an import smaller than 300 KB.');
  let x;try{x=JSON.parse(text)}catch{throw Error('The import is not valid JSON.')}
  return logClean(x);
}

const logCasts=(f,name)=>f.abilities.filter(a=>a.name===name).reduce((s,a)=>s+a.casts,0);

// Turns one fight into Parse Lab inputs inside the form bounds, with a note for every clamp.
// speed is the logged main-hand speed in seconds, or 0 if the weapon is not in the catalogue.
function logCalibrate(f,speed){
  const notes=[],put=(label,raw,min,max,d)=>{
    const v=logClamp(logRound(raw,d),min,max);
    if(v!==logRound(raw,d))notes.push(`${label} ${logRound(raw,d)} is outside ${min}–${max}. Using ${v}.`);
    return v;
  };
  const values={seconds:put('Fight length',f.seconds,30,600,0)};
  const swings=logCasts(f,'Melee')+logCasts(f,'Heroic Strike');
  if(speed>0&&swings>0)values.uptime=put('Melee uptime',100*swings*speed/f.seconds,10,100,0);
  else notes.push('Uptime unchanged. The log has no melee swings or the main hand is not in the catalogue.');
  if(speed>0&&swings>0)notes.push('Uptime is estimated from swings × weapon speed. Parry haste and slows distort it.');
  values.ragePerSecond=put('Incoming rage / s',(f.rageGained-f.rageFromMelee)/f.seconds,0,40,1);
  notes.push(f.rageFromMelee>0?'Rage per second excludes your own melee rage, which the model adds itself.':
    'The log did not separate melee rage, so rage per second is an upper bound.');
  return {values,observedDps:logClamp(logRound(f.dps,1),0,100000),notes};
}

// Simulated ability DPS (shield-1 result rows) against one logged fight.
// error is the summed absolute gap over the modelled abilities, as a percentage of their logged DPS.
function logCompare(sim,f){
  const s=Object.fromEntries((sim||[]).map(a=>[a.name,a.dps]));
  const act={};for(const a of f.abilities)act[a.name]=(act[a.name]||0)+a.dps;
  const rows=LOG_MODELLED.filter(k=>k in s||k in act).map(name=>{
    const v=s[name]||0,logged=logRound(act[name]||0,2);
    return {name,sim:v,logged,diff:logRound(v-logged,2)};
  });
  const others=f.abilities.filter(a=>!LOG_MODELLED.includes(a.name));
  const logged=rows.reduce((t,r)=>t+r.logged,0),simmed=rows.reduce((t,r)=>t+r.sim,0);
  return {rows,other:{names:[...new Set(others.map(a=>a.name))],dps:logRound(others.reduce((t,a)=>t+a.dps,0),2)},
    simulated:logRound(simmed,2),logged:logRound(logged,2),
    error:logged>0?logRound(100*rows.reduce((t,r)=>t+Math.abs(r.diff),0)/logged,1):null,
    bias:logged>0?logRound(100*(simmed-logged)/logged,1):null};
}

// History is {boss:[entry,...]} in aegis-v1-parses. Anything malformed resets to {}.
// Boss names come from imports, so reads and writes use own properties only ("__proto__" is a name too).
function logHistoryClean(x){
  if(!x||typeof x!=='object'||Array.isArray(x))return {};
  const ok=e=>e&&typeof e==='object'&&Number.isSafeInteger(e.ts)&&e.ts>=0&&e.ts<=8.64e15&&typeof e.model==='string'&&(e.error===null||Number.isFinite(e.error));
  return Object.fromEntries(Object.entries(x).filter(([k,v])=>k.length<=80&&Array.isArray(v)).slice(0,50)
    .map(([k,v])=>[k,v.filter(ok).slice(-LOG_HISTORY_CAP)]));
}
const logHistoryGet=(h,boss)=>{const key=String(boss).slice(0,80);return h&&Object.hasOwn(h,key)&&Array.isArray(h[key])?h[key]:[]};
function logHistoryAdd(history,boss,entry){
  const h=logHistoryClean(history),key=String(boss).slice(0,80);
  return {...h,[key]:[...logHistoryGet(h,key),entry].slice(-LOG_HISTORY_CAP)};
}

// Positional IDs from a log, with the ones the catalogue lacks (add-catalog-item covers them).
function logGear(f){
  const ids=f.gear.slice(),missing=ids.filter(id=>id&&!DB[id]);
  return {ids,missing,complete:ids.every(id=>DB[id])};
}

// Peers for any feature: keeps ranking rows that match every given filter, then returns
// their DPS as a Parse Lab cohort. Row shape: {encounterId,size,difficulty,partition,metric,bracket,dps}.
// Mapping the live rankings JSON onto these rows is deferred (ROADMAP.md, idea 3).
function logPeers(rows,match={}){
  const keys=Object.keys(match).filter(k=>match[k]!=null);
  const values=[];let dropped=0;
  for(const r of Array.isArray(rows)?rows:[]){
    const fits=r&&keys.every(k=>r[k]===match[k])&&Number.isFinite(r.dps)&&r.dps>=0&&r.dps<=100000;
    if(fits&&values.length<5000)values.push(r.dps);else dropped++;
  }
  return {values,dropped,enough:values.length>=10};
}
