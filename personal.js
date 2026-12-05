// The static edition imports the same request adapter as the server.
import {respond} from './gateway.mjs'
let secret=''
const model='deepseek-v4-flash'
export function personal(box,status,button,setReady){
 const settings=document.createElement('div')
 settings.className='personal'
 settings.innerHTML='<label>北邮个人 API 密钥 <input type="password" autocomplete="off" spellcheck="false" placeholder="具有对话权限的密钥"></label> <button type="button">使用密钥</button> <button type="button">清除</button><div>直接向北邮发送请求，使用个人额度。密钥仅留在当前页内存，刷新即清除。请勿将密钥写入对话。</div>'
 status.after(settings)
 const field=settings.querySelector('input'),[apply,clear]=settings.querySelectorAll('button')
 function update(){
  field.value='';settings.hidden=!!secret;status.textContent=''
  button.textContent=secret?model+' · 设置':'北邮 · 设置'
  button.title='更换或清除个人密钥'
  setReady(!!secret)
 }
 button.onclick=()=>{settings.hidden=!settings.hidden;if(!settings.hidden)field.focus()}
 apply.onclick=()=>{
  const v=field.value.trim()
  if(!v||/[^!-~]|^https?:/i.test(v)){status.textContent='请填写北邮平台签发的密钥。';return}
  secret=v;update();box.querySelector('textarea').focus()
 }
 clear.onclick=()=>{secret='';update();field.focus()}
 field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply.click()}}
 update()
 return (_,opts)=>respond(new Request('https://myai.bupt.edu.cn/llm-gw/v1/chat/completions',opts),true,{
  OPENAI_API_KEY:secret,OPENAI_BASE_URL:'https://myai.bupt.edu.cn/llm-gw/v1',OPENAI_MODEL:model
 },true)
}
