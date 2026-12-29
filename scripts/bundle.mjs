import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// These browser modules use named imports from this fixed local module graph.
const names=['marketing-extra','charts','export','marketing','app'];
let output='/* Diacronia browser bundle */\n(()=>{\n"use strict";\nconst __modules=Object.create(null);\n';
for(const name of names){
 let source=await readFile(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
 let exports=[...source.matchAll(/^export (?:async )?(?:function|const|let|class) (\w+)/gm)].map(m=>m[1]);
 source=source.replace(/^import \{([^}]+)\} from '\.\/(\w[\w-]*)\.js';\s*$/gm,(_,bindings,dependency)=>{
  if(!names.slice(0,names.indexOf(name)).includes(dependency))throw Error('Invalid dependency '+dependency);
  return 'const {'+bindings+'}=__modules['+JSON.stringify(dependency)+'];';
 });
 source=source.replace(/^export (?=(?:async )?(?:function|const|let|class) )/gm,'');
 if(/^\s*(?:import|export)\s/m.test(source))throw Error('Unsupported module syntax in '+name);
 output+='__modules['+JSON.stringify(name)+']=(()=>{\n'+source+'\nreturn {'+exports.join(',')+'};\n})();\n';
}
output+='})();\n';
await writeFile(new URL('../dist/bundle.js',import.meta.url),output);
console.log(createHash('sha256').update(output).digest('base64'));
