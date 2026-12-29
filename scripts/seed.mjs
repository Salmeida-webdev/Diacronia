import {pbkdf2Sync,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
const out=new URL('../seed/',import.meta.url);mkdirSync(out,{recursive:true});
let statements=[];
const quote=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const insert=(table,cols,rows)=>{for(let i=0;i<rows.length;i+=60)statements.push('INSERT OR IGNORE INTO '+table+' ('+cols.join(',')+') VALUES '+rows.slice(i,i+60).map(r=>'('+r.map(quote).join(',')+')').join(',')+';')};
let seed=13579;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const companies=[['soft','Nexo Software','Software'],['fit','Vértice Academias','Fitness'],['edu','Atlas Cursos','Educação']];
insert('companies',['id','name','sector','settings'],companies.map(x=>[...x,JSON.stringify({currency:'BRL',goal:120000,weights:[25,20,20,15,10,10]})]));
insert('demo_tenants',['company_id'],companies.map(([id])=>[id]));
const roles=['platform','admin','executive','finance','analyst','engineer','success','relationship','subscriber'];
let users=[];let plans=[];let subscribers=[];let contracts=[];let facts=[];let events=[];let invoices=[];let records=[];
const first=['Ana','Bruno','Carla','Daniel','Elisa','Felipe','Gabriela','Hugo','Isabela','João','Lívia','Marcos','Nina','Otávio','Paula','Rafael','Sofia','Tiago','Vera','Vitor'];
const last=['Almeida','Costa','Moura','Ribeiro','Silva','Pereira','Lima','Souza','Oliveira','Santos','Barros','Freitas'];
const names=['Essencial','Profissional','Equipe','Avançado','Corporativo'];const periods=[1,3,6,12,1];
const hash=(salt)=>salt+':'+pbkdf2Sync('Diacronia@2026',salt,100000,32,'sha256').toString('hex');
const month=m=>{let d=new Date(Date.UTC(2024,0+m,1));return d.toISOString().slice(0,7)};
for(const [ci,[co]] of companies.entries()){
 for(const role of roles){let salt=createHash('sha256').update(co+role).digest('hex').slice(0,32);users.push([co+'-'+role,co,role,role+'.'+co+'@demo.diacronia.local',hash(salt),role==='subscriber'?co+'-s0':null])}
 for(let p=0;p<5;p++)plans.push([co+'-p'+p,co,names[p],periods[p],(79+p*60+ci*15)*100*periods[p],1,1,null]);
 for(let n=0;n<70;n++){
  const sid=co+'-s'+n,cid=co+'-c'+n,p=n%5,period=periods[p],price=(79+p*60+ci*15)*100*period;
  const joined=n<8?0:Math.floor(rnd()*33), churn=joined+3+Math.floor(rnd()*19), willChurn=rnd()<.35, react=willChurn&&rnd()<.23, re=churn+2;
  const channel=['Orgânico','Indicação','Pesquisa paga','Parcerias'][n%4],campaign=['Conteúdo','Parceiros','Busca','Comunidade'][n%4],segment=['Pequena','Média','Grande'][n%3],region=['Nordeste','Sudeste','Sul'][n%3];
  const name=first[n%first.length]+' '+last[(n+ci*3)%last.length];let health=75,prev=0,st='active';
  for(let m=joined;m<36;m++){
   st=willChurn&&m>=churn&&(!react||m<re)?'cancelled':'active';
   health=Math.max(8,Math.min(99,Math.round(48+((n*17+ci*13)%47)+(rnd()-.5)*26-(willChurn&&Math.abs(churn-m)<3?25:0))));
   let mrr=st==='active'?Math.round(price/period):0, due=st==='active'?mrr:0,paid=due&&health<32?0:due;
   facts.push([co,sid,month(m),co+'-p'+p,mrr,st,health,Math.round(health*(.7+rnd()*.6)),paid,due]);
   if(mrr!==prev){let kind=prev===0?(m===joined?'new':'reactivation'):'churn';events.push([co+'-e'+n+'-'+m,co,cid,kind,mrr-prev,month(m)+'-01T12:00:00Z','{}']);prev=mrr}
  }
  subscribers.push([sid,co,name,'assinante'+n+'@'+co+'.example',month(joined)+'-01',channel,campaign,segment,region,['Equipe Norte','Equipe Sul','Equipe Centro'][n%3],JSON.stringify({frequency:health,features:Math.min(100,health+4),payments:health<35?35:95,satisfaction:health,support:Math.min(100,health+8),engagement:health})]);
  contracts.push([cid,co,sid,co+'-p'+p,price,period,st,month(joined)+'-01','2027-01-15']);
  for(let j=0;j<3;j++){let due='2026-'+String(10+j).padStart(2,'0')+'-15',s=health<35?'overdue':'paid';invoices.push([co+'-i'+n+'-'+j,co,cid,price, s==='paid'?price:0,s,due])}
  if(n<16)records.push([co+'-task'+n,co,'task','Acompanhar '+name,n%3?'Pendente':'Concluída',JSON.stringify({subscriber_id:sid,owner:'Equipe Norte',due:'2027-01-12'}),'2026-12-01']);
 }
 for(let k=0;k<4;k++)records.push([co+'-scenario'+k,co,'scenario',['Conservador','Otimista','Pessimista','Personalizado'][k],'Salvo',JSON.stringify({churn:3+k, growth:4+k,price:0}), '2026-12-01']);
 records.push([co+'-batch0',co,'batch','Histórico sintético','Concluído',JSON.stringify({count:70,source:'Gerador local',checksum:'seed-v1'}),'2026-12-01']);
}
for(const [t,c,r] of [
 ['users',['id','company_id','role','email','password_hash','subscriber_id'],users],
 ['plans',['id','company_id','name','months','price_cents','version','active','previous_id'],plans],
 ['subscribers',['id','company_id','name','email','joined','channel','campaign','segment','region','owner','factors'],subscribers],
 ['contracts',['id','company_id','subscriber_id','plan_id','price_cents','months','status','started','renewal'],contracts],
 ['facts',['company_id','subscriber_id','month','plan_id','mrr_cents','status','health','usage','paid_cents','due_cents'],facts],
 ['events',['id','company_id','contract_id','kind','delta_cents','at','details'],events],
 ['invoices',['id','company_id','contract_id','amount_cents','paid_cents','status','due'],invoices],
 ['records',['id','company_id','kind','title','status','data','created'],records]
])insert(t,c,r);
for(let i=0;i<statements.length;i+=15)writeFileSync(new URL(String(Math.floor(i/15)).padStart(3,'0')+'.sql',out),statements.slice(i,i+15).join('\n'));
console.log(JSON.stringify({files:Math.ceil(statements.length/15),facts:facts.length,subscribers:subscribers.length,invoices:invoices.length,events:events.length}));
