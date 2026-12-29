import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

test('browser bundle opens login and fills the selected profile',async()=>{
 const source=await readFile(new URL('../dist/bundle.js',import.meta.url),'utf8');
 const handlers={},elements={'#app':{innerHTML:''},'#modal-root':{},'#f-email':{value:''},'#f-password':{value:''}};
 const document={
  querySelector:s=>elements[s]||null,
  querySelectorAll:()=>[],
  addEventListener:(name,fn)=>{handlers[name]=fn}
 };
 const location={hash:'',pathname:'/'};
 const context={document,location,sessionStorage:{getItem:()=>null},history:{replaceState:(_a,_b,url)=>{location.hash=url}},window:{addEventListener:()=>{},scrollTo:()=>{}},console,Intl,URL,URLSearchParams,TextEncoder,TextDecoder,Blob,setTimeout,clearTimeout};
 runInNewContext(source,context);
 assert.match(elements['#app'].innerHTML,/Receita recorrente/);
 const click=act=>handlers.click({target:{closest:s=>s==='[data-act]'?{dataset:act}:null},preventDefault(){}});
 await click({act:'login'});
 assert.match(elements['#app'].innerHTML,/Selecione seu acesso/);
 await click({act:'role',id:'finance'});
 assert.equal(elements['#f-email'].value,'finance.soft@demo.diacronia.local');
 assert.ok(elements['#f-password'].value.length>0);
});
