#!/usr/bin/env node
// PostToolUse hook (see .claude/settings.json). After Claude edits catalog.js or model.js at the
// project root, run the strict-JSON parse that the Java API relies on, then node test.cjs.
// Exit code 2 shows the failure to Claude. Other files and unreadable input exit 0 silently.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=process.env.CLAUDE_PROJECT_DIR||path.resolve(__dirname,'..','..');
const fail=message=>{process.stderr.write(message.trimEnd()+'\n');process.exit(2)};
let input='';
process.stdin.setEncoding('utf8').on('data',chunk=>input+=chunk).on('end',()=>{
  let file;
  try{file=JSON.parse(input).tool_input?.file_path}catch{process.exit(0)}
  if(typeof file!=='string')process.exit(0);
  const name=path.relative(root,path.resolve(root,file));
  if(name!=='catalog.js'&&name!=='model.js')process.exit(0);
  if(name==='catalog.js'){
    const source=fs.readFileSync(path.join(root,'catalog.js'),'utf8'),marker='const CATALOG = ';
    const start=source.indexOf(marker);
    if(start<0)fail(`catalog.js no longer contains "${marker}", which the Java API looks for.`);
    try{JSON.parse(source.slice(start+marker.length,source.lastIndexOf(';')))}
    catch(error){fail(`CATALOG in catalog.js is not strict JSON, so the Java API would reject it: ${error.message}`)}
  }
  const run=spawnSync(process.execPath,['test.cjs'],{cwd:root,encoding:'utf8',timeout:50000});
  if(run.status!==0)fail(`node test.cjs failed after the edit to ${name}:\n${run.stdout??''}${run.stderr??''}${run.error?run.error.message:''}`);
});
