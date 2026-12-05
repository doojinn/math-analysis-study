import {excerpt} from './network.js'
const url='/.netlify/functions/tutor',key='analysis-chats-v1'
let chats=[],active,dispose,math
try{chats=JSON.parse(sessionStorage.getItem(key)||'[]')}catch{}
const make=(tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e}
const button=(title,fn,cls)=>{const b=make('button',title,cls);b.type='button';b.onclick=fn;return b}
function format(el,str){
 const re=/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+\$|\*\*[^*$]+\*\*|^#{1,4} [^$\n]+$)/gm
 str.split(re).forEach((s,i)=>{
  if(!(i%2))return el.append(s)
  if(s.startsWith('**')||s.startsWith('#'))return el.append(make('strong',s.startsWith('#')?s.replace(/^#+ /,''):s.slice(2,-2)))
  const displayMode=s.startsWith('$$')||s.startsWith('\\['),n=displayMode||s.startsWith('\\')?2:1
  const span=make('span',s,displayMode?'equation':'');el.append(span)
  math.then(k=>k.render(s.slice(n,-n),span,{displayMode,trust:false,maxSize:10,maxExpand:500,throwOnError:false})).catch(()=>{})
 })
}
export function tutor(root,section,k,sections,knowledge){
 dispose?.()
 if(!math){
  const link=document.createElement('link');link.rel='stylesheet';link.href='katex.min.css';document.head.append(link)
  math=import('./katex.js').then(m=>m.default)
 }
 root.innerHTML='<div class="chat-shell"><section class="rail"><b>AI 助教</b><button class="newchat">＋　新建对话</button><input type="search" placeholder="搜索对话" aria-label="搜索对话"><small>最近对话</small><div class="threads"></div><small class="storage">记录保存在当前浏览器标签页</small></section><section class="tutor"><div class="chat-head"><button class="menu" aria-label="切换会话栏">☰</button><strong class="subject"></strong><button class="fresh" aria-label="新建对话">＋</button><button class="model" title="重新检查配置"></button></div><div class="notice" role="status"></div><div class="feed"><div class="messages"></div></div><div class="dock"><button class="latest" hidden>↓ 最新消息</button><form><textarea rows="2" required maxlength="3000" aria-label="提问" placeholder="输入问题，或粘贴你的解题过程…"></textarea><div class="compose"><select aria-label="助教模式"><option>讲解</option><option>引导</option><option>出题</option><option>批改</option></select><select aria-label="教材范围"><option value="">全书 · 自由提问</option></select><input type="password" hidden placeholder="访问码" autocomplete="off" aria-label="站点访问码"><button class="send" disabled aria-label="发送">↑</button></div></form><div class="hint">Enter 发送 · Shift + Enter 换行　｜　最近对话和所选教材摘录会发送至模型服务，请核对回答。</div></div></section></div>'
 const $=s=>root.querySelector(s),shell=$('.chat-shell'),feed=$('.feed'),messages=$('.messages'),input=$('textarea'),send=$('.send'),form=$('form'),code=$('[type=password]'),search=$('[type=search]'),status=$('.notice'),model=$('.model'),[mode,scope]=form.querySelectorAll('select')
 let current,request,ready=false,liveBody,startedAt=0,waitTimer
 for(const s of sections)scope.add(new Option(s.id+'　'+s.title,s.id))
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(chats))}catch{$('.storage').textContent='存储空间不足，刷新可能丢失记录'}}
 const title=c=>c.log[0]?.content||c.draft||'新对话'
 const bottom=()=>feed.scrollTop=feed.scrollHeight
 $('.latest').onclick=bottom
 feed.onscroll=()=>$('.latest').hidden=feed.scrollHeight-feed.clientHeight-feed.scrollTop<100
 $('.menu').onclick=()=>shell.classList.toggle('rail-toggle')
 function sync(){
  input.style.height='auto';input.style.height=Math.min(input.scrollHeight,145)+'px'
  input.readOnly=!!request;mode.disabled=!!request
  send.disabled=!request&&(!ready||!input.value.trim())
  send.textContent=request?'■':'↑'
  send.title=request?'停止等待':'发送';send.setAttribute('aria-label',send.title)
 }
 function threads(){
  const list=$('.threads');list.replaceChildren()
  for(const c of chats){
   if(![title(c),c.sid,...c.log.map(m=>m.content)].join(' ').includes(search.value.trim()))continue
   const row=make('div','',c===current?'selected':'')
   const open=button(title(c),()=>choose(c));open.title=title(c)
   const del=button('×',()=>{
    if(!confirm('删除这段对话？'))return
    chats.splice(chats.indexOf(c),1)
    if(c===current)choose(chats[0]||create('',''))
    threads();save()
   });del.title='删除对话';del.setAttribute('aria-label','删除对话')
   row.append(open,del);list.append(row)
  }
 }
 search.oninput=threads
 function create(sid,kid){
  const c={sid,kid,mode:'讲解',log:[],draft:kid?'请讲解'+knowledge.find(v=>v.id===kid).title:''}
  chats.unshift(c);return c
 }
 function cancel(){
  if(!request)return
  request.abort();request=null;current.error='已停止等待，问题已保留。';save()
 }
 function choose(c){
  cancel();active=current=c
  scope.value=c.sid;mode.value=c.mode;input.value=c.draft
  const topic=knowledge.find(v=>v.id===c.kid)
  $('.subject').textContent=topic?.title||(c.sid?scope.selectedOptions[0].text:'数学分析 · 自由提问')
  history.replaceState(null,'','#ai'+(c.sid?'/'+c.sid:'')+(c.kid?'/'+c.kid:''))
  if(innerWidth<=900)shell.classList.remove('rail-toggle')
  threads();paint();sync();save()
 }
 function start(sid,kid=''){
  search.value=''
  choose(chats.find(c=>!c.log.length&&!c.draft&&c.sid===sid&&c.kid===kid)||create(sid,kid));input.focus()
 }
 $('.fresh').onclick=$('.newchat').onclick=()=>start(current.sid,current.kid)
 scope.onchange=()=>start(scope.value)
 mode.onchange=()=>{current.mode=mode.value;save()}
 input.oninput=()=>{current.draft=input.value;sync();if(!current.log.length)threads();save()}
 function fill(text,m){
  mode.value=m;mode.onchange();input.value=text;input.oninput();input.focus()
 }
 function paint(){
  liveBody=null
  messages.replaceChildren()
  messages.classList.toggle('empty',!current.log.length&&!request)
  if(!current.log.length&&!request){
   const topic=current.sid?$('.subject').textContent:'数列极限'
   messages.append(make('div','∫','seal'),make('h1','今天想研究什么问题？'),make('p','直接提问，或选择一种学习方式开始。'))
   const starters=make('div','','starters')
   for(const [m,label,prompt] of [
    ['讲解','用一个例子讲清概念','请用一个直观例子讲解'+topic+'，再给出严格表述。'],
    ['引导','逐步提示证明思路','请一步步引导我完成下面的证明，先给一个提示。\n'],
    ['出题','出一道题让我试试','请围绕'+topic+'出一道练习题，先不要给答案。'],
    ['批改','检查我的解题过程','请检查我的推导，指出第一处错误。\n题目：\n我的解答：']]){
    const b=button('',()=>fill(prompt,m));b.append(make('b',m),make('span',label+'　↗'));starters.append(b)
   }
   messages.append(starters)
  }
  current.log.forEach((m,i)=>{
   const row=make('div','',m.role),body=make('div','','prose')
   if(m.role==='assistant')row.append(make('b','∫　数分助教 · '+m.mode,'byline'))
   format(body,m.content);row.append(body)
   const copy=button('复制',async()=>{try{await navigator.clipboard.writeText(m.content);copy.textContent='已复制'}catch{copy.textContent='请选中文字复制'}})
   row.append(copy)
   if(!request&&m.role==='user')row.append(button('编辑为新问题',()=>fill(m.content,m.mode)))
   if(!request&&i===current.log.length-1&&m.role==='assistant')row.append(button('重新生成',()=>submit(true)))
   messages.append(row)
  })
  if(request){
   if(!request.regen)messages.append(make('div',current.draft,'user pending'))
   const row=make('div','','assistant live-answer')
   row.append(make('b','∫　数分助教 · '+current.mode,'byline'))
   liveBody=make('div',current.live||'正在连接模型…','prose waiting')
   row.append(liveBody);messages.append(row)
  }else if(current.error)messages.append(make('div',current.error,'warning'))
  bottom()
 }
 async function submit(regen=false){
  if(request||!ready||!code.reportValidity())return
  const c=current,prior=regen?c.log.slice(0,-2):c.log
  const user=regen?c.log.at(-2):{role:'user',content:input.value.trim(),mode:mode.value}
  if(!user.content)return
  const controller=request=new AbortController();controller.regen=regen
  c.live='';startedAt=Date.now()
  if(!regen)input.value=''
  c.error='';sync();paint()
  waitTimer=setInterval(()=>{
   if(request===controller&&!c.live&&liveBody){
    const seconds=Math.floor((Date.now()-startedAt)/1000)
    liveBody.textContent=seconds<12?'正在连接模型…':'模型仍在生成，已等待 '+seconds+' 秒。收到内容后会逐步显示。'
   }
  },1000)
  try{
   const context=c.sid?[$('.subject').textContent,excerpt(c.sid).textContent].join('\n').slice(0,3500):'工科数学分析基础 上册'
   const response=await ask(url,{method:'POST',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(180000)]),headers:{'Content-Type':'application/json','X-Tutor-Code':code.value},body:JSON.stringify({mode:user.mode,context,history:[...prior.slice(-8),user].map(({role,content})=>({role,content:content.slice(0,3000)}))})})
   if(request!==controller)return
   if(!response.ok){const data=await response.json();throw Error(data.error||'未收到回复')}
   const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',reply=''
   while(true){
    const {value,done}=await reader.read();if(done)break
    buffer+=decoder.decode(value,{stream:true})
    const events=buffer.split('\n');buffer=events.pop()||''
    for(const line of events){
     if(!line.startsWith('data:'))continue
     const data=line.slice(5).trim();if(!data||data==='[DONE]')continue
     let chunk;try{chunk=JSON.parse(data)}catch{continue}
     if(chunk.error)throw Error(chunk.error.message||'模型请求失败')
     const token=chunk.choices?.[0]?.delta?.content
     if(typeof token==='string'&&token){reply+=token;c.live=reply;if(liveBody){liveBody.classList.remove('waiting');liveBody.textContent=reply}}
    }
   }
   if(!reply)throw Error('模型没有返回文字，请重试。')
   c.log=[...prior,user,{role:'assistant',content:reply,mode:user.mode}]
   if(!regen)c.draft=''
   chats.splice(chats.indexOf(c),1);chats.unshift(c)
  }catch(err){if(request===controller)c.error=controller.signal.aborted?'已停止等待。':(err.name==='TimeoutError'?'模型响应超时，请稍后重试。':'请求失败，请重试。'+err.message)}
  finally{
   if(request===controller){
    request=null;clearInterval(waitTimer);input.value=c.draft;sync();paint();threads();save()
    const answer=messages.lastChild
    if(!c.error&&answer.offsetHeight>feed.clientHeight)feed.scrollTop+=answer.getBoundingClientRect().top-feed.getBoundingClientRect().top-12
    input.focus({preventScroll:true})
   }
  }
 }
 send.onclick=e=>{if(request){e.preventDefault();cancel();input.value=current.draft;sync();paint()}}
 form.onsubmit=e=>{e.preventDefault();submit()}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(!request)form.requestSubmit()}}
 model.onclick=async()=>{
  model.textContent='检查配置…';status.replaceChildren();model.disabled=true
  try{
   const config=await(await fetch(url,{signal:AbortSignal.timeout(12000)})).json()
   ready=config.ready;code.hidden=!config.locked;code.required=!!config.locked
   model.textContent=ready?(config.model||config.provider||'已配置')+' ↻':'重新检查配置'
   model.title=(config.provider||'')+' · 重新检查配置'
   if(!ready)status.textContent=config.locked?'线上助教尚未启用，请联系站点管理员配置模型服务和访问码。':config.error||'助教尚未配置'
  }catch{
   ready=false;model.textContent='重新检查配置';status.textContent='无法连接助教服务。'
   if(['localhost','127.0.0.1'].includes(location.hostname)){
    const a=make('a','打开本地助教');a.href='http://127.0.0.1:8766/'+location.hash;status.append(a)
   }
  }finally{model.disabled=false;sync()}
 }
 const sid=section?.id||'',kid=k?.id||''
 choose([active,...chats].find(c=>c&&c.sid===sid&&c.kid===kid)||create(sid,kid))
 model.onclick()
 dispose=()=>{cancel();dispose=null}
}
export function leaveTutor(){dispose?.()}

