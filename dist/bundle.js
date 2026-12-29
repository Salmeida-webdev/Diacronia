/* Diacronia browser bundle */
(()=>{
"use strict";
const __modules=Object.create(null);
__modules["marketing-extra"]=(()=>{
const topics=[
 {label:'Receita recorrente',question:'Como a receita está evoluindo?',metrics:['MRR','ARR','Expansão'],text:'Compare a receita mensal normalizada, a receita anualizada e os movimentos por plano.',bars:[35,49,43,62,71,84]},
 {label:'Retenção',question:'Onde a base está perdendo clientes?',metrics:['Churn','Coortes','Saúde'],text:'Observe a permanência dos grupos de entrada e investigue os clientes prioritários.',bars:[88,79,73,68,63,59]},
 {label:'Previsão',question:'O que muda com novas hipóteses?',metrics:['Projeção','Cenário','Horizonte'],text:'Ajuste preço, crescimento e churn para comparar projeções ao longo de 12 meses.',bars:[32,39,51,58,69,81]}
];
function topicContent(index){
 const t=topics[index]||topics[0];
 return '<div class="board-label">'+t.label+'</div><h3>'+t.question+'</h3>'+
 '<div class="example-chart" aria-hidden="true">'+t.bars.map((v,i)=>'<i style="height:'+v+'%'+(i===5?';background:var(--pink)':'')+'"></i>').join('')+'</div>'+
 '<div class="board-metrics">'+t.metrics.map(m=>'<span>'+m+'</span>').join('')+'</div><p>'+t.text+'</p><small>Representação ilustrativa</small>';
}
function insightsSection(){
 return '<section class="insight-section" id="indicadores"><div class="marketing-section insight-layout"><div class="insight-copy"><div class="eyebrow">Indicadores na prática</div><h2>Entenda o que cada número revela</h2><p>Explore as perguntas que orientam a análise e os indicadores que ajudam a respondê-las.</p>'+
 '<div class="topic-tabs" role="tablist" aria-label="Indicadores">'+['Receita','Retenção','Previsão'].map((t,i)=>'<button role="tab" id="topic-'+i+'" aria-controls="topic-panel" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-act="landing-topic" data-id="'+i+'">'+t+'</button>').join('')+'</div></div>'+
 '<div class="insight-board" id="topic-panel" role="tabpanel" aria-labelledby="topic-0">'+topicContent(0)+'</div></div></section>';
}
function audienceSection(){
 return '<section class="marketing-section audience-section"><div class="section-intro"><div class="eyebrow">Equipes</div><h2>Uma visão para cada decisão</h2><p>As áreas de trabalho se organizam conforme o perfil de acesso.</p></div><div class="audience-list">'+
 [['Diretoria','Acompanhe tendências de receita e compare cenários.'],['Financeiro','Consulte cobranças, movimentos e indicadores financeiros.'],['Relacionamento','Priorize a carteira e registre acompanhamentos.'],['Dados','Verifique a qualidade dos dados e acompanhe avaliações.']].map(([t,d],i)=>'<article><span class="audience-index">0'+(i+1)+'</span><div><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')+'</div></section>';
}
function faqSection(){
 return '<section class="faq-section" id="duvidas"><div class="marketing-section faq-layout"><div class="section-intro"><div class="eyebrow">Perguntas frequentes</div><h2>Antes de começar</h2></div><div class="faq-list">'+
 [['Como escolho uma área de trabalho?','Na tela de acesso, selecione a empresa e o perfil. O painel mostra as áreas disponíveis para aquele perfil.'],['Os dados das empresas são separados?','Sim. As consultas do painel são vinculadas à empresa selecionada e às permissões do usuário.'],['Posso exportar uma análise?','Os perfis com acesso a relatórios podem escolher o conteúdo e exportar nos formatos disponíveis.'],['Como são calculadas as previsões?','A plataforma usa a tendência dos meses recentes e apresenta a validação temporal quando há histórico suficiente.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div></div></section>';
}

return {topicContent,insightsSection,audienceSection,faqSection};
})();
__modules["charts"]=(()=>{
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(v,c='BRL')=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:c,maximumFractionDigits:0}).format((Number(v)||0)/100);
const pct=v=>(Number(v)||0).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const month=m=>{if(!m)return '—';let d=new Date(m.slice(0,7)+'-15T12:00:00Z');return isNaN(d)?m:d.toLocaleDateString('pt-BR',{month:'short',year:'2-digit'}).replace('.','')};
const colors=['#326549','#f064a6','#83ad87','#b7cdb5','#53645a'];
function spark(a){if(!a.length)return '';let min=Math.min(...a),max=Math.max(...a),p=a.map((v,i)=>[i*70/Math.max(1,a.length-1),24-(v-min)*20/Math.max(1,max-min)]);return '<svg class="sparkline" viewBox="0 0 72 28" aria-hidden="true"><polyline fill="none" stroke="#326549" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="'+p.map(x=>x.join(',')).join(' ')+'"/></svg>'}
function lineChart(items,key,format=money){
 if(!items.length)return '<div class="empty">Sem dados para este filtro.</div>';
 let w=620,h=225,l=54,r=16,t=14,b=32,vals=items.map(x=>Number(x[key])||0),max=Math.max(...vals,1)*1.12,min=0;
 const px=i=>l+i*(w-l-r)/Math.max(1,items.length-1),py=v=>h-b-(v-min)/(max-min)*(h-b-t);
 let pts=vals.map((v,i)=>[px(i),py(v)]),path=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
 let grid=Array.from({length:5},(_,i)=>{let v=max*i/4,y=py(v);return '<line x1="'+l+'" x2="'+(w-r)+'" y1="'+y+'" y2="'+y+'" stroke="#dce3da" stroke-dasharray="3 4"/><text x="'+(l-8)+'" y="'+(y+4)+'" text-anchor="end">'+esc(v>=100000?Math.round(v/100000)+'k':v>=1000?Math.round(v/1000)+'k':Math.round(v))+'</text>'}).join('');
 let labels=items.map((x,i)=>(i%Math.max(1,Math.ceil(items.length/6))===0&&i<items.length-2)||i===items.length-1?'<text x="'+px(i)+'" y="'+(h-8)+'" text-anchor="middle">'+esc(x.step?'M'+x.step:month(x.month))+'</text>':'').join('');
 let points=pts.map(([x,y],i)=>'<circle data-point="'+i+'" data-tip="'+esc((items[i].step?'Mês '+items[i].step:month(items[i].month))+' · '+format(vals[i]))+'" cx="'+x+'" cy="'+y+'" r="5" fill="#326549" stroke="white" stroke-width="2" tabindex="0"><title>'+esc(format(vals[i]))+'</title></circle>').join('');
 return '<div class="chart-wrap"><svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Evolução no período"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#cde6c9" stop-opacity=".85"/><stop offset="1" stop-color="#cde6c9" stop-opacity=".12"/></linearGradient></defs>'+grid+'<path d="'+path+' L'+px(vals.length-1)+' '+(h-b)+' L'+l+' '+(h-b)+' Z" fill="url(#area)"/><path d="'+path+'" fill="none" stroke="#326549" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+points+labels+'</svg><div class="chart-tip" aria-live="polite">Selecione um ponto para consultar o valor.</div></div>';
}
function donut(rows,format=money){let total=rows.reduce((s,x)=>s+x.mrr,0),a=0;let stops=rows.map((x,i)=>{let start=a;a+=total?x.mrr/total*100:0;return colors[i%colors.length]+' '+start+'% '+a+'%'});return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient('+ (stops.join(',')||'#e9eee7 0% 100%') +')"><div class="donut-hole"><strong>'+rows.length+'</strong><small>grupos</small></div></div><div class="break-list">'+rows.map((x,i)=>'<div class="break-row"><i class="swatch" style="background:'+colors[i%colors.length]+'"></i><span>'+esc(x.name)+'</span><b>'+esc(format(x.mrr))+'</b></div>').join('')+'</div></div>'}
function bars(rows,format=money){let max=Math.max(...rows.map(x=>x.mrr),1);return '<div class="stack">'+rows.map((x,i)=>'<div><div class="status-line"><span>'+esc(x.name)+'</span><b>'+esc(format(x.mrr))+'</b></div><div class="bar-track"><div class="bar-fill" style="width:'+x.mrr/max*100+'%;background:'+colors[i%colors.length]+'"></div></div></div>').join('')+'</div>'}
function heat(cohorts,metric='retention'){let rows=cohorts.slice(-8);return '<div class="heat" style="grid-template-columns:minmax(72px,1.4fr) repeat(6,minmax(42px,1fr))">'+['Entrada','M1','M2','M3','M4','M5','M6'].map(x=>'<div class="heat-cell heat-label">'+x+'</div>').join('')+rows.map(r=>'<div class="heat-cell heat-label">'+esc(month(r.month))+' · '+r.count+'</div>'+Array.from({length:6},(_,i)=>{let v=r.cells[i]?.[metric];return v==null?'<div class="heat-cell heat-label">—</div>':'<div class="heat-cell" style="background:rgba(50,101,73,'+(.12+v/125)+');color:'+(v>55?'white':'#142e25')+'">'+Math.round(v)+'%</div>'}).join('')).join('')+'</div>'}

return {esc,money,pct,month,spark,lineChart,donut,bars,heat};
})();
__modules["export"]=(()=>{
const enc=new TextEncoder();
function download(name,blob){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function csv(rows){if(!rows.length)return '';let keys=Object.keys(rows[0]);let cell=x=>{let s=String(x??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [keys.map(cell).join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')}
function crc(b){let c=~0;for(let x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return ~c>>>0}
function zip(files){let chunks=[],central=[],offset=0;const header=(size)=>{let b=new Uint8Array(size),v=new DataView(b.buffer);return [b,v]};for(let [name,content] of Object.entries(files)){let n=enc.encode(name),d=enc.encode(content),c=crc(d),[h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,c,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);chunks.push(h,n,d);let [z,zv]=header(46);zv.setUint32(0,0x02014b50,true);zv.setUint16(4,20,true);zv.setUint16(6,20,true);zv.setUint32(16,c,true);zv.setUint32(20,d.length,true);zv.setUint32(24,d.length,true);zv.setUint16(28,n.length,true);zv.setUint32(42,offset,true);central.push(z,n);offset+=30+n.length+d.length}let size=central.reduce((s,b)=>s+b.length,0),[end,v]=header(22);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const xml=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function xlsx(rows){let keys=Object.keys(rows[0]||{}),data=[keys,...rows.map(r=>keys.map(k=>r[k]))],sheet=data.map((r,i)=>'<row r="'+(i+1)+'">'+r.map(x=>typeof x==='number'?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t>'+xml(x)+'</t></is></c>').join('')+'</row>').join('');return zip({'[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>','_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>','xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Diacronia" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>','xl/worksheets/sheet1.xml':'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+sheet+'</sheetData></worksheet>'})}
async function readXlsx(file){let b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer),e=b.length-22;while(e>=Math.max(0,b.length-65557)&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('Excel inválido.');let pos=v.getUint32(e+16,true),count=v.getUint16(e+10,true),files={};for(let i=0;i<count;i++){if(v.getUint32(pos,true)!==0x02014b50)break;let method=v.getUint16(pos+10,true),size=v.getUint32(pos+20,true),nl=v.getUint16(pos+28,true),ex=v.getUint16(pos+30,true),cm=v.getUint16(pos+32,true),off=v.getUint32(pos+42,true),name=new TextDecoder().decode(b.slice(pos+46,pos+46+nl));if(/^xl\/(sharedStrings.xml|worksheets\/sheet1.xml)$/.test(name)){let start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),data=b.slice(start,start+size);if(method===8)data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());files[name]=new TextDecoder().decode(data)}pos+=46+nl+ex+cm}let dom=s=>new DOMParser().parseFromString(s||'<x/>','application/xml'),shared=[...dom(files['xl/sharedStrings.xml']).querySelectorAll('si')].map(x=>x.textContent);let rows=[...dom(files['xl/worksheets/sheet1.xml']).querySelectorAll('row')].map(r=>[...r.querySelectorAll('c')].map(c=>c.getAttribute('t')==='s'?shared[+c.textContent]:c.textContent));let keys=rows.shift()||[];return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]||''])))}
function parseCSV(s){let lines=s.replace(/^\uFEFF/,'').trim().split(/\r?\n/),sep=lines[0]?.includes(';')?';':',';let split=l=>{let a=[],v='',q=false;for(let i=0;i<l.length;i++){let c=l[i];if(c==='"'){if(q&&l[i+1]==='"'){v+='"';i++}else q=!q}else if(c===sep&&!q){a.push(v);v=''}else v+=c}a.push(v);return a};let keys=split(lines.shift()||'');return lines.filter(Boolean).map(l=>Object.fromEntries(split(l).map((v,i)=>[keys[i],v])))}

return {download,csv,xlsx,readXlsx,parseCSV};
})();
__modules["marketing"]=(()=>{
const {insightsSection,audienceSection,faqSection}=__modules["marketing-extra"];
const logo='<img class="logo" src="/assets/logo.png" alt="Diacronia">';
const access=(label,style='pink')=>'<button class="btn '+style+'" data-act="login">'+label+'</button>';
const industries=[
 ['software','Software empresarial','Receita de planos, expansão de contas e previsibilidade para negócios SaaS.'],
 ['fitness','Redes de academias','Acompanhe renovações, frequência e sinais de abandono em cada unidade.'],
 ['education','Educação por assinatura','Entenda a continuidade dos alunos e a evolução das turmas por período.']
];
const capabilities=[
 ['analysis','01','Receita em perspectiva','Conecte MRR, ARR, faturamento e movimentos de expansão em uma visão financeira.'],
 ['relationship','02','Retenção com contexto','Investigue coortes, saúde da base e clientes prioritários para orientar o acompanhamento.'],
 ['planning','03','Planejamento de cenários','Compare hipóteses de crescimento, preço e churn com projeções de receita.']
];
function landingPage(footer){
 return `<header class="site-header"><div class="site-nav"><a href="#" data-act="home" aria-label="Diacronia, início">${logo}</a>
 <nav aria-label="Navegação principal"><a href="#solucao">Solução</a><a href="#recursos">Recursos</a><a href="#segmentos">Segmentos</a><a href="#duvidas">Dúvidas</a></nav>
 <div class="nav-actions">${access('Acessar plataforma','primary')}</div></div></header>
 <main class="marketing"><section class="brand-hero" id="solucao"><div class="brand-hero-inner">
 <div class="hero-copy"><div class="hero-kicker"><i class="dot"></i> Inteligência de assinaturas</div>
 <h1>Receita recorrente com <em>visão de futuro.</em></h1>
 <p>Transforme dados de assinaturas em decisões sobre crescimento, retenção e planejamento. Uma visão conectada de cada ciclo do seu negócio.</p>
 <div class="hero-actions">${access('Explorar a plataforma')}<a class="btn hero-outline" href="#recursos">Conhecer recursos</a></div>
 <div class="hero-caption"><span class="caption-line"></span> Receita · Retenção · Previsão</div></div>
 <div class="brand-art"><img src="/assets/hero.webp" alt="Arquitetura de vidro verde com reflexo rosa" fetchpriority="high" width="1400" height="933">
 <div class="art-caption"><span>Visão integrada</span><strong>MRR <b>·</b> ARR</strong><small>Indicadores recorrentes</small></div></div>
 </div></section>
 <div class="value-strip"><div><strong>Receita</strong><span>Movimentos por plano</span></div><div><strong>Retenção</strong><span>Coortes e saúde da base</span></div><div><strong>Previsão</strong><span>Horizontes e cenários</span></div><div><strong>Governança</strong><span>Acesso por perfil</span></div></div>
 <section class="marketing-section" id="recursos"><div class="section-intro"><div class="eyebrow">A plataforma</div><h2>Do indicador à decisão</h2><p>Explore as áreas que conectam a operação de assinaturas à análise de negócios.</p></div>
 <div class="cap-grid">${capabilities.map(([im,n,t,d])=>`<article class="cap-card"><div class="cap-photo"><img src="/assets/${im}.webp" alt="" loading="lazy" width="1000" height="667"><span>${n}</span></div><div class="cap-copy"><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div>
 <div class="workflow"><div><div class="eyebrow">Como funciona</div><h3>Uma jornada de análise</h3></div>
 <ol><li><b>01</b><span>Selecione a empresa e o perfil</span></li><li><b>02</b><span>Explore indicadores e históricos</span></li><li><b>03</b><span>Compare cenários e ações</span></li></ol></div></section>
 <section class="segment-section" id="segmentos"><div class="marketing-section"><div class="section-intro"><div class="eyebrow">Segmentos</div><h2>Contextos diferentes, a mesma clareza</h2><p>Veja como a inteligência de assinaturas se adapta a operações distintas.</p></div>
 <div class="segment-grid">${industries.map(([im,t,d])=>`<article class="segment-card"><img src="/assets/${im}.webp" alt="" loading="lazy" width="1000" height="667"><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div></div></section>
 ${insightsSection()}${audienceSection()}${faqSection()}
 <section class="closing"><div><div class="eyebrow">Acesso à plataforma</div><h2>Explore a Diacronia</h2><p>Escolha uma empresa e um perfil para navegar pelas áreas disponíveis.</p></div>${access('Acessar plataforma')}</section>
 </main>${footer()}`;
}

return {landingPage};
})();
__modules["app"]=(()=>{
const {landingPage}=__modules["marketing"];
const {topicContent}=__modules["marketing-extra"];
const {esc,money,pct,month,spark,lineChart,donut,bars,heat}=__modules["charts"];
const {download,csv,xlsx,readXlsx,parseCSV}=__modules["export"];
const API='https://diacronia-api.treinador-jhonysmariani-941.workers.dev';
const $=s=>document.querySelector(s),app=$('#app'),modalRoot=$('#modal-root');
const roles={platform:'Proprietário da plataforma',admin:'Administrador',executive:'Diretor executivo',finance:'Gestor financeiro',analyst:'Analista de dados',engineer:'Engenheiro de dados',success:'Gestor de sucesso',relationship:'Analista de relacionamento',subscriber:'Assinante'};
const companies={soft:'Nexo Software',fit:'Vértice Academias',edu:'Atlas Cursos'};
const nav=[
 ['overview','Visão executiva','overview',['platform','admin','executive','finance','analyst','engineer','success','relationship']],
 ['revenue','Receita e cobranças','revenue',['platform','admin','executive','finance','analyst']],
 ['contracts','Assinaturas e planos','contracts',['platform','admin','finance','success','relationship','analyst','subscriber']],
 ['retention','Retenção e coortes','retention',['platform','admin','executive','analyst','success','relationship']],
 ['success','Sucesso do cliente','success',['platform','admin','success','relationship','analyst']],
 ['forecast','Previsões','forecast',['platform','admin','executive','finance','analyst','engineer']],
 ['scenario','Simulador','scenario',['platform','admin','executive','finance','analyst']],
 ['data','Engenharia de dados','data',['platform','admin','engineer','analyst']],
 ['reports','Relatórios','reports',['platform','admin','executive','finance','analyst','engineer','success']],
 ['copilot','Copiloto de BI','spark',['platform','admin','executive','finance','analyst','success']],
 ['embed','BI incorporado','embed',['platform','admin','analyst']],
 ['settings','Configurações','settings',['platform','admin']],
 ['portal','Minha assinatura','contracts',['subscriber']]
];
const state={token:sessionStorage.getItem('dia-token')||'',company:sessionStorage.getItem('dia-company')||'',data:null,page:'overview',view:'landing',role:'admin',demoCompany:'soft',resources:{},range:12,filters:{},metric:'mrr',query:'',chat:[],scenario:null,selectedReport:'Receita recorrente',embed:null};
let loadVersion=0;
const icon=n=>'<img class="ico" src="/assets/icons/'+n+'.png" alt="">';
const btn=(label,act,cls='outline',extra='')=>'<button class="btn '+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const footer=()=>'<footer class="footer"><span><strong>Diacronia</strong> · Nota: ambiente com dados sintéticos para demonstração</span><span>Desenvolvido por <strong>LMX Soluções Digitais/Segundo Almeida</strong></span></footer>';
const logo=()=>'<img class="logo" src="/assets/logo.png" alt="Diacronia">';
const moneyC=v=>money(v,state.data?.company?.settings?.currency||'BRL');
const allowed=(...r)=>r.includes(state.data?.user?.role);
const available=()=>nav.filter(n=>n[3].includes(state.data?.user?.role));
const status=s=>({active:'Ativa',cancelled:'Cancelada',paused:'Pausada',suspended:'Suspensa',scheduled:'Cancelamento agendado',paid:'Pago',overdue:'Em atraso',declined:'Recusado',partial:'Parcial',refunded:'Estornado',review:'Em análise',expired:'Expirado'}[s]||s);
const pill=s=>'<span class="pill '+(['cancelled','overdue','declined','suspended','expired','Crítico','Pendente'].includes(s)?'warn':(['paused','review','scheduled'].includes(s)?'neutral':'') )+'"><i class="dot"></i>'+esc(status(s))+'</span>';
let toastTimer;
function toast(t){let el=$('#toast');el.textContent=t;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',3500)}
async function api(path,body,auth=true){
 let headers=body===undefined?{}:{'Content-Type':'application/json'};if(auth&&state.token)headers.Authorization='Bearer '+state.token;if(auth&&state.company)headers['X-Company']=state.company;
 let r=await fetch(API+path,{signal:AbortSignal.timeout(30000),method:body===undefined?'GET':'POST',headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
 let data=await r.json();if(!r.ok){if(r.status===401&&auth){sessionStorage.removeItem('dia-token');state.token='';state.data=null;state.view='login';render()}throw Error(data.error||'Falha na comunicação.')};return data;
}
async function load(){
 let version=++loadVersion,params=new URLSearchParams(Object.entries(state.filters).filter(([,v])=>v));let data=await api('/api/state'+(params.size?'?'+params:''));if(version!==loadVersion)return;state.data=data;state.resources={};state.scenario=null;
 if(!available().some(n=>n[0]===state.page))state.page=available()[0]?.[0]||'portal';state.view='app';render();
 await loadPage();if(state.page==='scenario')scheduleSim();
}
async function resources(kinds){let version=loadVersion,company=state.company,page=state.page;let values=await Promise.all(kinds.map(async k=>[k,await api('/api/resource/'+k)]));if(version!==loadVersion||company!==state.company||page!==state.page)return;for(let [k,v] of values)state.resources[k]=v}
const pageKinds={overview:[],revenue:['invoices','events'],contracts:['contracts','plans','subscribers'],retention:['records'],success:['records','subscribers'],forecast:[],scenario:['records'],data:['records','audit'],reports:[],copilot:[],embed:['records'],settings:['users','plans','audit'],portal:['invoices','records','plans']};
async function loadPage(){let kinds=(pageKinds[state.page]||[]).filter(k=>!(k==='subscribers'&&!allowed('platform','admin','executive','success','relationship','analyst'))&&!(k==='audit'&&!allowed('platform','admin','engineer'))&&!(k==='events'&&!allowed('platform','admin','finance','executive','analyst')));await resources(kinds);if(state.view==='app')render()}
async function go(page){state.page=page;state.query='';for(let k in cardPages)delete cardPages[k];state.view='app';history.replaceState(null,'','#app/'+page);render();await loadPage();window.scrollTo(0,0)}
function landing(){return landingPage(footer)}
const roleInfo={
 platform:['overview','Governança da plataforma'],admin:['settings','Gestão da empresa'],
 executive:['overview','Indicadores e estratégia'],finance:['revenue','Receita e cobranças'],
 analyst:['reports','Análise e relatórios'],engineer:['data','Qualidade e integração'],
 success:['success','Carteira e retenção'],relationship:['retention','Acompanhamento de clientes'],
 subscriber:['contracts','Gestão da assinatura']
};
function login(){
 return '<header class="site-header access-header"><div class="site-nav"><a href="#" data-act="home">'+logo()+'</a>'+btn('Voltar ao início','home','outline')+'</div></header>'+
 '<main class="access-layout"><section class="access-intro"><div class="hero-kicker"><i class="dot"></i> Área de trabalho</div><h1>Entre na Diacronia</h1><p>Receita, retenção e previsão em uma área de trabalho por perfil.</p><div class="access-intro-bottom"><span>Inteligência de assinaturas</span><strong>Diacronia</strong></div></section>'+
 '<form id="login-form" class="access-form"><div class="access-form-heading"><div class="eyebrow">Acesso à plataforma</div><h2>Selecione seu acesso</h2></div>'+
 '<div class="field company-field"><label for="demo-company">Empresa</label><select id="demo-company">'+Object.entries(companies).map(([k,v])=>'<option value="'+k+'" '+(state.demoCompany===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'+
 '<div class="profile-label" id="profile-label">Perfil de acesso</div><div class="role-grid" role="group" aria-labelledby="profile-label">'+Object.entries(roles).map(([k,v])=>'<button type="button" class="role-option '+(state.role===k?'selected':'')+'" aria-pressed="'+(state.role===k)+'" data-act="role" data-id="'+k+'"><span class="role-icon">'+icon(roleInfo[k][0])+'</span><strong>'+v+'</strong></button>').join('')+'</div>'+
 '<div class="field-grid access-credentials">'+field('E-mail','email',state.role+'.'+state.demoCompany+'@demo.diacronia.local','email','required autocomplete="username"')+field('Senha','password','Diacronia@2026','password','required autocomplete="current-password"')+'</div>'+
 '<div id="login-error" class="error" role="alert"></div><div id="login-status" class="access-status" role="status" aria-live="polite"></div><button class="btn primary full" type="submit">Acessar painel</button></form></main>'+footer()
}
function selectRole(){
 let email=$('#f-email'),pass=$('#f-password');if(email)email.value=state.role+'.'+state.demoCompany+'@demo.diacronia.local';if(pass)pass.value='Diacronia@2026';
 document.querySelectorAll('.role-option').forEach(b=>{let active=b.dataset.id===state.role;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});
}
function field(label,name,value='',type='text',extra=''){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function select(label,name,opts,value=''){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><select id="f-'+name+'" name="'+name+'">'+opts.map(([k,v])=>'<option value="'+esc(k)+'" '+(String(k)===String(value)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></div>'}
function shell(){
 let u=state.data.user,links=available();
 return '<div class="workspace"><aside class="sidebar" aria-label="Navegação do painel"><div class="side-brand">'+logo()+'</div><div class="side-label">Áreas de trabalho</div>'+links.map(([id,label,ic])=>'<button class="side-link '+(state.page===id?'active':'')+'" data-act="nav" data-id="'+id+'" '+(state.page===id?'aria-current="page"':'')+'>'+icon(ic)+label+'</button>').join('')+'<div class="side-bottom"><div class="side-user"><strong>'+esc(roles[u.role])+'</strong>'+esc(state.data.company.name)+'</div><button class="side-link" data-act="logout">'+icon('logout')+' Sair</button></div></aside><button class="scrim" data-act="menu" aria-label="Fechar menu"></button><main class="main"><header class="topbar"><button class="menu-toggle icon-btn" data-act="menu" aria-label="Abrir menu">'+icon('menu')+'</button><div class="crumb">Diacronia / <strong>'+esc(nav.find(n=>n[0]===state.page)?.[1]||'Painel')+'</strong></div><div class="top-actions">'+(u.role==='platform'?'<select class="control" id="company-select" aria-label="Empresa">'+state.data.companies.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===state.data.company.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select>':'<span class="pill"><i class="dot"></i>'+esc(state.data.company.name)+'</span>')+'<button class="icon-btn" data-act="logout" aria-label="Sair">'+icon('logout')+'</button></div></header><div class="content">'+pageContent()+'</div>'+footer()+'</main></div>'
}
const head=(ey,title,desc,tools='')=>'<div class="page-head"><div><div class="eyebrow">'+esc(ey)+'</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="toolbar">'+tools+'</div></div>';
const panel=(title,desc,body,tools='')=>'<section class="panel"><div class="panel-head"><div><h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>'+tools+'</div>'+body+'</section>';
const filters=()=>'<select class="control" id="range" aria-label="Período">'+[3,6,12,24,36].map(n=>'<option value="'+n+'" '+(state.range===n?'selected':'')+'>Últimos '+n+' meses</option>').join('')+'</select><select class="control" id="segment-filter" aria-label="Segmento"><option value="">Todos os segmentos</option>'+['Pequena','Média','Grande'].map(v=>'<option '+(state.filters.segment===v?'selected':'')+'>'+v+'</option>').join('')+'</select><select class="control" id="plan-filter" aria-label="Plano"><option value="">Todos os planos</option>'+(state.data.dimensions?.plans||[]).map(([k,v])=>'<option value="'+esc(k)+'" '+(state.filters.plan===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select><select class="control" id="campaign-filter" aria-label="Campanha"><option value="">Todas as campanhas</option>'+(state.data.dimensions?.campaigns||[]).map(v=>'<option '+(state.filters.campaign===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
function kpi(label,value,sub,ic,act,arr=[]){return '<button class="kpi" data-act="kpi" data-id="'+act+'"><div class="label">'+esc(label)+icon(ic)+'</div><div class="value">'+esc(value)+'</div><div class="sub">'+esc(sub)+spark(arr)+'</div></button>'}
function dashboardModules(){
 let items=[['revenue','analysis','Receita e cobranças','Explore a evolução financeira.'],['retention','relationship','Retenção e coortes','Investigue a saúde da base.'],['forecast','planning','Previsões','Compare tendências e cenários.']].filter(([id])=>available().some(n=>n[0]===id));
 return items.length?'<section class="spaced"><div class="section-title">Áreas de análise</div><div class="module-visuals">'+items.map(([id,image,title,desc])=>'<button class="module-card" data-act="nav" data-id="'+id+'"><img src="/assets/'+image+'.webp" alt="" loading="lazy" width="1000" height="667"><div><h3>'+title+'</h3><p>'+desc+'</p><span class="module-link">Abrir área ↗</span></div></button>').join('')+'</div></section>':''
}
function overview(){
 let a=state.data.analytics,l=a.latest||{},series=a.series.slice(-state.range),prev=series.at(-2)||{},growth=prev.mrr?100*(l.mrr-prev.mrr)/prev.mrr:0;
 return '<section class="dashboard-banner"><div><div class="eyebrow">Diacronia · Visão executiva</div><h2>O ciclo da sua receita</h2><p>Indicadores de '+esc(state.data.company.name)+' no período selecionado.</p></div><img src="/assets/hero.webp" alt="" width="1400" height="933"></section>'+head('Inteligência de negócios','Visão executiva','Acompanhe receita, base ativa e retenção em um só lugar.',filters())+
 '<div class="kpis">'+kpi('Receita mensal · MRR',moneyC(l.mrr),'Variação '+pct(growth),'revenue','revenue',series.map(s=>s.mrr))+kpi('Receita anual · ARR',moneyC(l.arr),'MRR × 12','forecast','revenue',series.map(s=>s.arr))+kpi('Assinantes ativos',l.active||0,'+'+(l.newCount||0)+' novos no mês','success','contracts',series.map(s=>s.active))+kpi('Churn de clientes',pct(l.churnRate),'Base inicial do mês','retention','retention',series.map(s=>s.churnRate))+'</div>'+
 '<div class="grid wide">'+panel('Evolução da receita','MRR normalizado por mês',lineChart(series,'mrr',moneyC))+panel('Receita por plano','Participação na base ativa',donut(a.breakdowns.plan,moneyC))+'</div>'+
 '<div class="grid two spaced">'+panel('Retenção por coorte','Percentual da base de entrada ainda ativa',heat(a.cohorts))+panel('Movimentação do MRR','Composição no último mês',movement(l))+'</div>'+
 '<div class="grid two spaced">'+panel('Projeção de receita','Tendência dos próximos 12 meses',lineChart(a.forecast,'value',moneyC),(available().some(n=>n[0]==='forecast')?btn('Ver previsão','nav','outline small','data-id="forecast"'):''))+panel('Clientes prioritários','Risco estimado por regras',riskCards(a.risk.slice(0,3)))+'</div>'+dashboardModules()
}
function movement(l){let rs=[['Novas assinaturas',l.newMrr||0,'new'],['Expansão',l.expansion||0,'expansion'],['Reativação',l.reactivation||0,'reactivation'],['Contração',-(l.contraction||0),'contraction'],['Cancelamentos',-(l.lost||0),'churn']];let max=Math.max(...rs.map(x=>Math.abs(x[1])),1);return '<div class="stack">'+rs.map(([n,v,k])=>'<button class="record-card" data-act="movement-detail" data-id="'+k+'"><div class="status-line"><span>'+n+'</span><b>'+esc((v<0?'−':'+')+moneyC(Math.abs(v)))+'</b></div><div class="bar-track"><div class="bar-fill" style="width:'+Math.abs(v)/max*100+'%;background:'+(v<0?'#f064a6':'#326549')+'"></div></div></button>').join('')+'</div>'}
function riskCards(rs){return rs.length?'<div class="stack risk-list">'+rs.map(r=>'<button class="record-card risk-card" data-act="risk" data-id="'+esc(r.subscriber_id)+'"><div class="status-line"><h3>'+esc(r.name)+'</h3><span class="pill '+(r.risk>=55?'warn':'')+'">'+r.risk+'% risco</span></div><div class="meta">'+esc(r.plan_name)+' · '+esc(moneyC(r.mrr_cents))+'</div><div class="risk-meter"><div class="bar-track"><div class="bar-fill" style="width:'+r.health+'%"></div></div><span>'+r.health+'/100</span></div></button>').join('')+'</div>':'<div class="empty">Sem clientes para exibir neste perfil.</div>'}
function revenue(){let a=state.data.analytics,l=a.latest;return head('Central financeira','Receita e cobranças','Recebimentos, perdas e movimentações da receita recorrente.',filters()+(allowed('platform','admin','finance')?btn('Simular fatura','new-payment','primary'):''))+
 '<div class="kpis">'+kpi('MRR',moneyC(l.mrr),'Mensalizado','revenue','overview')+kpi('Recebido',moneyC(l.paid),'No último mês','reports','invoices')+kpi('Faturado',moneyC(l.due),'No último mês','contracts','invoices')+kpi('Receita perdida',moneyC(l.lost),'Cancelamentos','retention','retention')+'</div><div class="grid wide">'+panel('Receita recorrente','Evolução mensal',lineChart(a.series.slice(-state.range),'mrr',moneyC))+panel('Movimentações','Último mês',movement(l))+'</div><div class="spaced">'+panel('Faturas e pagamentos','Simulação financeira sem movimentação real',resourceCards('invoices'))+'</div><div class="spaced">'+panel('Indicadores financeiros','Estimativas e retenção de receita',financialExtras())+'</div>'}
function financialExtras(){let f=state.data.analytics.financial||{};return '<div class="cards">'+[['ARPU',moneyC(f.arpu)],['LTV estimado',f.ltv==null?'Sem dados':moneyC(f.ltv)],['CAC',f.cac==null?'Configure investimento':moneyC(f.cac)],['NRR',pct(f.nrr)],['GRR',pct(f.grr)],['Payback',f.payback==null?'Sem dados':f.payback.toFixed(1)+' meses']].map(([n,v])=>'<article class="record-card"><div class="meta">'+esc(n)+'</div><h3>'+esc(v)+'</h3></article>').join('')+'</div>'}
function retention(){let a=state.data.analytics,l=a.latest;return head('Relacionamento','Retenção e coortes','Investigue abandono e compare grupos de entrada.',filters())+
 '<div class="kpis">'+kpi('Churn',pct(l.churnRate),'Base inicial','retention','retention')+kpi('Retenção',pct(l.retention),'Base inicial','success','success')+kpi('Receita perdida',moneyC(l.lost),'Último mês','revenue','revenue')+kpi('Receita em risco',moneyC(a.riskRevenue),'Estimativa por regras','forecast','forecast')+'</div><div class="grid two">'+panel('Matriz de coortes','Grupos desde a aquisição',cohortControls()+heat(a.cohorts,state.cohortMetric||'retention'))+panel('Retenção ao longo do tempo','Base mensal',lineChart(a.series.slice(-state.range),'retention',pct))+'</div><div class="grid two spaced">'+panel('Receita por campanha','Base ativa',bars(a.breakdowns.campaign,moneyC))+panel('Clientes em risco','Selecione para investigar',riskCards(a.risk.slice(0,8)))+'</div>'}
const cardPages={},cardFilters={};
const kindLabels={task:'Tarefa',retention:'Retenção',playbook:'Playbook',scenario:'Cenário',contact:'Contato',support:'Atendimento',satisfaction:'Avaliação',batch:'Lote',embed:'Acesso',metric:'Indicador',forecast:'Previsão'};
function resourceCards(kind,filter=()=>true){
 cardFilters[kind]=filter;
 let rows=(state.resources[kind]||[]).filter(filter),q=state.query.toLocaleLowerCase();
 if(q)rows=rows.filter(r=>JSON.stringify(r).toLocaleLowerCase().includes(q));
 const wrap=body=>'<div class="resource-set" data-card-set="'+kind+'">'+body+'</div>';
 if(!rows.length)return wrap('<div class="empty">Nenhum registro encontrado.</div>');
 const size=8,total=Math.ceil(rows.length/size),page=Math.max(0,Math.min(cardPages[kind]||0,total-1));cardPages[kind]=page;
 let cards=rows.slice(page*size,(page+1)*size).map(r=>{
  let title=r.name||r.title||r.email||r.action||r.kind||r.id,meta='',actions='',type='';
  const id='data-id="'+esc(r.id)+'"';
  if(kind==='contracts'){title=r.name;meta=esc(r.plan_name)+' · '+esc(moneyC(r.price_cents))+' / '+r.months+' mês(es)';actions=btn('Gerenciar','contract-detail','outline small',id)}
  if(kind==='plans'){title=r.name;meta=esc(moneyC(r.price_cents))+' · '+r.months+' mês(es)';type='Versão '+r.version;actions=allowed('platform','admin')&&r.active?btn('Nova versão','plan-edit','outline small',id):''}
  if(kind==='subscribers'){meta=esc(r.segment)+' · '+esc(r.campaign);actions=btn('Ficha','subscriber-detail','outline small',id)}
  if(kind==='invoices'){title=r.name;meta=esc(moneyC(r.amount_cents))+' · '+esc(r.due);actions=(allowed('platform','admin','finance')?btn('Simular','payment-detail','outline small',id):'')+btn('Comprovante','receipt','outline small',id)}
  if(kind==='records'){type=kindLabels[r.kind]||r.kind;meta=esc(r.created?.slice(0,10));actions=allowed('platform','admin','finance','analyst','engineer','success','relationship')&&['task','retention','playbook','scenario','contact','metric'].includes(r.kind)?btn('Editar','record-edit','outline small',id):'';if(r.kind==='embed'&&r.status==='Ativo')actions=btn('Revogar','revoke-embed','outline small',id);if(r.kind==='scenario')actions=btn('Abrir cenário','apply-scenario','outline small',id)}
  if(kind==='users'){title=roles[r.role]||'Usuário';meta=esc(r.email)}
  if(kind==='audit'||kind==='events'){title=kindLabels[r.action||r.kind]||r.action||r.kind;meta=esc(r.at?.slice(0,16).replace('T',' · '));type=(r.subject||r.contract_id||'').slice(0,8)}
  const initials=String(title||'').split(/[ ._@-]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  return '<article class="record-card resource-card"><div class="resource-top">'+(type?'<span class="resource-type">'+esc(type)+'</span>':'<span class="record-avatar" aria-hidden="true">'+esc(initials)+'</span>')+(r.status?pill(r.status):'')+'</div><h3>'+esc(title)+'</h3>'+(meta?'<div class="meta">'+meta+'</div>':'')+(actions?'<div class="actions">'+actions+'</div>':'')+'</article>';
 }).join('');
 let pager=total>1?'<div class="card-pager" aria-label="Páginas de registros"><button data-act="card-page" data-id="'+kind+'" data-dir="-1" '+(page===0?'disabled':'')+'>Anterior</button><span>'+(page+1)+' de '+total+'</span><button data-act="card-page" data-id="'+kind+'" data-dir="1" '+(page===total-1?'disabled':'')+'>Próxima</button></div>':'';
 return wrap('<div class="cards">'+cards+'</div>'+pager);
}
const search=()=>'<input class="control search-field" id="search" type="search" placeholder="Buscar registros" aria-label="Buscar registros" value="'+esc(state.query)+'">';
function contracts(){return head('Operação','Assinaturas e planos','Gerencie o ciclo de vida e preserve as versões de preços.',search()+(allowed('platform','admin')?btn('Novo plano','new-plan','outline'):'')+(allowed('platform','admin','success','relationship')?btn('Novo assinante','new-subscriber','outline'):'')+(allowed('platform','admin','finance')?btn('Nova assinatura','new-contract','primary'):''))+
 panel('Contratos','Selecione um contrato para alterar seu estado',resourceCards('contracts'))+'<div class="spaced">'+panel('Planos','Preços e periodicidades versionados',resourceCards('plans'))+'</div>'}
function cohortControls(){return '<div class="toolbar" style="margin-bottom:12px"><select class="control" id="cohort-period" aria-label="Agrupamento"><option value="month">Mensal</option><option value="quarter" '+(state.filters.cohort==='quarter'?'selected':'')+'>Trimestral</option></select><select class="control" id="cohort-metric" aria-label="Métrica"><option value="retention">Clientes</option><option value="revenueRetention" '+(state.cohortMetric==='revenueRetention'?'selected':'')+'>Receita</option></select></div>'}
function success(){let a=state.data.analytics;return head('Customer Success','Sucesso do cliente','Priorize o acompanhamento por saúde e risco.',btn('Nova tarefa','new-task','primary'))+
 '<div class="kpis">'+kpi('Saúde média',Math.round(a.latest.health||0)+'/100','Base ativa','success','success')+kpi('Receita em risco',moneyC(a.riskRevenue),'Estimativa por regras','revenue','retention')+kpi('Prioridades',a.risk.filter(x=>x.risk>=55).length,'Risco ≥ 55%','retention','retention')+kpi('Base ativa',a.latest.active,'Assinantes','contracts','contracts')+'</div>'+
 '<div class="grid two">'+panel('Carteira prioritária','Selecione um cliente para investigar',riskCards(a.risk.slice(0,12)))+panel('Acompanhamentos','Tarefas e playbooks registrados',resourceCards('records',r=>['task','playbook','retention','contact'].includes(r.kind)),btn('Playbook','new-playbook','outline small'))+'</div>'}
function forecast(){let a=state.data.analytics;return head('Inteligência preditiva','Previsões','Projeções com avaliação temporal.',(available().some(n=>n[0]==='scenario')?btn('Simular cenário','nav','primary','data-id="scenario"'):''))+
 '<div class="kpis">'+kpi('MRR atual',moneyC(a.latest.mrr),'Último mês','revenue','revenue')+kpi('Em 3 meses',moneyC(a.forecast[2]?.value),'Projeção','forecast','scenario')+kpi('Em 12 meses',moneyC(a.forecast[11]?.value),'Projeção','forecast','scenario')+kpi('Erro médio',a.mae==null?'—':moneyC(a.mae),'Média móvel · 1 mês','reports','reports')+'</div>'+
 panel('Receita projetada',a.model.name,lineChart(a.forecast,'value',moneyC))+'<div class="grid two spaced">'+panel('Faixa de incerteza','Faixa heurística, ampliada por horizonte',bars(a.forecast.filter(x=>[1,3,6,12].includes(x.step)).map(x=>({name:x.step+' mês(es)',mrr:x.high-x.low})),moneyC))+panel('Avaliação de modelos','Separação temporal, quando disponível',evaluation())+'</div><div class="spaced">'+panel('Validação por horizonte','Erro absoluto médio em janelas temporais reservadas',forecastValidation())+'</div>'}
function forecastValidation(){let rs=state.data.analytics.forecastEvaluation||[];return '<div class="stack">'+rs.map(r=>'<article class="record-card"><h3>'+r.horizon+' mês(es)</h3><div class="meta">Amostras: '+r.samples+' · Erro linear: '+(r.linearMae==null?'—':esc(moneyC(r.linearMae)))+' · Referência: '+(r.baselineMae==null?'—':esc(moneyC(r.baselineMae)))+'</div></article>').join('')+'</div>'}
function evaluation(){let e=state.data.evaluation;if(!e?.available)return '<div class="notice">Avaliação disponível aos perfis de análise e engenharia, com histórico suficiente.</div>';return '<div class="stack">'+e.models.map(m=>'<div class="record-card"><h3>'+esc(m.name)+'</h3><div class="meta">Precisão '+pct(m.precision*100)+' · Recall '+pct(m.recall*100)+' · F1 '+pct(m.f1*100)+'</div><div class="bar-track"><div class="bar-fill" style="width:'+m.f1*100+'%"></div></div><div class="meta">VP '+m.tp+' · VN '+m.tn+' · FP '+m.fp+' · FN '+m.fn+' · Brier '+m.brier.toFixed(3)+'</div></div>').join('')+'<p class="muted">Treino: '+e.train+' · Teste: '+e.test+' · Corte: '+esc(e.cutoff)+'</p></div>'}
const scenarioFields=[['price','Variação de preço',-30,50,0],['growth','Novos assinantes',-50,100,5],['churn','Churn mensal',0,30,4],['expansion','Expansão mensal',0,20,2],['recovery','Recuperação de perdas',0,100,10],['defaultRate','Inadimplência',0,50,3]];
function scenario(){let l=state.data.analytics.latest,vals=state.scenarioInputs||Object.fromEntries(scenarioFields.map(([k,,, ,v])=>[k,v]));state.scenarioInputs=vals;
 return head('Planejamento','Simulador financeiro','Ajuste hipóteses e compare a projeção com a receita atual.',btn('Salvar cenário','save-scenario','primary'))+
 '<div class="grid wide">'+panel('Hipóteses','Os resultados são recalculados na API',select('Cenário','preset',[['Personalizado','Personalizado'],['Conservador','Conservador'],['Otimista','Otimista'],['Pessimista','Pessimista']],state.preset||'Personalizado')+scenarioFields.map(([k,label,min,max])=>'<div class="slider-row"><label for="s-'+k+'">'+label+' <b id="v-'+k+'">'+vals[k]+'%</b></label><input id="s-'+k+'" data-slider="'+k+'" type="range" min="'+min+'" max="'+max+'" value="'+vals[k]+'"></div>').join(''))+
 panel('Projeção do cenário','Base atual '+moneyC(l.mrr),'<div id="scenario-result">'+(state.scenario?lineChart(state.scenario,'mrr',moneyC):'<div class="empty">Calculando cenário…</div>')+'</div>')+'</div><div class="spaced">'+panel('Cenários salvos','Abra uma hipótese existente',resourceCards('records',r=>r.kind==='scenario'))+'</div>'}
function dataPage(){return head('Dados e qualidade','Engenharia de dados','Importe lotes, acompanhe a linhagem e consulte a avaliação temporal.',allowed('platform','admin','engineer')?btn('Verificar qualidade','quality','outline')+btn('Importar lote','import','primary'):'')+
 '<div class="kpis">'+kpi('Meses históricos',state.data.analytics.series.length,'Camada dimensional','data','forecast')+kpi('Lotes',(state.resources.records||[]).filter(r=>r.kind==='batch').length,'Processamentos','reports','data')+kpi('Base ativa',state.data.analytics.latest.active,'Último mês','success','contracts')+kpi('Modelos',4,'Referência e avaliações','forecast','forecast')+'</div>'+
 '<div class="grid two">'+panel('Lotes processados','Chave e checksum evitam duplicidades',resourceCards('records',r=>r.kind==='batch'))+panel('Avaliação temporal','Resultados medidos no histórico reservado',evaluation())+'</div><div class="spaced">'+panel('Catálogo semântico','Fórmulas e origem dos indicadores',metricCatalog())+'</div>'}
const definitions=[['MRR','Soma do valor contratado dividido pelos meses do plano ativo.'],['ARR','MRR × 12.'],['Churn','Cancelamentos da base inicial ÷ base inicial.'],['Retenção','Clientes da base inicial ainda ativos ÷ base inicial.'],['ARPU','MRR ÷ assinantes ativos.'],['NRR','(MRR inicial − perdas − contrações + expansões) ÷ MRR inicial.'],['GRR','(MRR inicial − perdas − contrações) ÷ MRR inicial.'],['Health Score','Pontuação comportamental de 0 a 100.'],['Previsão','Tendência linear dos últimos seis meses.'],['Recebido','Soma dos pagamentos registrados no mês.']];
function metricCatalog(){return '<div class="metric-list">'+definitions.map(([n,d])=>'<details><summary>'+esc(n)+'</summary><p>'+esc(d)+'</p></details>').join('')+'</div>'}
const reportNames=['Receita recorrente','Executivo mensal','Assinaturas','Cancelamentos','Retenção','Coortes','Inadimplência','Recuperação financeira','Renovações','Desempenho dos planos','Health Score','Previsão de receita','Avaliação de modelos','Qualidade dos dados'];
function reports(){return head('Exportações','Relatórios','Selecione um relatório e exporte os dados do seu perfil.')+
 '<div class="grid wide">'+panel('Biblioteca de relatórios','Escolha o conteúdo da exportação', '<div class="cards report-grid">'+reportNames.map(n=>'<button class="record-card report-choice '+(state.selectedReport===n?'selected':'')+'" aria-pressed="'+(state.selectedReport===n)+'" data-act="report-select" data-id="'+esc(n)+'"><h3>'+esc(n)+'</h3>'+(state.selectedReport===n?'<span class="choice-mark">✓</span>':'')+'</button>').join('')+'</div>')+
 panel('Exportar relatório',state.selectedReport,'<div class="export-grid">'+['PDF','Excel','CSV','PNG','JSON'].map(n=>btn('Exportar '+n,'export','outline','data-id="'+n+'"')).join('')+'</div>')+'</div>'}
function copilot(){return head('Assistente analítico','Copiloto de BI','Consultas locais aos indicadores do ambiente selecionado.')+
 panel('Pergunte sobre seus dados','Respostas calculadas a partir do mesmo catálogo dos painéis','<div class="toolbar">'+['Qual foi o churn?','Quanto é o MRR?','Qual plano tem mais receita?','Qual a previsão?','Quanta receita está em risco?'].map(q=>btn(esc(q),'ask','outline small','data-id="'+esc(q)+'"')).join('')+'</div><div class="chat-log" id="chat-log">'+state.chat.map(m=>'<div class="bubble '+(m.user?'user':'')+'">'+esc(m.text)+'</div>').join('')+'</div><form id="chat-form" class="inline-form"><input class="control" name="question" placeholder="Pergunte sobre receita ou retenção" required><button class="btn primary">Consultar</button></form>')}
function answer(q){let a=state.data.analytics,l=a.latest,s=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let text;
 if(/risco|perigo/.test(s))text=allowed('platform','admin','success','relationship','analyst')?'Receita em risco estimada em '+moneyC(a.riskRevenue)+'. Soma do MRR dos clientes com risco ≥ 55% segundo as regras.':'Seu perfil não permite consultar risco individual.';
 else if(/churn|cancel/.test(s))text='Churn de '+pct(l.churnRate)+'. Foram '+l.churnCount+' cancelamentos de uma base inicial de '+l.base+'.';
 else if(/plano/.test(s))text=a.breakdowns.plan[0]?'Maior receita por plano, '+a.breakdowns.plan[0].name+' com '+moneyC(a.breakdowns.plan[0].mrr)+'.':'Sem dados de planos.';
 else if(/previs|projec|futuro/.test(s))text='A projeção de 3 meses é '+moneyC(a.forecast[2].value)+', pela tendência linear dos últimos seis meses.';
 else if(/mrr|receita|arr/.test(s))text='MRR de '+moneyC(l.mrr)+' e ARR de '+moneyC(l.arr)+'. ARR = MRR × 12.';
 else text='Não há dados suficientes para responder a essa pergunta. Consulte MRR, churn, planos ou previsão.';
 state.chat.push({user:true,text:q},{text:text+'\nFonte: fatos mensais · '+month(l.month)+' · '+state.data.company.name});render();$('#chat-log')?.scrollTo(0,99999)
}
function embed(){return head('Integração','BI incorporado','Crie acessos temporários e revogue-os quando necessário.',btn('Gerar acesso','new-embed','primary'))+
 '<div class="grid two">'+panel('Acessos emitidos','Tokens de leitura com validade de uma hora',resourceCards('records',r=>r.kind==='embed'))+panel('Portais incorporados','Cada empresa possui dados independentes','<div class="stack">'+btn('Portal academia','embed-portal','outline','data-id="fit"')+btn('Portal software','embed-portal','outline','data-id="soft"')+'<div class="notice">O portal incorporado usa um token temporário de leitura emitido para a empresa selecionada.</div></div>')+'</div>'}
function settings(){return head('Administração','Configurações','Gerencie acesso, planos e parâmetros da empresa.',btn('Novo usuário','new-user','primary')+(allowed('platform')?btn('Nova empresa','new-company','outline'):''))+
 '<div class="grid two">'+panel('Empresa','Configurações financeiras','<form id="settings-form">'+field('Meta mensal','goal',state.data.company.settings.goal||0,'number','min="0"')+field('Investimento mensal em aquisição','acquisitionSpend',state.data.company.settings.acquisitionSpend||0,'number','min="0"')+select('Moeda','currency',[['BRL','Real'],['USD','Dólar'],['EUR','Euro']],state.data.company.settings.currency||'BRL')+field('Régua de recuperação em dias','dunningDays',(state.data.company.settings.dunningDays||[1,3,7,15,30]).join(','))+field('Pesos de saúde (separados por vírgula)','weights',(state.data.company.settings.weights||[25,20,20,15,10,10]).join(','))+'<button class="btn primary">Salvar configurações</button></form>')+
 panel('Usuários','Acesso por perfil',resourceCards('users'))+'</div><div class="spaced">'+panel('Histórico de atividades','Ações registradas no servidor',resourceCards('audit'))+'</div>'}
function portal(){let cs=state.data.portal||[];return head('Portal do assinante','Minha assinatura','Consulte e administre seu contrato.',btn('Abrir atendimento','new-support','primary')+btn('Avaliar atendimento','new-satisfaction','outline'))+
 (cs.length?'<div class="cards">'+cs.map(c=>'<article class="record-card"><h3>'+esc(c.plan_name)+'</h3>'+pill(c.status)+'<div class="meta">'+moneyC(c.price_cents)+' · '+c.months+' mês(es)</div><div class="meta">Renovação '+esc(c.renewal)+'</div><div class="actions">'+btn('Gerenciar','contract-detail','outline small','data-id="'+esc(c.id)+'"')+'</div></article>').join('')+'</div>':'<div class="empty">Nenhuma assinatura vinculada.</div>')+
 '<div class="spaced">'+panel('Histórico de faturas','Pagamentos simulados',resourceCards('invoices'))+'</div><div class="spaced">'+panel('Atendimentos','Registre sua solicitação',resourceCards('records'))+'</div>'}
function pageContent(){return ({overview,revenue,contracts,retention,success,forecast,scenario,data:dataPage,reports,copilot,embed,settings,portal}[state.page]||overview)()}
function render(){if(state.view==='landing')app.innerHTML=landing();else if(state.view==='login')app.innerHTML=login();else if(state.view==='app'&&state.data)app.innerHTML=shell();else app.innerHTML='<div class="section"><div class="notice">Carregando Diacronia…</div></div>'}
function closeModal(){modalRoot.innerHTML='';document.body.style.overflow='';modalFocus?.focus?.()}
let modalFocus=null,modalHandler=null;
function modal(title,body,handler=null,submit='Salvar'){
 modalFocus=document.activeElement;modalHandler=handler;document.body.style.overflow='hidden';
 modalRoot.innerHTML='<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">'+esc(title)+'</h2><button class="icon-btn" data-act="close" aria-label="Fechar">'+icon('close')+'</button></div><form id="modal-form">'+body+'<div class="error" id="modal-error" role="alert"></div><div class="actions">'+btn(handler?'Cancelar':'Fechar','close','outline')+(handler?'<button class="btn primary" type="submit">'+esc(submit)+'</button>':'')+'</div></form></section></div>';
 modalRoot.querySelector('input,select,textarea,button')?.focus()
}
const opts=(k,label)=> (state.resources[k]||[]).map(r=>[r.id,label(r)]);
const action=async(type,data)=>api('/api/action',{type,data});
async function mutate(type,data){let result=await action(type,data);closeModal();toast('Alteração registrada.');await load();return result}
async function ensure(k){await resources(k)}
async function openForm(act,id){
 if(act==='new-plan'||act==='plan-edit'){
  let p=(state.resources.plans||[]).find(x=>x.id===id)||{};
  modal(p.id?'Nova versão do plano':'Novo plano',field('Nome','name',p.name||'','text','required')+select('Periodicidade','months',[[1,'Mensal'],[3,'Trimestral'],[6,'Semestral'],[12,'Anual']],p.months||1)+field('Preço total do ciclo','price',p.price_cents?p.price_cents/100:'','number','min="0" step="0.01" required')+(p.id?'<p class="notice">A versão anterior será preservada nos contratos existentes.</p>':''),d=>mutate('plan',{...d,id:p.id}))
 }else if(act==='new-subscriber'){
  modal('Novo assinante',field('Nome','name','','text','required')+field('E-mail','email','','email','required')+select('Segmento','segment',['Pequena','Média','Grande'].map(x=>[x,x]),'Média')+field('Canal de aquisição','channel','Orgânico')+field('Campanha','campaign','Direto')+field('Região','region','Nordeste')+field('Responsável','owner','Equipe Norte'),d=>mutate('subscriber',d))
 }else if(act==='new-contract'){
  await ensure(['subscribers','plans']);modal('Nova assinatura',select('Assinante','subscriber_id',opts('subscribers',r=>r.name))+select('Plano','plan_id',opts('plans',r=>r.name+' · '+r.months+' mês(es)').filter(([id])=>state.resources.plans.find(p=>p.id===id)?.active)),d=>mutate('contract',d),'Ativar assinatura')
 }else if(act==='contract-detail'){
  if(!state.resources.contracts&&!state.data.portal)await ensure(['contracts']);await ensure(['plans']);
  let c=[...(state.resources.contracts||[]),...(state.data.portal||[])].find(x=>x.id===id);if(!c)return toast('Contrato não encontrado.');
  modal('Gerenciar assinatura','<div class="notice">Plano atual · '+esc(c.plan_name)+'<br>'+esc(moneyC(c.price_cents))+' · '+esc(status(c.status))+'</div><div class="spaced">'+select('Operação','operation',[['renew','Simular renovação'],['upgrade','Upgrade'],['downgrade','Downgrade'],['pause','Pausar'],['reactivate','Reativar'],['schedule','Cancelar ao fim do ciclo'],['cancel','Cancelar agora']])+select('Novo plano para alteração','plan_id',opts('plans',r=>r.name+' · '+r.months+' mês(es)').filter(([id])=>state.resources.plans.find(p=>p.id===id)?.active))+field('Motivo','reason','')+'</div>',d=>mutate('contract',{...d,id}),'Confirmar operação')
 }else if(act==='payment-detail'||act==='new-payment'){
  await ensure(['invoices']);let rows=state.resources.invoices||[];
  if(!rows.length)return toast('Nenhuma fatura disponível.');
  modal('Simular pagamento',select('Fatura','id',rows.map(r=>[r.id,r.name+' · '+moneyC(r.amount_cents)]),id||rows[0].id)+select('Resultado','operation',[['approve','Aprovado'],['decline','Recusado'],['review','Em análise'],['expired','Expirado'],['partial','Pagamento parcial'],['refund','Estorno']])+'<div class="notice">Nenhuma movimentação financeira real será realizada.</div>',d=>mutate('payment',d),'Registrar simulação')
 }else if(act==='subscriber-detail'||act==='risk'){
  if(!state.resources.subscribers&&allowed('platform','admin','executive','success','relationship','analyst'))await ensure(['subscribers']);
  let s=(state.resources.subscribers||[]).find(x=>x.id===id),r=state.data.analytics?.risk?.find(x=>x.subscriber_id===id);
  if(!s&&!r)return toast('Ficha indisponível para este perfil.');
  modal(s?.name||r.name,'<div class="stack"><div class="notice">'+esc(s?.email||'Assinante')+'<br>'+esc(s?.campaign||r?.campaign||'')+' · '+esc(s?.segment||'')+'</div>'+(r?'<div class="record-card"><h3>Saúde '+r.health+'/100</h3><div class="bar-track"><div class="bar-fill" style="width:'+r.health+'%"></div></div><p>Risco estimado por regras · '+r.risk+'%</p><p>'+esc(r.plan_name)+' · '+esc(moneyC(r.mrr_cents))+'</p></div>':'')+'</div>',allowed('platform','admin','success','relationship')?d=>mutate('record',{kind:'task',title:'Acompanhar '+(s?.name||r.name),data:{subscriber_id:id,due:new Date().toISOString().slice(0,10)}}):null,'Criar acompanhamento')
 }else if(['new-task','new-playbook','new-support','new-satisfaction','record-edit'].includes(act)){
  let old=(state.resources.records||[]).find(x=>x.id===id),kind=old?.kind||({'new-task':'task','new-playbook':'playbook','new-support':'support','new-satisfaction':'satisfaction'}[act]||'task');
  if(allowed('platform','admin','success','relationship'))await ensure(['subscribers']);
  modal(old?'Editar registro':kind==='support'?'Abrir atendimento':kind==='satisfaction'?'Avaliar atendimento':kind==='playbook'?'Novo playbook':'Nova tarefa',field('Título','title',old?.title||'','text','required')+select('Situação','status',[['Pendente','Pendente'],['Em andamento','Em andamento'],['Concluída','Concluída']],old?.status||'Pendente')+(kind!=='support'&&kind!=='satisfaction'&&state.resources.subscribers?.length?select('Assinante','subscriber_id',[['','Selecionar'],...opts('subscribers',r=>r.name)],old?.data?.subscriber_id||''):'')+field('Prazo','due',old?.data?.due||'','date')+field('Responsável ou observações','notes',old?.data?.notes||'')+(kind==='playbook'?field('Etapas (separadas por vírgula)','steps',old?.data?.steps||'Contato, Diagnóstico, Retorno'):'')+(kind==='satisfaction'?field('Nota de 0 a 10','score','8','number','min="0" max="10" required'):''),d=>mutate('record',{id:old?.id,kind,title:d.title,status:d.status,data:{...old?.data,...d}}))
 }else if(act==='new-user'){
  await ensure(['subscribers']);modal('Novo usuário',field('E-mail','email','','email','required')+field('Senha','password','','password','minlength="10" required')+select('Perfil','role',Object.entries(roles).filter(([k])=>k!=='platform'))+select('Assinante vinculado (perfil assinante)','subscriber_id',[['','Selecionar'],...opts('subscribers',r=>r.name)]),d=>mutate('user',d))
 }else if(act==='new-company'){
  modal('Nova empresa',field('Nome','name','','text','required')+field('Setor','sector','','text','required'),async d=>{let r=await action('company',d);closeModal();state.company=r.id;sessionStorage.setItem('dia-company',r.id);await load();toast('Empresa criada. Cadastre o administrador e os planos.')})
 }else if(act==='new-embed'){
  modal('Gerar acesso de leitura',field('Nome do portal','title','Portal '+state.data.company.name,'text','required'),async d=>{let r=await action('embed',d);closeModal();await load();showEmbed(r.token,d.title)},'Gerar token')
 }else if(act==='revoke-embed'){
  modal('Revogar acesso','<p>O portal deixará de consultar os dados imediatamente.</p>',async()=>mutate('embed',{revoke:id}),'Revogar')
 }
}
function printReceipt(r){let el=document.createElement('section');el.className='report-print';el.innerHTML=logo()+'<h1>Comprovante</h1><p>'+esc(state.data.company.name)+'</p><p>Assinante · '+esc(r.name)+'</p><p>Fatura · '+esc(r.id)+'</p><p>Valor · '+esc(moneyC(r.amount_cents))+'</p><p>Pago · '+esc(moneyC(r.paid_cents))+'</p><p>Situação · '+esc(status(r.status))+'</p><p>Vencimento · '+esc(r.due)+'</p><p>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</p>';document.body.append(el);window.print();setTimeout(()=>el.remove(),1000)}
function showEmbed(token,title){let link=location.origin+'/#embed/'+token;modal('Acesso de '+title,'<p class="notice">Válido por uma hora. O link concede acesso somente de leitura aos indicadores desta empresa.</p>'+field('Link do portal','link',link,'text','readonly')+'<a class="btn outline full" href="'+esc(link)+'" target="_blank" rel="noopener">Abrir portal de teste</a>')}
async function embedPortal(company){
 if(!allowed('platform')&&state.data.company.id!==company)return toast('Selecione a empresa correspondente com o perfil proprietário.');
 let prev=state.company;try{state.company=company;let r=await action('embed',{title:'Portal '+(companies[company]||company)});showEmbed(r.token,companies[company]||company)}finally{state.company=prev}
}
function importModal(){
 modal('Importar lote','<div class="field"><label for="import-file">CSV, JSON ou Excel (.xlsx)</label><input id="import-file" type="file" accept=".csv,.json,.xlsx" required></div>'+select('Conjunto de dados','dataset',[['subscribers','Assinantes'],['facts','Fatos mensais'],['invoices','Faturas']])+field('Identificador do lote','key','','text','required')+'<div class="notice">Até 75 registros por lote. Assinantes exigem name e email. Fatos e faturas usam identificadores existentes e valores em centavos. Repetir o lote evita duplicação.</div>',async d=>{
  let f=$('#import-file').files[0];if(!f)throw Error('Selecione um arquivo.');if(f.size>1000000)throw Error('Arquivo muito grande.');
  let rows=f.name.endsWith('.xlsx')?await readXlsx(f):f.name.endsWith('.json')?JSON.parse(await f.text()):parseCSV(await f.text());
  let r=await action('pipeline',{key:d.key,dataset:d.dataset,rows});closeModal();await load();toast(r.duplicate?'Lote já processado, sem duplicação.':r.count+' registros processados.')
 },'Processar lote')
}
let simTimer,simSeq=0;
function scheduleSim(){clearTimeout(simTimer);simTimer=setTimeout(async()=>{let n=++simSeq;try{let r=await api('/api/simulate',state.scenarioInputs);if(n!==simSeq)return;state.scenario=r;if($('#scenario-result'))$('#scenario-result').innerHTML=lineChart(r,'mrr',moneyC)}catch(e){toast(e.message)}},150)}
async function exportReport(format){
 let a=state.data.analytics,l=a.latest,n=state.selectedReport,rows;
 if(n==='Coortes')rows=a.cohorts.flatMap(c=>c.cells.map((v,i)=>({coorte:c.month,mes:i+1,retencao:v.retention,receita:v.revenue/100})));
 else if(n==='Previsão de receita')rows=a.forecast.map(v=>({mes:v.step,previsto:v.value/100,minimo:v.low/100,maximo:v.high/100}));
 else if(n==='Avaliação de modelos')rows=state.data.evaluation?.models||[];
 else if(n==='Health Score')rows=a.risk||[];
 else if(n==='Assinaturas'||n==='Renovações'){await ensure(['contracts']);rows=state.resources.contracts||[]}
 else if(n==='Inadimplência'||n==='Recuperação financeira'){await ensure(['invoices']);rows=state.resources.invoices||[]}
 else if(n==='Cancelamentos'){await ensure(['events']);rows=(state.resources.events||[]).filter(e=>e.kind==='churn').map(e=>({data:e.at,contrato:e.contract_id,perda:-e.delta_cents/100}))}
 else if(n==='Qualidade dos dados'){await ensure(['records']);rows=(state.resources.records||[]).filter(r=>r.kind==='batch').map(r=>({lote:r.title,situacao:r.status,...r.data}))}
 else if(n==='Recuperação financeira'){await ensure(['events']);rows=(state.resources.events||[]).filter(e=>e.kind==='payment_paid').map(e=>({data:e.at,contrato:e.contract_id,...JSON.parse(e.details||'{}')}))}
 else if(n==='Inadimplência'){await ensure(['invoices']);rows=(state.resources.invoices||[]).filter(i=>['overdue','declined','expired','partial'].includes(i.status))}
 else if(n==='Desempenho dos planos')rows=a.breakdowns.plan.map(x=>({...x,mrr:x.mrr/100}));
 else rows=a.series.map(s=>({mes:s.month,mrr:s.mrr/100,arr:s.arr/100,ativos:s.active,churn:s.churnRate,perdas:s.lost/100,recebido:s.paid/100}));
 if(!rows.length)return toast('Sem dados disponíveis para este relatório e perfil.');
 let name='Diacronia-'+n.replaceAll(' ','-');
 if(format==='CSV')download(name+'.csv',new Blob(['\uFEFF'+csv(rows)],{type:'text/csv;charset=utf-8'}));
 if(format==='Excel')download(name+'.xlsx',xlsx(rows));
 if(format==='JSON')download(name+'.json',new Blob([JSON.stringify({company:state.data.company.name,report:n,rows},null,2)],{type:'application/json'}));
 if(format==='PDF'){
  let el=document.createElement('section');el.className='report-print';el.innerHTML=logo()+'<h1>'+esc(n)+'</h1><p>'+esc(state.data.company.name)+ '</p>'+rows.map(r=>'<p>'+Object.entries(r).map(([k,v])=>esc(k)+': '+esc(v)).join(' · ')+'</p>').join('')+'<p>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</p>';document.body.append(el);window.print();setTimeout(()=>el.remove(),1000)
 }
 if(format==='PNG'){
  let canvas=document.createElement('canvas');canvas.width=1400;canvas.height=820;let c=canvas.getContext('2d');c.fillStyle='#f2f4e9';c.fillRect(0,0,1400,820);c.fillStyle='#142e25';c.font='bold 44px sans-serif';c.fillText('Diacronia · '+n,60,75);c.font='24px sans-serif';c.fillText(state.data.company.name,60,120);
  let vals=rows.slice(-12).map(r=>Number(r.mrr??r.previsto??r.retencao??r.f1??r.health??r.count??0)),max=Math.max(...vals,1);vals.forEach((v,i)=>{let w=1000/vals.length,h=500*v/max;c.fillStyle=i===vals.length-1?'#f064a6':'#326549';c.fillRect(100+i*w,700-h,w*.75,h)});c.fillStyle='#53645a';c.fillText('Desenvolvido por LMX Soluções Digitais/Segundo Almeida',60,780);canvas.toBlob(b=>download(name+'.png',b))
 }
}
async function embedded(token){state.view='embedded';app.innerHTML='<div class="section"><div class="notice">Carregando portal…</div></div>';try{let r=await fetch(API+'/api/embed',{headers:{Authorization:'Bearer '+token}}),a=await r.json();if(!r.ok)throw Error(a.error);app.innerHTML='<header class="site-header"><div class="site-nav">'+logo()+'<span class="pill">BI incorporado</span></div></header><main class="section"><div class="eyebrow">Portal de leitura</div><h1>Inteligência de receita</h1><div class="spaced">'+panel('Receita mensal','Dados do portal autorizado',lineChart(a.series.slice(-12),'mrr',money))+ '</div><div class="spaced">'+panel('Receita por plano','Base ativa',donut(a.breakdowns.plan))+'</div></main>'+footer()}catch(e){app.innerHTML='<div class="section"><div class="notice">'+esc(e.message)+'</div></div>'}}
document.addEventListener('click',async e=>{
 let point=e.target.closest('[data-point]');if(point){let tip=point.closest('.chart-wrap')?.querySelector('.chart-tip');if(tip)tip.textContent=point.dataset.tip}
 let el=e.target.closest('[data-act]');if(!el)return;e.preventDefault();let act=el.dataset.act,id=el.dataset.id;
 try{
  if(act==='landing-topic'){
   const tabs=[...document.querySelectorAll('.topic-tabs [role=tab]')];
   tabs.forEach(t=>{let active=t.dataset.id===id;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1});
   const panel=$('#topic-panel');panel.innerHTML=topicContent(Number(id));panel.setAttribute('aria-labelledby','topic-'+id);
  }
  else if(act==='card-page'){
   cardPages[id]=(cardPages[id]||0)+Number(el.dataset.dir);
   const holder=document.querySelector('[data-card-set="'+id+'"]');
   if(holder){holder.outerHTML=resourceCards(id,cardFilters[id]);const next=document.querySelector('[data-card-set="'+id+'"]');next?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});next?.scrollIntoView({block:'nearest'})}
  }
  else if(act==='home'){state.view='landing';history.replaceState(null,'',location.pathname);render()}
  else if(act==='login'){state.view='login';history.replaceState(null,'','#login');render();window.scrollTo(0,0)}
  else if(act==='role'){state.role=id;selectRole()}
  else if(act==='nav'||act==='kpi'){
   if(id==='invoices'){state.page='revenue';await loadPage();return}
   if(available().some(x=>x[0]===id)){if($('.workspace'))$('.workspace').classList.remove('nav-open');if(id==='scenario'){state.page=id;render();await loadPage();scheduleSim()}else await go(id)}
   else toast('Área indisponível para este perfil.');
  }
  else if(act==='retry-load'){await load().catch(showLoadError)}
  else if(act==='menu')$('.workspace')?.classList.toggle('nav-open');
  else if(act==='logout'){try{await api('/api/logout',{})}catch{}sessionStorage.removeItem('dia-token');sessionStorage.removeItem('dia-company');state.token='';state.company='';state.data=null;state.chat=[];state.view='landing';state.page='overview';history.replaceState(null,'',location.pathname);render()}
  else if(act==='close')closeModal();
  else if(act==='new-task'||act==='new-playbook'||act==='new-support'||act==='new-satisfaction'||act==='record-edit'||act==='new-plan'||act==='plan-edit'||act==='new-subscriber'||act==='new-contract'||act==='contract-detail'||act==='payment-detail'||act==='new-payment'||act==='subscriber-detail'||act==='risk'||act==='new-user'||act==='new-company'||act==='new-embed'||act==='revoke-embed')await openForm(act,id);
  else if(act==='movement-detail'){let m=state.data.analytics.latest.month;if(!m)return toast('Sem dados.');let rows=await api('/api/movement?kind='+encodeURIComponent(id)+'&month='+m);modal('Contratos da movimentação',rows.length?'<div class="stack">'+rows.map(r=>'<article class="record-card"><h3>'+esc(r.name)+'</h3><div class="meta">'+esc(moneyC(r.delta_cents))+' · '+esc(r.at.slice(0,10))+'</div></article>').join('')+'</div>':'<div class="empty">Nenhum evento registrado neste mês.</div>')}
  else if(act==='receipt'){let r=(state.resources.invoices||[]).find(x=>x.id===id);if(!r)return toast('Fatura indisponível.');printReceipt(r)}
  else if(act==='quality'){let r=await api('/api/quality',{});toast(r.duplicate?'Verificação já executada hoje.':'Qualidade verificada · '+r.total+' fatos.');await load()}
  else if(act==='import')importModal();
  else if(act==='report-select'){state.selectedReport=id;render()}
  else if(act==='export')await exportReport(id);
  else if(act==='ask')answer(id);
  else if(act==='save-scenario')modal('Salvar cenário',field('Nome','title','Cenário personalizado','text','required'),d=>mutate('record',{kind:'scenario',title:d.title,status:'Salvo',data:state.scenarioInputs}));
  else if(act==='apply-scenario'){let r=state.resources.records.find(x=>x.id===id);if(r){state.scenarioInputs={...state.scenarioInputs,...r.data};state.preset='Personalizado';render();scheduleSim()}}
  else if(act==='embed-portal')await embedPortal(id);
 }catch(err){toast(err.message||'Não foi possível concluir.')}
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('.topic-tabs [role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();let tabs=[...document.querySelectorAll('.topic-tabs [role=tab]')],i=tabs.indexOf(e.target);
  let n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  tabs[n].click();tabs[n].focus();return;
 }
 if(e.key==='Escape'){if(modalRoot.firstChild)closeModal();else $('.workspace')?.classList.remove('nav-open')}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-point]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 if(e.key==='Tab'&&modalRoot.firstChild){let f=[...modalRoot.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled),first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();let f=e.target,d=Object.fromEntries(new FormData(f)),submit=f.querySelector('[type=submit],button:not([data-act])');if(submit)submit.disabled=true;
 try{
  if(f.id==='login-form'){
   let status=$('#login-status');$('#login-error').textContent='';status.textContent='Validando acesso à plataforma…';if(submit)submit.textContent='Acessando…';
   let r=await api('/api/login',d,false);status.textContent='Acesso validado. Preparando seu painel…';state.token=r.token;state.company=r.user.company_id;sessionStorage.setItem('dia-token',r.token);sessionStorage.setItem('dia-company',state.company);state.page=r.user.role==='subscriber'?'portal':'overview';history.replaceState(null,'','#app/'+state.page);
   app.innerHTML='<main class="initial-brand">'+logo()+'<p role="status">Acesso validado. Carregando indicadores…</p><button class="btn outline" data-act="retry-load">Tentar novamente</button></main>';
   try{await load()}catch(err){showLoadError(err)}
  }
  else if(f.id==='modal-form'&&modalHandler){await modalHandler(d)}
  else if(f.id==='settings-form'){await mutate('settings',{...d,weights:d.weights.split(',').map(Number)})}
  else if(f.id==='chat-form'){answer(d.question);f.reset()}
 }catch(err){let target=f.id==='login-form'?$('#login-error'):f.id==='modal-form'?$('#modal-error'):null;if(target){target.textContent=err.name==='TimeoutError'?'A conexão demorou mais que o esperado. Tente novamente.':err.message;let st=$('#login-status');if(st)st.textContent=''}else toast(err.message)}
 finally{if(submit){submit.disabled=false;if(f.id==='login-form')submit.textContent='Acessar painel'}}
});
document.addEventListener('change',async e=>{
 let el=e.target;try{
  if(el.id==='demo-company'){state.demoCompany=el.value;selectRole()}
  else if(el.id==='company-select'){state.company=el.value;sessionStorage.setItem('dia-company',state.company);state.filters={};state.chat=[];state.data=null;state.resources={};state.view='loading';app.innerHTML='<main class="initial-brand">'+logo()+'<p role="status">Carregando empresa…</p></main>';try{await load()}catch(err){showLoadError(err)}}
  else if(el.id==='range'){state.range=Number(el.value);render()}
  else if(el.id==='segment-filter'){state.filters.segment=el.value;await load()}
  else if(el.id==='plan-filter'){state.filters.plan=el.value;await load()}
  else if(el.id==='campaign-filter'){state.filters.campaign=el.value;await load()}
  else if(el.id==='cohort-period'){state.filters.cohort=el.value;await load()}
  else if(el.id==='cohort-metric'){state.cohortMetric=el.value;render()}
  else if(el.name==='preset'){
   let presets={Conservador:[0,3,5,1,5,3],Otimista:[3,10,2,4,20,1],Pessimista:[-2,0,9,0,0,9],Personalizado:[0,5,4,2,10,3]};state.preset=el.value;state.scenarioInputs=Object.fromEntries(scenarioFields.map(([k],i)=>[k,presets[el.value][i]]));render();scheduleSim()
  }
 }catch(err){toast(err.message)}
});
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.dataset.slider){let k=el.dataset.slider;state.scenarioInputs[k]=Number(el.value);$('#v-'+k).textContent=el.value+'%';state.preset='Personalizado';let s=$('[name=preset]');if(s)s.value='Personalizado';scheduleSim()}
 if(el.id==='search'){
  state.query=el.value;for(let k in cardPages)delete cardPages[k];let pos=el.selectionStart;$('.content').innerHTML=pageContent();let next=$('#search');next?.focus();try{next?.setSelectionRange(pos,pos)}catch{}
 }
});
function showLoadError(err){
 if(!state.token){state.view='login';history.replaceState(null,'','#login');render();return}
 app.innerHTML='<main class="initial-brand">'+logo()+'<h1>Não foi possível carregar o painel</h1><p role="alert">'+esc(err.name==='TimeoutError'?'A conexão demorou mais que o esperado.':err.message||'Verifique sua conexão.')+'</p><div class="toolbar">'+btn('Tentar novamente','retry-load','primary')+btn('Voltar ao acesso','logout','outline')+'</div></main>';
}
async function boot(){
 let hash=location.hash;if(hash.startsWith('#embed/'))return embedded(hash.slice(7));
 if(state.token){state.page=hash.startsWith('#app/')?hash.slice(5):'overview';
  app.innerHTML='<main class="initial-brand">'+logo()+'<p role="status">Restaurando seu painel…</p></main>';
  try{await load();return}catch(e){if(state.token){showLoadError(e);return}}
 }
 state.view=hash==='#login'?'login':'landing';render()
}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#embed/'))embedded(location.hash.slice(7));else if(location.hash==='#login'){state.view='login';render()}else if(location.hash.startsWith('#app/')&&state.data)go(location.hash.slice(5))});
boot();

return {};
})();
})();
