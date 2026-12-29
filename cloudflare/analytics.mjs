const sum=(a,k)=>a.reduce((s,x)=>s+(Number(x[k])||0),0);
const avg=(a,k)=>a.length?sum(a,k)/a.length:0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function analyze(facts,events,settings={}){
 const months=[...new Set(facts.map(f=>f.month))].sort();
 const byMonth=new Map(months.map(m=>[m,[]]));for(const f of facts)byMonth.get(f.month).push(f);
 const series=months.map((m,i)=>{
  const rows=byMonth.get(m),active=rows.filter(f=>f.status==='active'),prev=i?byMonth.get(months[i-1]).filter(f=>f.status==='active'):[],pmap=new Map(prev.map(f=>[f.subscriber_id,f]));
  const current=new Map(active.map(f=>[f.subscriber_id,f]));let lost=0,churn=0,expansion=0,contraction=0,newMrr=0,reactivation=0;
  for(const p of prev){let c=current.get(p.subscriber_id);if(!c){churn++;lost+=p.mrr_cents}else if(c.mrr_cents>p.mrr_cents)expansion+=c.mrr_cents-p.mrr_cents;else contraction+=p.mrr_cents-c.mrr_cents}
  for(const c of active)if(!pmap.has(c.subscriber_id)){if(c.joined?.slice(0,7)===m||i===0)newMrr+=c.mrr_cents;else reactivation+=c.mrr_cents}
  const mrr=sum(active,'mrr_cents'),start=sum(prev,'mrr_cents');
  return {month:m,mrr,arr:mrr*12,active:active.length,newCount:active.filter(f=>f.joined?.slice(0,7)===m).length,churnCount:churn,base:prev.length,churnRate:prev.length?100*churn/prev.length:0,retention:prev.length?100*(prev.length-churn)/prev.length:0,lost,newMrr,expansion,contraction,reactivation,net:mrr-start,start,paid:sum(rows,'paid_cents'),due:sum(rows,'due_cents'),health:avg(active,'health'),nrr:start?100*(start-lost-contraction+expansion)/start:0,grr:start?100*(start-lost-contraction)/start:0};
 });
 const latest=byMonth.get(months.at(-1))||[], active=latest.filter(f=>f.status==='active');
 const breakdown=(field)=>{let map=new Map();for(const f of active){let key=f[field]||'Não informado',v=map.get(key)||{name:key,count:0,mrr:0,health:0};v.count++;v.mrr+=f.mrr_cents;v.health+=f.health;map.set(key,v)}return [...map.values()].map(v=>({...v,health:v.health/v.count})).sort((a,b)=>b.mrr-a.mrr)};
 const cohorts=[];
 for(const m of months){let members=[...new Set(facts.filter(f=>f.joined?.slice(0,7)===m).map(f=>f.subscriber_id))];if(!members.length)continue;let ids=new Set(members),cells=[];for(const obs of months.slice(months.indexOf(m))){let rs=byMonth.get(obs).filter(f=>ids.has(f.subscriber_id)&&f.status==='active');cells.push({month:obs,retention:100*rs.length/members.length,revenue:sum(rs,'mrr_cents')})}cohorts.push({month:m,count:members.length,cells})}
 const risk=active.map(f=>({...f,risk:clamp(Math.round((100-f.health)*.8+(f.usage<45?15:3)),1,99)})).sort((a,b)=>b.risk-a.risk);
 const vals=series.map(s=>s.mrr);let errors=[];for(let i=3;i<vals.length;i++){let predicted=avg(vals.slice(i-3,i).map(v=>({v})),'v');errors.push(Math.abs(predicted-vals[i]))}
 const mae=errors.length?errors.reduce((a,b)=>a+b,0)/errors.length:null;
 const recent=vals.slice(-6),slope=recent.length>1?(recent.at(-1)-recent[0])/(recent.length-1):0;
 const forecast=Array.from({length:12},(_,i)=>({step:i+1,value:Math.max(0,Math.round((vals.at(-1)||0)+slope*(i+1))),low:Math.max(0,Math.round((vals.at(-1)||0)+slope*(i+1)-(mae||0)*Math.sqrt(i+1))),high:Math.max(0,Math.round((vals.at(-1)||0)+slope*(i+1)+(mae||0)*Math.sqrt(i+1)))}));
 const latestSum=series.at(-1)||{};let arpu=active.length?latestSum.mrr/active.length:0;
 return {series,cohorts:cohorts.slice(-12),risk:risk.slice(0,70).map(({subscriber_id,name,plan_name,mrr_cents,health,usage,risk,owner,campaign})=>({subscriber_id,name,plan_name,mrr_cents,health,usage,risk,owner,campaign})),breakdowns:{plan:breakdown('plan_name'),campaign:breakdown('campaign'),segment:breakdown('segment'),region:breakdown('region')},forecast,mae,arpu,events:events.slice(0,100),latest:latestSum,riskRevenue:sum(risk.filter(r=>r.risk>=55),'mrr_cents'),model:{name:'Tendência linear de 6 meses',validation:'Média móvel de 3 meses, avaliação temporal',samples:errors.length}};
}
export function simulate(mrr,active,inputs){
 const p=clamp(Number(inputs.price)||0,-90,200)/100,c=clamp(Number(inputs.churn)||0,0,100)/100,g=clamp(Number(inputs.growth)||0,-100,200)/100,exp=clamp(Number(inputs.expansion)||0,0,100)/100,rec=clamp(Number(inputs.recovery)||0,0,100)/100,defaultRate=clamp(Number(inputs.defaultRate)||0,0,100)/100;
 let revenue=mrr,clients=active;return Array.from({length:12},(_,i)=>{let lost= Math.round(clients*c),newClients=Math.round(active*g),recovered=Math.round(lost*rec);clients=Math.max(0,clients-lost+newClients+recovered);revenue=Math.round(clients*(active?mrr/active:0)*(1+p)*(1+exp*(i+1))*(1-defaultRate));return {month:i+1,clients,mrr:revenue,lost,recovered}});
}
// Temporal holdout for rule score, logistic regression and a decision stump.
export function evaluateModels(facts){
 const groups=new Map();for(const f of facts){let a=groups.get(f.subscriber_id)||[];a.push(f);groups.set(f.subscriber_id,a)}
 let samples=[];for(let a of groups.values()){a.sort((x,y)=>x.month.localeCompare(y.month));for(let i=0;i<a.length-1;i++){let f=a[i],n=a[i+1];if(f.status==='active')samples.push({month:f.month,x:[1,(100-f.health)/100,(100-Math.min(100,f.usage))/100],y:n.status==='cancelled'?1:0})}}
 if(samples.length<30)return {available:false};let cutoff=[...new Set(samples.map(s=>s.month))].sort().at(-4);let train=samples.filter(s=>s.month<cutoff),test=samples.filter(s=>s.month>=cutoff);if(!train.length||!test.length)return {available:false};
 const sig=z=>1/(1+Math.exp(-Math.max(-25,Math.min(25,z))));let w=[0,0,0];for(let k=0;k<50;k++){let grad=[0,0,0];for(const s of train){let e=sig(w.reduce((v,x,j)=>v+x*s.x[j],0))-s.y;for(let j=0;j<3;j++)grad[j]+=e*s.x[j]}w=w.map((v,j)=>v-0.4*grad[j]/train.length)}
 let best={threshold:.5,loss:Infinity,left:0,right:0};for(let t=.1;t<1;t+=.1){let l=train.filter(s=>s.x[1]<t),r=train.filter(s=>s.x[1]>=t);let lp=avg(l,'y'),rp=avg(r,'y'),loss=sum(l.map(s=>({v:(s.y-lp)**2})),'v')+sum(r.map(s=>({v:(s.y-rp)**2})),'v');if(loss<best.loss)best={threshold:t,loss,left:lp,right:rp}}
 const base=avg(train,'y');
 const metrics=(name,fn)=>{let tp=0,tn=0,fp=0,fnn=0,brier=0,mean=0;for(const s of test){let p=fn(s),y=p>=.5?1:0;brier+=(p-s.y)**2;mean+=p;if(y&&s.y)tp++;else if(!y&&!s.y)tn++;else if(y)fp++;else fnn++}let precision=tp/(tp+fp)||0,recall=tp/(tp+fnn)||0;return {name,tp,tn,fp,fn:fnn,precision,recall,f1:2*precision*recall/(precision+recall)||0,brier:brier/test.length,mean:mean/test.length,observed:avg(test,'y')}};
 return {available:true,cutoff,train:train.length,test:test.length,models:[metrics('Referência constante',()=>base),metrics('Regras',s=>clamp(s.x[1]*.8+(s.x[2]>.55?.15:.03),0,1)),metrics('Regressão logística',s=>sig(w.reduce((v,x,j)=>v+x*s.x[j],0))),metrics('Árvore de decisão',s=>s.x[1]<best.threshold?best.left:best.right)]};
}
export function forecastEvaluation(series){
 let values=series.map(s=>s.mrr),out=[];
 for(let h of [1,2,3,6,12]){
  let linear=[],baseline=[];
  for(let end=6;end+h<=values.length;end++){
   let window=values.slice(end-6,end),slope=(window.at(-1)-window[0])/5,pred=Math.max(0,window.at(-1)+slope*h),actual=values[end+h-1];
   linear.push(Math.abs(pred-actual));baseline.push(Math.abs(window.at(-1)-actual));
  }
  const mean=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
  out.push({horizon:h,samples:linear.length,linearMae:mean(linear),baselineMae:mean(baseline)});
 }return out;
}
export function cohortAnalysis(facts,quarterly=false){
 const groupKey=m=>quarterly?m.slice(0,4)+'-T'+(Math.floor((Number(m.slice(5,7))-1)/3)+1):m;
 const groups=new Map(),byId=new Map();
 for(let f of facts){let arr=byId.get(f.subscriber_id)||[];arr.push(f);byId.set(f.subscriber_id,arr)}
 for(let [sid,arr] of byId){arr.sort((a,b)=>a.month.localeCompare(b.month));let first=arr[0],k=groupKey(first.joined.slice(0,7)),g=groups.get(k)||[];g.push([sid,arr]);groups.set(k,g)}
 const monthIndex=m=>Number(m.slice(0,4))*12+Number(m.slice(5,7))-1;
 const latest=Math.max(-1,...facts.map(f=>monthIndex(f.month)));
 return [...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([key,members])=>{
  let baseIndex=quarterly?Math.floor(monthIndex(members[0][1][0].joined.slice(0,7))/3)*3:monthIndex(members[0][1][0].joined.slice(0,7));
  let initial=members.reduce((s,[,a])=>s+(a[0].mrr_cents||0),0),cells=[];
  for(let step=0;step<12;step++){let target=baseIndex+(quarterly?step*3+2:step);if(target>latest)break;
   let active=0,revenue=0;for(let [,a] of members){let f=a.find(x=>monthIndex(x.month)===target);if(f?.status==='active'){active++;revenue+=f.mrr_cents}}
   cells.push({retention:100*active/members.length,revenue,revenueRetention:initial?100*revenue/initial:0});
  }return {month:key,count:members.length,cells};
 }).slice(-12);
}
export function financialMetrics(latest,settings={}){
 let l=latest||{},arpu=l.active?l.mrr/l.active:0,churn=(l.churnRate||0)/100,cost=Number(settings.acquisitionSpend||0)*100;
 let cac=l.newCount&&cost?cost/l.newCount:null,ltv=churn?arpu/churn:null;
 return {arpu,arpa:arpu,cac,ltv,ltvCac:cac&&ltv?ltv/cac:null,payback:cac&&arpu?cac/arpu:null,nrr:l.nrr,grr:l.grr,revenueChurn:l.start?100*l.lost/l.start:0,netNew:l.net};
}
