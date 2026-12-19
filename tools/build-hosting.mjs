import {cp,mkdir,readFile,rm,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),source=path.join(root,'public'),target=path.join(root,'dist');
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
for(const name of ['index.html','assets/love','js/love','js/fx.js','tamanokoshi/index.html','tamanokoshi/ending-gallery.html','first-love/index.html']){
 const destination=path.join(target,name);await mkdir(path.dirname(destination),{recursive:true});await cp(path.join(source,name),destination,{recursive:true});
}
await mkdir(path.join(target,'css'),{recursive:true});
for(const name of await readdir(path.join(source,'css')))if(name.endsWith('.css')&&name!=='style.css')await cp(path.join(source,'css',name),path.join(target,'css',name));
// Reject missing local imports and missing static asset references before uploading.
const files=[];async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else files.push(file);}}await walk(target);
const paths=new Set(files.map(f=>'/'+path.relative(target,f).split(path.sep).join('/')));let references=0;
for(const file of files.filter(f=>/\.(html|css|js)$/.test(f))){const text=await readFile(file,'utf8');for(const match of text.matchAll(/(?:["'(])((?:\/assets\/|\/css\/|\/js\/)[^"'()\s<>]+)(?:["')])/g)){const asset=match[1].split('?')[0];if(asset.includes('${'))continue;if(asset.endsWith('/')&&[...paths].some(p=>p.startsWith(asset)))continue;if(!paths.has(asset))throw new Error('Missing deployed asset '+asset+' in '+path.relative(target,file));references++;}
 if(file.endsWith('.js'))for(const match of text.matchAll(/(?:from\s*|import\s*)['"](\.\.?\/[^'"]+)['"]/g)){const imported=path.resolve(path.dirname(file),match[1].split('?')[0]);if(!files.includes(imported))throw new Error('Missing module '+match[1]);references++;}}
console.log(`Firebase bundle: ${files.length} files; ${references} local references verified.`);
