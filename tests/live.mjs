import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const base='https://diacronia-api.treinador-jhonysmariani-941.workers.dev',origin=process.env.DIACRONIA_ORIGIN||'https://diacronia.netlify.app';
function call(path,body,token,company){let args=['-sS','-w','\n%{http_code}','-H','Origin: '+origin,'-H','Content-Type: application/json'];if(token)args.push('-H','Authorization: Bearer '+token);if(company)args.push('-H','X-Company: '+company);if(body!==undefined)args.push('-d',JSON.stringify(body));let s=execFileSync('curl',[...args,base+path],{maxBuffer:8e6}).toString(),i=s.lastIndexOf('\n');return {status:+s.slice(i+1),data:JSON.parse(s.slice(0,i))}}
function login(role,co='soft'){let r=call('/api/login',{email:role+'.'+co+'@demo.diacronia.local',password:'Diacronia@2026'});assert.equal(r.status,200,JSON.stringify(r.data));return r.data.token}
assert.equal(call('/health').status,200);
let admin=login('admin'),platform=login('platform'),subscriber=login('subscriber');
let s=call('/api/state',undefined,admin);assert.equal(s.status,200,JSON.stringify(s.data));assert.equal(s.data.company.id,'soft');assert.ok(s.data.analytics.series.length>=30);assert.ok(s.data.analytics.latest.mrr>0);
let cross=call('/api/state',undefined,admin,'fit');assert.equal(cross.status,403);
let alt=call('/api/state',undefined,platform,'fit');assert.equal(alt.status,200);assert.equal(alt.data.company.id,'fit');
let p=call('/api/state',undefined,subscriber);assert.equal(p.status,200);assert.ok(p.data.portal.length);assert.ok(!p.data.analytics);
assert.equal(call('/api/resource/subscribers',undefined,subscriber).status,403);
let c=call('/api/resource/contracts',undefined,subscriber);assert.ok(c.data.every(x=>x.subscriber_id==='soft-s0'));
let sim=call('/api/simulate',{churn:3,growth:5,price:0},admin);assert.equal(sim.status,200);assert.equal(sim.data.length,12);
assert.equal(call('/api/action',{type:'company',data:{name:'Proibida',sector:'Teste'}},admin).status,403);
for(let t of [admin,platform,subscriber])call('/api/logout',{},t);
console.log(JSON.stringify({ok:true,months:s.data.analytics.series.length,mrr:s.data.analytics.latest.mrr,portalContracts:p.data.portal.length,tenantIsolation:true,simulation:true}));
