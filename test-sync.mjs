import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './worker.mjs';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const wrap=statement=>({first:async()=>statement.get(),bind(...args){return{all:async()=>({results:statement.all(...args)}),first:async()=>statement.get(...args),run:()=>statement.run(...args)}}});
const env={APP_CODE:'test-code',SESSION_SECRET:'test-secret-longer-than-thirty-two-characters',LOGIN_LIMIT:{limit:async()=>({success:true})},SYNC_LIMIT:{limit:async()=>({success:true})},TRAINING_DB:{prepare:sql=>wrap(sqlite.prepare(sql)),batch:async statements=>statements.map(s=>s.run())}};
const base='https://example.com';let result=await worker.fetch(new Request(base+'/pt/login',{method:'POST',headers:{Origin:base},body:'code=test-code'}),env);const cookie=result.headers.get('set-cookie').split(';')[0];
async function call(key,documents){return worker.fetch(new Request(base+'/pt/api/sync',{method:documents?'PUT':'GET',headers:{Cookie:cookie,Origin:base,'X-PT-Sync-Key':key},...(documents?{body:JSON.stringify({documents})}:{})}),env)}
assert.equal((await call('bad')).status,401);const key='1'.repeat(64);const document={value:{status:'done',sets:{squat:[{kg:'50',reps:'8',done:true}]}},updated:Date.now()};assert.equal((await call(key,{'logs/test':document})).status,200);assert.deepEqual((await(await call(key)).json()).documents['logs/test'],document);assert.deepEqual((await(await call('2'.repeat(64))).json()).documents,{});
await call(key,{'logs/test':{...document,updated:document.updated-1,value:{status:'open'}}});assert.equal((await(await call(key)).json()).documents['logs/test'].value.status,'done');assert.equal((await call(key,{'invalid/key':document})).status,400);
env.PT_PAIRING_CODE='test-pairing-code';
const pair=(syncKey,code)=>worker.fetch(new Request(base+'/pt/api/connect-pt',{method:'POST',headers:{Cookie:cookie,Origin:base,'X-PT-Sync-Key':syncKey},body:JSON.stringify({code})}),env);
assert.equal((await pair(key,'wrong')).status,403);assert.equal((await pair(key,'test-pairing-code')).status,200);assert.equal((await pair('2'.repeat(64),'test-pairing-code')).status,409);assert.equal((await(await call(key)).json()).agentConnected,true);assert.equal((await(await call('2'.repeat(64))).json()).agentConnected,false);
console.log('PASS: SQL schema, private sync, stale-write protection, owner pairing, wrong-code rejection and prevention of owner replacement');sqlite.close();
