import {insightsSection,audienceSection,faqSection} from './marketing-extra.js';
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
export function landingPage(footer){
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
