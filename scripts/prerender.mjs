import {writeFile,readFile} from 'node:fs/promises';
import './bundle.mjs';
import {createHash} from 'node:crypto';
import {landingPage} from '../dist/marketing.js';
const footer=()=>'<footer class="footer"><span><strong>Diacronia</strong> · Nota: ambiente com dados sintéticos para demonstração</span><span>Desenvolvido por <strong>LMX Soluções Digitais/Segundo Almeida</strong></span></footer>';
const hash=createHash('sha256').update(await readFile(new URL('../dist/bundle.js',import.meta.url))).digest('base64');
const html=`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#142e25"><meta name="description" content="Diacronia, inteligência para assinaturas, retenção e receita recorrente."><title>Diacronia | Inteligência de assinaturas</title><link rel="preload" as="image" href="/assets/logo.png"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/refinement.css"><link rel="stylesheet" href="/polish.css"></head>
<body><div id="app">${landingPage(footer)}</div><div id="modal-root"></div><div id="toast" role="status" aria-live="polite"></div><script defer src="/bundle.js" integrity="sha256-${hash}" crossorigin="anonymous"></script><noscript>Ative o JavaScript para acessar o painel Diacronia.</noscript></body></html>
`;
await writeFile(new URL('../dist/index.html',import.meta.url),html);

const headers = `/*
  Content-Security-Policy: default-src 'self'; script-src 'sha256-${hash}' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://diacronia-api.treinador-jhonysmariani-941.workers.dev; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/assets/*
  Cache-Control: public, max-age=3600, must-revalidate
/*.js
  Cache-Control: public, max-age=0, must-revalidate
/*.css
  Cache-Control: public, max-age=0, must-revalidate
/index.html
  Cache-Control: no-cache
`;
await writeFile(new URL('../dist/_headers',import.meta.url),headers);
