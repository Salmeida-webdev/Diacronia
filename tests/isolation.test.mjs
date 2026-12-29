import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {pbkdf2Sync} from 'node:crypto';
import worker from '../cloudflare/worker.mjs';

function database(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(readFileSync(new URL('../cloudflare/schema.sql',import.meta.url),'utf8'));
 const prepare=sql=>({bind(...args){
  const statement=sqlite.prepare(sql);
  return {first:async()=>statement.get(...args)||null,all:async()=>({results:statement.all(...args)}),run:async()=>statement.run(...args)};
 }});
 return {sqlite,prepare,batch:async items=>{sqlite.exec('BEGIN');try{let out=[];for(const i of items)out.push(await i.run());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}};
}
test('API isolates tenants, demo platform scope and subscriber records',async()=>{
 const db=database(),s=db.sqlite;
 for(const co of ['demo','other'])s.prepare('INSERT INTO companies VALUES (?,?,?,?)').run(co,co,'Teste','{}');
 s.prepare('INSERT INTO demo_tenants VALUES (?)').run('demo');
 const salt='test-salt',hash=salt+':'+pbkdf2Sync('test-password',salt,100000,32,'sha256').toString('hex');
 for(const role of ['admin','platform','subscriber'])s.prepare('INSERT INTO users VALUES (?,?,?,?,?,?)').run(role,'demo',role,role+'@test.local',hash,role==='subscriber'?'s1':null);
 for(const sub of ['s1','s2'])s.prepare('INSERT INTO subscribers VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(sub,'demo',sub,sub+'@test.local','2026-01-01','Teste','Teste','Teste','Teste','Teste','{}');
 for(const [id,co,sub] of [['own','demo','s1'],['another','demo','s2'],['foreign','other','s3']])s.prepare('INSERT INTO records VALUES (?,?,?,?,?,?,?)').run(id,co,'support',id,'Pendente',JSON.stringify({subscriber_id:sub}),'2026-01-01');
 const call=async(path,{token,company,body,origin='https://diacronia.netlify.app'}={})=>{
  let headers={Origin:origin,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;if(company)headers['X-Company']=company;
  let r=await worker.fetch(new Request('https://worker.test'+path,{method:body===undefined?'GET':'POST',headers,...(body===undefined?{}:{body:JSON.stringify(body)})}),{DB:db});return {status:r.status,data:await r.json()};
 };
 const login=async role=>(await call('/api/login',{body:{email:role+'@test.local',password:'test-password'}})).data.token;
 const admin=await login('admin'),platform=await login('platform'),subscriber=await login('subscriber');
 assert.ok(admin&&platform&&subscriber);
 assert.equal((await call('/api/resource/records',{token:admin,company:'other'})).status,403);
 assert.equal((await call('/api/resource/records',{token:platform,company:'other'})).status,403);
 assert.deepEqual((await call('/api/resource/records',{token:subscriber})).data.map(r=>r.id),['own']);
 assert.equal((await call('/api/action',{token:subscriber,body:{type:'record',data:{id:'another',kind:'support',title:'Alteração'}}})).status,403);
 assert.equal((await call('/api/resource/users',{token:subscriber})).status,403);
 assert.equal((await call('/health',{origin:'https://untrusted.example'})).status,403);
 s.close();
});
