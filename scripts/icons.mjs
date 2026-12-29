import {mkdirSync,writeFileSync,unlinkSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const paths={
 overview:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
 revenue:'<path d="M3 18l6-6 4 3 8-10M15 5h6v6"/>',
 contracts:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
 retention:'<path d="M20 8a9 9 0 1 0 1 8M20 3v6h-6M8 12l3 3 5-6"/>',
 success:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/>',
 forecast:'<path d="M3 20h18M5 17l5-5 4 2 6-9M5 9l5-4 4 2" stroke-dasharray="3 2"/>',
 data:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v13c0 4 16 4 16 0V5M4 11c0 4 16 4 16 0"/>',
 scenario:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="8" cy="18" r="2" fill="white"/>',
 reports:'<path d="M5 3h14v18H5zM8 16v-4M12 16V8M16 16v-6"/>',
 spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
 embed:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>',plus:'<path d="M12 4v16M4 12h16"/>',logout:'<path d="M10 4H4v16h6M9 12h12M16 7l5 5-5 5"/>',search:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',download:'<path d="M12 3v12M7 10l5 5 5-5M4 17v4h16v-4"/>'
};
mkdirSync('dist/assets/icons',{recursive:true});
for(let [name,p] of Object.entries(paths)){let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72"><g fill="none" stroke="#326549" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</g></svg>';let tmp='/tmp/diacronia-'+name+'.svg';writeFileSync(tmp,svg);execFileSync('inkscape',[tmp,'--export-filename=dist/assets/icons/'+name+'.png']);unlinkSync(tmp)}
