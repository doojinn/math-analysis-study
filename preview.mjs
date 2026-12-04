import {parseEnv} from 'node:util'
import {createServer} from 'node:http'
import {readFileSync,createReadStream,existsSync,statSync} from 'node:fs'
import {resolve,sep,extname} from 'node:path'
import {respond} from './netlify/functions/tutor.mjs'
const root=resolve('dist'),origin='http://127.0.0.1:8766'
createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:8766'||req.headers.origin&&req.headers.origin!==origin){res.writeHead(403).end();return}
  const path=decodeURIComponent(new URL(req.url,origin).pathname)
  if(path==='/.netlify/functions/tutor'){
   if(req.method==='POST'&&req.headers.origin!==origin){res.writeHead(403).end();return}
   const config={...process.env,...(existsSync('.env')?parseEnv(readFileSync('.env','utf8').replace(/^\uFEFF/,'')):{})}
   const r=await respond(new Request(origin+path,{method:req.method,...(req.method==='POST'?{body:req,duplex:'half'}:{})}),true,config)
   res.writeHead(r.status,Object.fromEntries(r.headers)).end(await r.text());return
  }
  const file=resolve(root,'.'+(path==='/'?'/index.html':path))
  if(!file.startsWith(root+sep)||!statSync(file).isFile())throw Error()
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'})[extname(file)]||'application/octet-stream')
  createReadStream(file).pipe(res)
 }catch{res.writeHead(404).end()}
}).listen(8766,'127.0.0.1')
