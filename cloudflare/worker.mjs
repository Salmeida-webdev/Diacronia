import {qualityRun} from './jobs.mjs';
import {analyze,simulate,evaluateModels,forecastEvaluation,cohortAnalysis,financialMetrics} from './analytics.mjs';
const ORIGINS=new Set(['https://diacronia.netlify.app','https://diacronia.boundlessanchovy32.chatgpt.site','http://localhost:4173','http://127.0.0.1:4173','http://localhost:8080']);
const roles=['platform','admin','executive','finance','analyst','engineer','success','relationship','subscriber'];
const allow={
 plans:['platform','admin','finance','success','relationship','subscriber','executive','analyst'],
 subscribers:['platform','admin','executive','success','relationship','analyst'],
 contracts:['platform','admin','finance','success','relationship','executive','subscriber','analyst'],
 invoices:['platform','admin','finance','subscriber'],
 records:['platform','admin','executive','finance','analyst','engineer','success','relationship','subscriber'],
 users:['platform','admin'], audit:['platform','admin','engineer'], events:['platform','admin','finance','executive','analyst']
};
const write={plan:['platform','admin'],subscriber:['platform','admin','success','relationship'],contract:['platform','admin','finance','subscriber'],payment:['platform','admin','finance'],record:['platform','admin','finance','analyst','engineer','success','relationship','subscriber'],user:['platform','admin'],company:['platform'],settings:['platform','admin'],pipeline:['platform','admin','engineer'],embed:['platform','admin','analyst']};
const now=()=>new Date().toISOString(), id=()=>crypto.randomUUID();
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const all=async(db,sql,...args)=>(await q(db,sql,...args).all()).results||[];
const one=async(db,sql,...args)=>await q(db,sql,...args).first();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
async function passwordHash(pass,salt){let key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},key,256))}
const safe=(a,b)=>{if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
const parse=(s,f={})=>{try{return JSON.parse(s)}catch{return f}};
const clean=(x,max=160)=>String(x??'').trim().slice(0,max);
const num=(x,min,max)=>{let n=Number(x);if(!Number.isFinite(n)||n<min||n>max)throw Error('Valor numérico inválido.');return n};
const error=(message,status=400)=>Object.assign(Error(message),{status});
const requireRole=(role,list)=>{if(!list?.includes(role))throw error('Permissão insuficiente.',403)};
const audit=(db,u,action,subject)=>q(db,'INSERT INTO audit VALUES (?,?,?,?,?,?)',id(),u.company_id,u.id,action,subject,now());
function response(data,status,origin){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type, X-Company','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}:{})}})}
async function authenticate(req,db){
 let token=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');if(!token)throw error('Sessão necessária.',401);
 let u=await one(db,'SELECT u.id,u.company_id,u.role,u.email,u.subscriber_id, EXISTS(SELECT 1 FROM demo_tenants d WHERE d.company_id=u.company_id) AS demo_scope FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?',await hash(token),Date.now());
 if(!u)throw error('Sessão expirada.',401);
 let co=req.headers.get('X-Company');if(co&&co!==u.company_id){if(u.role!=='platform'||!await one(db,'SELECT id FROM companies WHERE id=? AND (?=0 OR EXISTS(SELECT 1 FROM demo_tenants d WHERE d.company_id=companies.id))',co,u.demo_scope))throw error('Empresa não autorizada.',403);u.company_id=co}
 return u;
}
async function login(req,db,b){
 let email=clean(b.email,180).toLowerCase(),pass=String(b.password||'');if(pass.length>200)throw error('Credenciais inválidas.',401);
 let key=await hash((req.headers.get('CF-Connecting-IP')||'local')+':'+email),a=await one(db,'SELECT * FROM attempts WHERE key=?',key);
 if(a&&a.until>Date.now()&&a.count>=12)throw error('Aguarde alguns minutos antes de tentar novamente.',429);
 let u=await one(db,'SELECT * FROM users WHERE email=?',email),parts=(u?.password_hash||'').split(':');
 if(!u||parts.length!==2||!safe(await passwordHash(pass,parts[0]),parts[1])){
  await q(db,'INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN until<? THEN 1 ELSE count+1 END, until=excluded.until',key,Date.now()+600000,Date.now()).run();throw error('Credenciais inválidas.',401)
 }
 let token=id()+id();await db.batch([q(db,'DELETE FROM attempts WHERE key=?',key),q(db,'INSERT INTO sessions VALUES (?,?,?)',await hash(token),u.id,Date.now()+8*3600000)]);
 return {token,user:{id:u.id,company_id:u.company_id,role:u.role,email:u.email,subscriber_id:u.subscriber_id}};
}
async function factsFor(db,co){return all(db,'SELECT f.*,s.name,s.joined,s.campaign,s.segment,s.region,s.owner,s.factors,p.name AS plan_name FROM facts f JOIN subscribers s ON s.id=f.subscriber_id AND s.company_id=f.company_id JOIN plans p ON p.id=f.plan_id WHERE f.company_id=? ORDER BY f.month',co)}
async function state(db,u,filters={}){
 let co=await one(db,'SELECT * FROM companies WHERE id=?',u.company_id);
 let companies=u.role==='platform'?await all(db,'SELECT id,name,sector FROM companies WHERE ?=0 OR EXISTS(SELECT 1 FROM demo_tenants d WHERE d.company_id=companies.id)',u.demo_scope):[{id:co.id,name:co.name,sector:co.sector}];
 let out={user:u,company:{...co,settings:parse(co.settings)},companies};
 if(u.role==='subscriber'){
  out.portal=await all(db,'SELECT c.*,p.name AS plan_name FROM contracts c JOIN plans p ON p.id=c.plan_id WHERE c.company_id=? AND c.subscriber_id=?',u.company_id,u.subscriber_id);return out
 }
 let facts=await factsFor(db,u.company_id);out.dimensions={plans:[...new Map(facts.map(f=>[f.plan_id,f.plan_name])).entries()],campaigns:[...new Set(facts.map(f=>f.campaign))].sort(),segments:[...new Set(facts.map(f=>f.segment))].sort()};let weights=parse(co.settings).weights||[25,20,20,15,10,10];for(let f of facts){let z=parse(f.factors),v=[z.frequency,z.features,z.payments,z.satisfaction,z.support,z.engagement],w=weights.reduce((a,b,i)=>a+(v[i]==null?0:b),0);if(w&&f.month===facts.at(-1)?.month)f.health=Math.round(v.reduce((a,b,i)=>a+(b==null?0:b*weights[i]),0)/w)}if(filters.plan)facts=facts.filter(f=>f.plan_id===filters.plan);if(filters.segment)facts=facts.filter(f=>f.segment===filters.segment);if(filters.campaign)facts=facts.filter(f=>f.campaign===filters.campaign);let events=await all(db,'SELECT * FROM events WHERE company_id=? ORDER BY at DESC LIMIT 100',u.company_id);
 out.analytics=analyze(facts,events,parse(co.settings));out.analytics.forecastEvaluation=forecastEvaluation(out.analytics.series);out.analytics.cohorts=cohortAnalysis(facts,filters.cohort==='quarter');out.analytics.financial=financialMetrics(out.analytics.latest,parse(co.settings));
 if(!['platform','admin','success','relationship','analyst'].includes(u.role))out.analytics.risk=[];
 if(u.role==='analyst'||u.role==='engineer'||u.role==='admin'||u.role==='platform')out.evaluation=evaluateModels(facts);
 return out;
}
async function resource(db,u,kind){
 requireRole(u.role,allow[kind]);let co=u.company_id,rows=[];
 if(kind==='plans')rows=await all(db,'SELECT * FROM plans WHERE company_id=? ORDER BY name,version DESC',co);
 if(kind==='subscribers')rows=await all(db,'SELECT * FROM subscribers WHERE company_id=? ORDER BY name LIMIT 500',co);
 if(kind==='contracts')rows=await all(db,'SELECT c.*,s.name,p.name AS plan_name FROM contracts c JOIN subscribers s ON s.id=c.subscriber_id JOIN plans p ON p.id=c.plan_id WHERE c.company_id=? AND (? IS NULL OR c.subscriber_id=?) ORDER BY s.name LIMIT 500',co,u.role==='subscriber'?u.subscriber_id:null,u.subscriber_id);
 if(kind==='invoices')rows=await all(db,'SELECT i.*,s.name FROM invoices i JOIN contracts c ON c.id=i.contract_id JOIN subscribers s ON s.id=c.subscriber_id WHERE i.company_id=? AND (? IS NULL OR c.subscriber_id=?) ORDER BY due DESC LIMIT 500',co,u.role==='subscriber'?u.subscriber_id:null,u.subscriber_id);
 if(kind==='records'){rows=await all(db,'SELECT * FROM records WHERE company_id=? ORDER BY created DESC LIMIT 500',co);rows=rows.filter(r=>u.role!=='subscriber'||(['support','satisfaction'].includes(r.kind)&&parse(r.data).subscriber_id===u.subscriber_id)).map(r=>r.kind==='embed'?{...r,data:'{}'}:r);rows=rows.map(r=>({...r,data:parse(r.data)}))}
 if(kind==='users')rows=await all(db,'SELECT id,company_id,role,email,subscriber_id FROM users WHERE company_id=?',co);
 if(kind==='audit'||kind==='events')rows=await all(db,'SELECT * FROM '+kind+' WHERE company_id=? ORDER BY '+(kind==='audit'?'at':'at')+' DESC LIMIT 200',co);
 return rows;
}
async function action(db,u,b){
 let type=clean(b.type),d=b.data||{},co=u.company_id;requireRole(u.role,write[type]);
 const get=async(table,key)=>{let x=await one(db,'SELECT * FROM '+table+' WHERE id=? AND company_id=?',clean(key),co);if(!x)throw error('Registro não encontrado.',404);return x};
 let batch=[],subject=type,result={};
 if(type==='plan'){
  let name=clean(d.name),months=num(d.months,1,12),price=Math.round(num(d.price,0,10000000)*100);if(!name||![1,3,6,12].includes(months))throw error('Plano inválido.');
  let old=d.id?await get('plans',d.id):null,n=id();if(old)batch.push(q(db,'UPDATE plans SET active=0 WHERE id=? AND company_id=?',old.id,co));
  batch.push(q(db,'INSERT INTO plans VALUES (?,?,?,?,?,?,1,?)',n,co,name,months,price,(old?.version||0)+1,old?.id||null));result.id=n
 }
 if(type==='subscriber'){
  let n=id(),name=clean(d.name),email=clean(d.email,180);if(!name||!email.includes('@'))throw error('Nome e e-mail obrigatórios.');
  batch.push(q(db,'INSERT INTO subscribers VALUES (?,?,?,?,?,?,?,?,?,?,?)',n,co,name,email,now().slice(0,10),clean(d.channel)||'Orgânico',clean(d.campaign)||'Direto',clean(d.segment)||'Média',clean(d.region)||'Não informado',clean(d.owner)||'Equipe Norte',JSON.stringify({frequency:75,features:70,payments:100,satisfaction:75,support:80,engagement:75})));result.id=n
 }
 if(type==='contract'){
  if(d.id){
   let c=await get('contracts',d.id);if(u.role==='subscriber'&&c.subscriber_id!==u.subscriber_id)throw error('Acesso negado.',403);
   let op=clean(d.operation),status={activate:'active',renew:'active',pause:'paused',suspend:'suspended',cancel:'cancelled',schedule:'scheduled',reactivate:'active',upgrade:c.status,downgrade:c.status}[op];
   if(!status)throw error('Operação inválida.');
   let p=(op==='upgrade'||op==='downgrade')?await get('plans',d.plan_id):null;
   if(p&&!p.active)throw error('Plano inativo.');if(p&&((op==='upgrade'&&p.price_cents/p.months<=c.price_cents/c.months)||(op==='downgrade'&&p.price_cents/p.months>=c.price_cents/c.months)))throw error('Escolha um plano compatível com a alteração.');
   let price=p?.price_cents??c.price_cents,months=p?.months??c.months,plan=p?.id??c.plan_id;
   let old=c.status==='active'||c.status==='scheduled'?Math.round(c.price_cents/c.months):0,newMrr=status==='active'||status==='scheduled'?Math.round(price/months):0;
   let kind=op==='cancel'?'churn':op==='reactivate'?'reactivation':op==='upgrade'?'expansion':op==='downgrade'?'contraction':op;
   let renewal=op==='renew'?new Date(Date.now()+months*30.44*86400000).toISOString().slice(0,10):c.renewal;
   batch.push(q(db,'UPDATE contracts SET status=?,price_cents=?,months=?,plan_id=?,renewal=? WHERE id=? AND company_id=?',status,price,months,plan,renewal,c.id,co));
   batch.push(q(db,'INSERT INTO events VALUES (?,?,?,?,?,?,?)',id(),co,c.id,kind,newMrr-old,now(),JSON.stringify({reason:clean(d.reason),previous_price_cents:c.price_cents,prorated_cents:p?Math.round((newMrr-old)*Math.max(0,(Date.parse(c.renewal)-Date.now())/86400000)/30.44):0})));
   batch.push(q(db,'UPDATE facts SET status=?,mrr_cents=?,plan_id=? WHERE company_id=? AND subscriber_id=? AND month=(SELECT MAX(month) FROM facts WHERE company_id=?)',status==='scheduled'?'active':status,newMrr,plan,co,c.subscriber_id,co));
   if(op==='renew')batch.push(q(db,'INSERT INTO invoices VALUES (?,?,?,?,?,?,?)',id(),co,c.id,price,0,'open',now().slice(0,10)));
   subject=c.id
  }else{
   if(u.role==='subscriber')throw error('Acesso negado.',403);
   let s=await get('subscribers',d.subscriber_id),p=await get('plans',d.plan_id);if(!p.active)throw error('Plano inativo.');
   if(await one(db,'SELECT id FROM contracts WHERE company_id=? AND subscriber_id=?',co,s.id))throw error('Assinante já possui um contrato.');let n=id(),date=now().slice(0,10),renew=new Date(Date.now()+p.months*30.44*86400000).toISOString().slice(0,10);
   batch.push(q(db,'INSERT INTO contracts VALUES (?,?,?,?,?,?,?,?,?)',n,co,s.id,p.id,p.price_cents,p.months,'active',date,renew));
   batch.push(q(db,'INSERT INTO events VALUES (?,?,?,?,?,?,?)',id(),co,n,'new',Math.round(p.price_cents/p.months),now(),'{}'));
   batch.push(q(db,'INSERT INTO invoices VALUES (?,?,?,?,?,?,?)',id(),co,n,p.price_cents,0,'open',date));
   batch.push(q(db,'INSERT OR REPLACE INTO facts VALUES (?,?,?,?,?,?,?,?,?,?)',co,s.id,date.slice(0,7),p.id,Math.round(p.price_cents/p.months),'active',75,70,0,Math.round(p.price_cents/p.months)));result.id=n
  }
 }
 if(type==='payment'){
  let inv=await get('invoices',d.id),op=clean(d.operation);
  let status={approve:'paid',decline:'declined',review:'review',expired:'expired',refund:'refunded',partial:'partial'}[op];if(!status)throw error('Operação inválida.');
  let paid=status==='paid'?inv.amount_cents:status==='partial'?Math.round(inv.amount_cents/2):0;
  batch.push(q(db,'UPDATE invoices SET status=?,paid_cents=? WHERE id=? AND company_id=?',status,paid,inv.id,co));
  batch.push(q(db,'INSERT INTO events VALUES (?,?,?,?,?,?,?)',id(),co,inv.contract_id,'payment_'+status,0,now(),JSON.stringify({invoice_id:inv.id,paid_cents:paid})));if(inv.due.slice(0,7)===now().slice(0,7)){let c=await one(db,'SELECT subscriber_id FROM contracts WHERE id=? AND company_id=?',inv.contract_id,co);if(c)batch.push(q(db,'UPDATE facts SET paid_cents=CASE WHEN due_cents>0 THEN ROUND(due_cents*? / CAST(? AS REAL)) ELSE 0 END WHERE company_id=? AND subscriber_id=? AND month=?',paid,Math.max(1,inv.amount_cents),co,c.subscriber_id,now().slice(0,7)))}subject=inv.id
 }
 if(type==='record'){
  let kind=clean(d.kind),allowed=['task','scenario','contact','support','satisfaction','playbook','retention','metric','forecast'];if(!allowed.includes(kind))throw error('Tipo inválido.');
  if(u.role==='subscriber'&&!['support','satisfaction'].includes(kind))throw error('Acesso negado.',403);
  let data={...(d.data||{})};if(u.role==='subscriber')data={...data,subscriber_id:u.subscriber_id};
  if(data.subscriber_id)await get('subscribers',data.subscriber_id);
  let title=clean(d.title);if(!title)throw error('Título obrigatório.');
  if(d.id){let old=await get('records',d.id);if(old.kind!==kind)throw error('Tipo incompatível.');if(u.role==='subscriber'&&parse(old.data).subscriber_id!==u.subscriber_id)throw error('Acesso negado.',403);batch.push(q(db,'UPDATE records SET title=?,status=?,data=? WHERE id=? AND company_id=?',title,clean(d.status)||'Pendente',JSON.stringify(data),old.id,co))}
  else batch.push(q(db,'INSERT INTO records VALUES (?,?,?,?,?,?,?)',id(),co,kind,title,clean(d.status)||'Pendente',JSON.stringify(data),now()));
 }
 if(type==='settings'){
  let old=await one(db,'SELECT settings FROM companies WHERE id=?',co),s=parse(old.settings);
  if(d.currency&&['BRL','USD','EUR'].includes(d.currency))s.currency=d.currency;
  if(d.dunningDays){let days=String(d.dunningDays).split(',').map(Number);if(days.some(x=>!Number.isInteger(x)||x<1||x>365))throw error('Régua inválida.');s.dunningDays=[...new Set(days)].sort((a,b)=>a-b)}if(d.goal!==undefined)s.goal=num(d.goal,0,1000000000);if(d.acquisitionSpend!==undefined)s.acquisitionSpend=num(d.acquisitionSpend,0,1000000000);
  if(d.weights){if(!Array.isArray(d.weights)||d.weights.length!==6||d.weights.some(x=>!Number.isFinite(+x)||+x<0)||d.weights.reduce((a,b)=>a+Number(b),0)<=0)throw error('Pesos inválidos.');s.weights=d.weights.map(Number)}
  batch.push(q(db,'UPDATE companies SET settings=? WHERE id=?',JSON.stringify(s),co))
 }
 if(type==='company'){
  let n=id(),name=clean(d.name),sector=clean(d.sector);if(!name||!sector)throw error('Nome e setor obrigatórios.');
  batch.push(q(db,'INSERT INTO companies VALUES (?,?,?,?)',n,name,sector,'{}'));result.id=n
  if(u.demo_scope)batch.push(q(db,'INSERT INTO demo_tenants VALUES (?)',n));
 }
 if(type==='user'){
  let email=clean(d.email,180).toLowerCase(),role=clean(d.role),pass=String(d.password||'');
  if(!email.includes('@')||!roles.includes(role)||role==='platform'||pass.length<10||pass.length>100)throw error('Dados de usuário inválidos.');
  if(role==='subscriber')await get('subscribers',d.subscriber_id);
  let salt=id(),ph=salt+':'+await passwordHash(pass,salt);
  batch.push(q(db,'INSERT INTO users VALUES (?,?,?,?,?,?)',id(),co,role,email,ph,role==='subscriber'?d.subscriber_id:null))
 }
 if(type==='embed'){
  if(d.revoke){let old=await get('records',d.revoke);if(old.kind!=='embed')throw error('Token inválido.');batch.push(q(db,'UPDATE records SET status=? WHERE id=? AND company_id=?','Revogado',old.id,co))}
  else{let token=id()+id(),n=id();batch.push(q(db,'INSERT INTO records VALUES (?,?,?,?,?,?,?)',n,co,'embed',clean(d.title)||'BI incorporado','Ativo',JSON.stringify({hash:await hash(token),expires:Date.now()+3600000}),now()));result={token,id:n}}
 }
 if(type==='pipeline'){
  let rows=d.rows;if(!Array.isArray(rows)||!rows.length||rows.length>75)throw error('Envie de 1 a 75 registros.');
  let key=clean(d.key),dataset=clean(d.dataset)||'subscribers';if(!key||!['subscribers','facts','invoices'].includes(dataset))throw error('Lote inválido.');
  let checksum=await hash(JSON.stringify({dataset,rows})),rid='batch-'+co+'-'+await hash(key);
  let existing=await one(db,'SELECT * FROM records WHERE id=? AND company_id=?',rid,co);
  if(existing&&parse(existing.data).checksum===checksum)return {ok:true,duplicate:true};
  let validSubs=new Set((await all(db,'SELECT id FROM subscribers WHERE company_id=?',co)).map(x=>x.id));
  let validPlans=new Set((await all(db,'SELECT id FROM plans WHERE company_id=?',co)).map(x=>x.id));
  let validContracts=new Set((await all(db,'SELECT id FROM contracts WHERE company_id=?',co)).map(x=>x.id));
  for(const r of rows){
   if(dataset==='subscribers'){
    if(!r.name||!String(r.email||'').includes('@'))throw error('Nome e e-mail são obrigatórios.');
    let sid='import-'+await hash(co+':'+String(r.email).toLowerCase());
    batch.push(q(db,'INSERT INTO subscribers VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,channel=excluded.channel,campaign=excluded.campaign,segment=excluded.segment,region=excluded.region',sid,co,clean(r.name),clean(r.email,180),now().slice(0,10),clean(r.channel)||'Importação',clean(r.campaign)||'Direto',clean(r.segment)||'Média',clean(r.region)||'Não informado','Equipe Norte','{}'));
   }else if(dataset==='facts'){
    if(!validSubs.has(r.subscriber_id)||!validPlans.has(r.plan_id)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.month||'')||!['active','cancelled','paused','suspended'].includes(r.status))throw error('Fato inválido ou referência fora da empresa.');
    let mrr=num(r.mrr_cents,0,10000000000),health=num(r.health,0,100),usage=num(r.usage,0,100),paid=num(r.paid_cents||0,0,10000000000),due=num(r.due_cents||0,0,10000000000);
    if(paid>due)throw error('Pagamento maior que o valor devido.');
    batch.push(q(db,'INSERT INTO facts VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(company_id,subscriber_id,month) DO UPDATE SET plan_id=excluded.plan_id,mrr_cents=excluded.mrr_cents,status=excluded.status,health=excluded.health,usage=excluded.usage,paid_cents=excluded.paid_cents,due_cents=excluded.due_cents',co,r.subscriber_id,r.month,r.plan_id,mrr,r.status,health,usage,paid,due));
   }else{
    if(!validContracts.has(r.contract_id)||!/^\d{4}-\d{2}-\d{2}$/.test(r.due||'')||!['open','paid','overdue','declined','partial','refunded'].includes(r.status))throw error('Fatura inválida ou fora da empresa.');
    let amount=num(r.amount_cents,0,10000000000),paid=num(r.paid_cents||0,0,amount),iid='import-invoice-'+await hash(co+':'+clean(r.external_id||r.contract_id+'-'+r.due));
    batch.push(q(db,'INSERT INTO invoices VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET amount_cents=excluded.amount_cents,paid_cents=excluded.paid_cents,status=excluded.status,due=excluded.due',iid,co,r.contract_id,amount,paid,r.status,r.due));
   }
  }
  batch.push(q(db,'INSERT OR REPLACE INTO records VALUES (?,?,?,?,?,?,?)',rid,co,'batch',key,'Concluído',JSON.stringify({checksum,count:rows.length,source:dataset}),now()));result={count:rows.length}
 }
 if(!batch.length)throw error('Operação desconhecida.');
 batch.push(audit(db,u,type,subject));await db.batch(batch);return {ok:true,...result};
}
export default {async fetch(req,env){
 let origin=req.headers.get('Origin'),allowed=origin&&ORIGINS.has(origin)?origin:null;
 if(origin&&!allowed)return response({error:'Origem não autorizada.'},403,null);
 if(req.method==='OPTIONS')return response({},200,allowed);
 try{
  let url=new URL(req.url),db=env.DB;
  if(url.pathname==='/health')return response({ok:true,service:'Diacronia'},200,allowed);
  let body={};if(req.method==='POST'){let raw=await req.text();if(raw.length>100000)throw error('Requisição muito grande.',413);try{body=JSON.parse(raw)}catch{throw error('JSON inválido.')}}
  if(url.pathname==='/api/login'&&req.method==='POST')return response(await login(req,db,body),200,allowed);
  if(url.pathname==='/api/embed'&&req.method==='GET'){
   let token=(req.headers.get('Authorization')||'').replace(/^Bearer /,''),h=await hash(token);
   let rec=await one(db,"SELECT * FROM records WHERE kind='embed' AND status='Ativo' AND json_extract(data,'$.hash')=? AND json_extract(data,'$.expires')>?",h,Date.now());
   if(!rec)throw error('Token inválido ou expirado.',401);
   let a=analyze(await factsFor(db,rec.company_id),[]);return response({series:a.series,latest:a.latest,breakdowns:a.breakdowns},200,allowed)
  }
  let u=await authenticate(req,db);
  if(url.pathname==='/api/logout'&&req.method==='POST'){await q(db,'DELETE FROM sessions WHERE token_hash=?',await hash((req.headers.get('Authorization')||'').replace(/^Bearer /,''))).run();return response({ok:true},200,allowed)}
  if(url.pathname==='/api/movement'&&req.method==='GET'){
   requireRole(u.role,['platform','admin','executive','finance','analyst','success','relationship']);
   let kind=url.searchParams.get('kind'),month=url.searchParams.get('month');
   if(!['new','churn','expansion','contraction','reactivation'].includes(kind)||!/^\d{4}-\d{2}$/.test(month||''))throw error('Filtro inválido.');
   let rows=await all(db,'SELECT e.*,s.name FROM events e JOIN contracts c ON c.id=e.contract_id AND c.company_id=e.company_id JOIN subscribers s ON s.id=c.subscriber_id WHERE e.company_id=? AND e.kind=? AND substr(e.at,1,7)=? ORDER BY e.at DESC LIMIT 200',u.company_id,kind,month);
   return response(rows,200,allowed)
  }
  if(url.pathname==='/api/state'&&req.method==='GET')return response(await state(db,u,Object.fromEntries(url.searchParams)),200,allowed);
  if(url.pathname.startsWith('/api/resource/')&&req.method==='GET')return response(await resource(db,u,url.pathname.split('/').at(-1)),200,allowed);
  if(url.pathname==='/api/quality'&&req.method==='POST'){requireRole(u.role,['platform','admin','engineer']);return response(await qualityRun(db,u.company_id),200,allowed)}
  if(url.pathname==='/api/action'&&req.method==='POST')return response(await action(db,u,body),200,allowed);
  if(url.pathname==='/api/simulate'&&req.method==='POST'){requireRole(u.role,['platform','admin','executive','finance','analyst']);let a=analyze(await factsFor(db,u.company_id),[]);return response(simulate(a.latest.mrr||0,a.latest.active||0,body),200,allowed)}
  throw error('Rota não encontrada.',404)
 }catch(e){return response({error:e.status?e.message:'Falha ao processar a solicitação.'},e.status||500,allowed)}
}};
