const q=(db,s,...v)=>db.prepare(s).bind(...v);
const all=async(db,s,...v)=>(await q(db,s,...v).all()).results||[];
const one=async(db,s,...v)=>q(db,s,...v).first();
const now=()=>new Date().toISOString();
async function batches(db,items){for(let i=0;i<items.length;i+=75)await db.batch(items.slice(i,i+75))}
export async function qualityRun(db,co){
 const date=now().slice(0,10),key='quality-'+co+'-'+date;
 if(await one(db,'SELECT id FROM records WHERE id=?',key))return {duplicate:true};
 const counts=await one(db,`SELECT COUNT(*) AS total,SUM(CASE WHEN mrr_cents<0 OR health<0 OR health>100 OR paid_cents<0 THEN 1 ELSE 0 END) AS invalid FROM facts WHERE company_id=?`,co);
 const orphan=await one(db,'SELECT COUNT(*) AS n FROM facts f LEFT JOIN subscribers s ON s.id=f.subscriber_id AND s.company_id=f.company_id WHERE f.company_id=? AND s.id IS NULL',co);
 let data={total:counts.total,invalid:counts.invalid||0,orphan:orphan.n,source:'Fatos mensais',version:'quality-v1'};
 await q(db,'INSERT OR IGNORE INTO records VALUES (?,?,?,?,?,?,?)',key,co,'batch','Verificação de qualidade · '+date,data.invalid||data.orphan?'Atenção':'Concluído',JSON.stringify(data),now()).run();
 return data;
}
