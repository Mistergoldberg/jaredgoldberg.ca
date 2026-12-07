import {createServer} from 'node:http';
import {readFile,stat,realpath} from 'node:fs/promises';
import {watch} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
if(process.env.BUILD_ENV&&process.env.BUILD_ENV!=='preview')throw new Error('Development server only accepts BUILD_ENV=preview');
const root=new URL('..',import.meta.url).pathname;
const output=resolve(root,'dist');
const build=async()=>{const {stdout}=await promisify(execFile)(process.execPath,[resolve(root,'scripts/build.mjs')],{cwd:root});process.stdout.write(stdout);};
await build();
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.txt':'text/plain','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon'};
const server=createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let path=resolve(output,'.'+pathname);
    if(path!==output&&!path.startsWith(output+sep)){res.writeHead(403);res.end();return;}
    if((await stat(path)).isDirectory()){
      if(!pathname.endsWith('/')){res.writeHead(301,{Location:pathname+'/'+new URL(req.url,'http://localhost').search});res.end();return;}
      path=resolve(path,'index.html');
    }
    if(!(await realpath(path)).startsWith(output+sep)){res.writeHead(403);res.end();return;}
    const bytes=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404,{'Content-Type':'text/plain','X-Robots-Tag':'noindex, nofollow'});res.end('Not found');}
});
const port=Number(process.env.PORT||4173);
server.listen(port,'127.0.0.1',()=>console.log(`Local preview: http://127.0.0.1:${port}/`));
server.on('error',e=>{console.error(e.message);process.exit(1);});
if(process.argv.includes('--watch')){
  let timer,building=false,dirty=false;
  const rebuild=async()=>{if(building){dirty=true;return;}building=true;try{await build();}catch(e){console.error(e);}finally{building=false;if(dirty){dirty=false;await rebuild();}}};
  for(const directory of ['src','writing','about','work','projects','contact'])watch(new URL('../'+directory,import.meta.url),{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(rebuild,150);});
  console.log('Watching src/, writing/, about/, work/, projects/ and contact/. Refresh the browser after each rebuild.');
}
