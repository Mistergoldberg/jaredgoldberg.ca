// Loopback-only inspection of an existing artifact. This is NOT a hosting/deployment server.
import {createServer} from 'node:http';
import {readFile,stat,realpath} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const env=process.argv[2];if(!['staging','production'].includes(env))throw new Error('Use staging or production');
const root=resolve(new URL('..',import.meta.url).pathname,'out',env,'site');
const manifest=JSON.parse(await readFile(resolve(root,'../artifact-manifest.json'),'utf8'));
if(manifest.environment!==env)throw new Error('Artifact environment mismatch');
const allowed=new Set(manifest.files.map(f=>'/'+f.path));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.txt':'text/plain','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"connect-src 'none'; form-action 'none'"};
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,headers);res.end();return;}
  let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(path.endsWith('/'))path+='index.html';
  if(!allowed.has(path)){res.writeHead(404,headers);res.end();return;}
  const file=resolve(root,'.'+path);if(!(await realpath(file)).startsWith(root+sep))throw new Error('Path escaped');
  const bytes=await readFile(file);res.writeHead(200,{...headers,'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404,headers);res.end();}
});
server.listen(Number(process.env.PORT||(env==='production'?4175:4174)),'127.0.0.1',()=>console.log(`Local ${env} artifact on loopback only`));
