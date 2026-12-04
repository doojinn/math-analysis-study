import assert from 'node:assert/strict'
import {respond} from './netlify/functions/tutor.mjs'
const req=(mode,code='')=>new Request('http://localhost/',{method:'POST',headers:{'X-Tutor-Code':code},body:JSON.stringify({mode,context:'导数',history:[{role:'user',content:'如何求导'}]})})
delete process.env.OPENAI_API_KEY
assert.equal((await respond(req('讲解'),true)).status,503)
process.env.OPENAI_API_KEY='test-only'
process.env.TUTOR_ACCESS_CODE='test-code'
assert.equal((await respond(req('讲解'))).status,403)
global.fetch=async(url,options)=>{
 assert.equal(url,'https://api.openai.com/v1/responses')
 const b=JSON.parse(options.body)
 assert.equal(b.store,false)
 assert.equal(b.input.at(-1).content,'如何求导')
 return Response.json({output:[{content:[{text:'模拟'}]}]})
}
for(const m of ['讲解','引导','出题','批改']){
 assert.deepEqual(await (await respond(req(m,'test-code'))).json(),{reply:'模拟'})
}
console.log('mock service OK')
