const topics=[
 {label:'Receita recorrente',question:'Como a receita está evoluindo?',metrics:['MRR','ARR','Expansão'],text:'Compare a receita mensal normalizada, a receita anualizada e os movimentos por plano.',bars:[35,49,43,62,71,84]},
 {label:'Retenção',question:'Onde a base está perdendo clientes?',metrics:['Churn','Coortes','Saúde'],text:'Observe a permanência dos grupos de entrada e investigue os clientes prioritários.',bars:[88,79,73,68,63,59]},
 {label:'Previsão',question:'O que muda com novas hipóteses?',metrics:['Projeção','Cenário','Horizonte'],text:'Ajuste preço, crescimento e churn para comparar projeções ao longo de 12 meses.',bars:[32,39,51,58,69,81]}
];
export function topicContent(index){
 const t=topics[index]||topics[0];
 return '<div class="board-label">'+t.label+'</div><h3>'+t.question+'</h3>'+
 '<div class="example-chart" aria-hidden="true">'+t.bars.map((v,i)=>'<i style="height:'+v+'%'+(i===5?';background:var(--pink)':'')+'"></i>').join('')+'</div>'+
 '<div class="board-metrics">'+t.metrics.map(m=>'<span>'+m+'</span>').join('')+'</div><p>'+t.text+'</p><small>Representação ilustrativa</small>';
}
export function insightsSection(){
 return '<section class="insight-section" id="indicadores"><div class="marketing-section insight-layout"><div class="insight-copy"><div class="eyebrow">Indicadores na prática</div><h2>Entenda o que cada número revela</h2><p>Explore as perguntas que orientam a análise e os indicadores que ajudam a respondê-las.</p>'+
 '<div class="topic-tabs" role="tablist" aria-label="Indicadores">'+['Receita','Retenção','Previsão'].map((t,i)=>'<button role="tab" id="topic-'+i+'" aria-controls="topic-panel" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-act="landing-topic" data-id="'+i+'">'+t+'</button>').join('')+'</div></div>'+
 '<div class="insight-board" id="topic-panel" role="tabpanel" aria-labelledby="topic-0">'+topicContent(0)+'</div></div></section>';
}
export function audienceSection(){
 return '<section class="marketing-section audience-section"><div class="section-intro"><div class="eyebrow">Equipes</div><h2>Uma visão para cada decisão</h2><p>As áreas de trabalho se organizam conforme o perfil de acesso.</p></div><div class="audience-list">'+
 [['Diretoria','Acompanhe tendências de receita e compare cenários.'],['Financeiro','Consulte cobranças, movimentos e indicadores financeiros.'],['Relacionamento','Priorize a carteira e registre acompanhamentos.'],['Dados','Verifique a qualidade dos dados e acompanhe avaliações.']].map(([t,d],i)=>'<article><span class="audience-index">0'+(i+1)+'</span><div><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')+'</div></section>';
}
export function faqSection(){
 return '<section class="faq-section" id="duvidas"><div class="marketing-section faq-layout"><div class="section-intro"><div class="eyebrow">Perguntas frequentes</div><h2>Antes de começar</h2></div><div class="faq-list">'+
 [['Como escolho uma área de trabalho?','Na tela de acesso, selecione a empresa e o perfil. O painel mostra as áreas disponíveis para aquele perfil.'],['Os dados das empresas são separados?','Sim. As consultas do painel são vinculadas à empresa selecionada e às permissões do usuário.'],['Posso exportar uma análise?','Os perfis com acesso a relatórios podem escolher o conteúdo e exportar nos formatos disponíveis.'],['Como são calculadas as previsões?','A plataforma usa a tendência dos meses recentes e apresenta a validação temporal quando há histórico suficiente.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div></div></section>';
}
