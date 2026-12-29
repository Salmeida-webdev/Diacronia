import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {landingPage} from '../dist/marketing.js';

test('landing is prerendered with navigation and footer attribution',async()=>{
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 const landing=landingPage(()=>'<footer>Teste</footer>');
 for(const id of ['solucao','recursos','segmentos']){
  assert.ok(landing.includes('id="'+id+'"'));
  assert.ok(html.includes('id="'+id+'"'));
 }
 assert.match(html,/LMX Soluções Digitais\/Segundo Almeida/);
 assert.match(html,/Nota: ambiente com dados sintéticos/);
 assert.match(html,/Receita recorrente com/);
});
test('all editorial assets are present and the brand is a transparent PNG',async()=>{
 for(const name of ['hero','abstract','analysis','relationship','planning','software','fitness','education']){
  await access(new URL('../dist/assets/'+name+'.webp',import.meta.url));
 }
 const png=await readFile(new URL('../dist/assets/logo.png',import.meta.url));
 assert.equal(png.subarray(1,4).toString(),'PNG');
 assert.ok([4,6].includes(png[25]),'PNG must have an alpha channel');
});

test('CSP and integrity trust only the generated browser bundle',async()=>{
 const {createHash}=await import('node:crypto');
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 const headers=await readFile(new URL('../dist/_headers',import.meta.url),'utf8');
 const bundle=await readFile(new URL('../dist/bundle.js',import.meta.url));
 const hash=createHash('sha256').update(bundle).digest('base64');
 assert.ok(html.includes('integrity="sha256-'+hash+'"'));
 assert.ok(headers.includes("'sha256-"+hash+"' 'strict-dynamic'"));
 assert.ok(!headers.match(/script-src[^;]*unsafe-inline/));
});
