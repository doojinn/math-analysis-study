import {excerpt} from './network.js'
export async function tutor(root,section,k){
 const url='/.netlify/functions/tutor'
 const box=document.createElement('article');box.className='tutor';root.append(box)
 box.innerHTML='<p role="status">正在检查服务配置…</p><div class="dialog"></div><form><div class="tools"><label>模式 <select><option>讲解</option><option>引导</option><option>出题</option><option>批改</option></select></label><input hidden type="password" placeholder="站点访问码" aria-label="站点访问码" autocomplete="off"></div><textarea required maxlength="3000" rows="5" aria-label="提问" placeholder="输入问题，或粘贴题目和你的解答"></textarea><button disabled>发送</button> <button type="button">清空对话</button></form><small>发送时会将本节摘录与最近对话提交给已配置的模型服务。切换小节会清空对话。请核对推导，避免输入个人信息。</small>'
 const find=s=>box.querySelector(s),status=find('p'),dialog=find('.dialog'),input=find('textarea'),send=find('button'),clear=find('button[type=button]'),code=find('input'),history=[]
 const context=section?[section.title,k?.title,excerpt(section.id).textContent].join('\n').slice(0,3500):'工科数学分析基础 上册'
 if(k)input.value='请讲解'+k.title
 clear.onclick=()=>{history.length=0;dialog.replaceChildren();input.value=''}
 const retry=document.createElement('button');retry.type='button';retry.textContent='重新检查配置';status.after(retry)
 retry.onclick=()=>location.reload()
 try{
  const config=await (await fetch(url)).json()
  if(!config.ready){status.textContent=config.error||'助教尚未启用。请在服务端配置 OPENAI_API_KEY'+(config.locked?' 和 TUTOR_ACCESS_CODE':'')+'，再刷新页面。';return}
  code.hidden=!config.locked;code.required=config.locked;send.disabled=false
  status.textContent=(config.provider||'')+' 已配置服务，发送问题后验证连接。'
 }catch{status.textContent='当前预览未运行助教服务。';if(['localhost','127.0.0.1'].includes(location.hostname)){const a=document.createElement('a');a.href='http://127.0.0.1:8766/'+location.hash;a.textContent='打开带服务端的预览';status.append(a)}return}
 find('form').onsubmit=async e=>{
  e.preventDefault()
  if(send.disabled||!input.value.trim())return
  const user={role:'user',content:input.value.trim()}
  send.disabled=clear.disabled=input.disabled=true;status.textContent='正在等待模型回复…';status.scrollIntoView({block:'center'})
  try{
   const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Tutor-Code':code.value},body:JSON.stringify({mode:find('select').value,context,history:[...history.slice(-8),user]})})
   const data=await response.json()
   if(!response.ok||!data.reply)throw Error(data.error||'未收到回复')
   for(const m of [user,{role:'assistant',content:data.reply}]){
    history.push({...m,content:m.content.slice(0,3000)})
    const p=document.createElement('p');p.className=m.role;p.textContent=(m.role==='user'?'你':'助教')+'\n'+m.content;dialog.append(p)
   }
   status.textContent='已收到回复';input.value='';dialog.lastChild.scrollIntoView()
  }catch(err){status.textContent=err.message;status.scrollIntoView()}
  finally{send.disabled=clear.disabled=input.disabled=false}
 }
}
