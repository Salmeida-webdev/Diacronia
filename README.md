# Diacronia

Plataforma de inteligência de assinaturas com gestão de contratos, receita recorrente, retenção, previsões e relatórios.

## Arquitetura

- `dist/` contém a interface responsiva e a landing pré-renderizada.
- Netlify hospeda a interface. `netlify.toml` define a publicação de `dist/`.
- Cloudflare Workers executa a API em `cloudflare/worker.mjs`.
- Cloudflare D1 armazena usuários, empresas, sessões, contratos, planos, faturas, indicadores e auditoria.
- `cloudflare/schema.sql` e `cloudflare/analytics.sql` versionam o esquema e as visões.
- `seed/` contém lotes sintéticos idempotentes para um ambiente de demonstração.

## Desenvolvimento

Use Node.js 24. Execute `npm run build`, `npm test` e `node scripts/serve.mjs` para compilar, testar e servir a interface localmente.

A API está configurada em `dist/app.js`. Para testar a API publicada, execute `node tests/live.mjs`. O teste cria sessões temporárias e as encerra ao concluir.

## Acesso de demonstração

Selecione a empresa e o perfil na tela de login. A interface preenche as credenciais sintéticas automaticamente. As credenciais de demonstração são públicas e destinam-se exclusivamente a dados sintéticos.

## Isolamento

A API valida a sessão e as permissões em cada operação. Usuários comuns ficam restritos à empresa vinculada. O proprietário pode selecionar empresas autorizadas. Contas de demonstração ficam restritas às empresas registradas em `demo_tenants`. Assinantes acessam apenas seus próprios contratos, faturas e registros de atendimento.

## Operação

A interface usa uma política CSP com hash do bootstrap e `strict-dynamic`. O build gera `dist/_headers`. Não inclua tokens, senhas reais ou credenciais de infraestrutura no repositório.

Para uma instalação nova, aplique o esquema D1, as visões e os lotes sintéticos na ordem numérica. Publique os módulos `worker.mjs`, `analytics.mjs` e `jobs.mjs` no Worker com o binding D1 `DB`. Configure a origem exata da interface em `ORIGINS`.

Os dados e as operações financeiras são simulados. O sistema não processa pagamentos reais. Para uso com dados reais, crie empresas fora de `demo_tenants`, substitua o acesso público por autenticação individual e configure backups, retenção e monitoramento. As rotinas automáticas de cobrança não estão ativadas.

Desenvolvido por LMX Soluções Digitais/Segundo Almeida.
