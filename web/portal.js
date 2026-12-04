const modules=[
 ['text','教材学习','按章节阅读正文，观看动态演示','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20'],
 ['kb','知识库','检索概念、定理与解题方法','M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17'],
 ['quiz','练习题库','在线作答，查看解析与得分','M14 3H4V21H20V12 M8 9H12 M8 14L11 17L22 5'],
 ['ai','AI 助教','讲解、引导、出题与批改','M3 4H21V17H11L6 21V17H3Z M8 9H16 M8 13H13']
]
export function home(root){
 root.innerHTML=`<section class="front"><canvas aria-hidden="true"></canvas><div><span>MATHEMATICAL ANALYSIS</span><h1>数分研习室</h1><p>工科数学分析基础　·　第三版上册</p></div><button class="wave-toggle"></button></section>
 <div class="portal">${modules.map(([id,name,desc,path])=>`<a href="#${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><strong>${name}<i>↗</i></strong><span>${desc}</span></a>`).join('')}</div>`
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d'),button=root.querySelector('button')
 let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,phase=0,last=0
 const label=()=>button.textContent=playing?'暂停背景':'播放背景'
 button.onclick=()=>{playing=!playing;label()};label()
 function tick(now){
  if(!canvas.isConnected)return
  const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2)
  const resized=canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)
  if(resized||playing&&now-last>40){
   if(resized){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
   if(playing)phase+=Math.min(now-last,70)/3000
   last=now;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h)
   for(let i=0;i<=56;i++){
    const t=i/56
    g.beginPath()
    for(let j=0;j<=240;j++){
     const x=j/240,y=.88-.44*x+.21*Math.sin(9*x+3*t+phase)+.29*(t-.5)+.10*Math.cos(13*x-2*t-phase)
     g.lineTo(x*w,y*h)
    }
    g.strokeStyle=i%14?'rgba(146,211,255,.38)':'rgba(216,239,255,.75)';g.stroke()
   }
  }
  requestAnimationFrame(tick)
 }
 tick(0)
}

// Keyed by question so chapter and section views agree within this page session.
const answers=new Map()
export function scoreQuestions(root,selected,parse){
 const bar=root.querySelector('#score')
 bar.hidden=!selected.length
 if(!selected.length)return
 bar.innerHTML='<div><strong></strong> / 100 分</div><div class="tally" role="status"></div><button>重做本组</button><progress aria-label="作答进度"></progress>'
 const update=()=>{
  let done=0,right=0
  for(const {j} of selected){const a=answers.get(j);if(a){done++;if(a.correct)right++}}
  const n=selected.length
  bar.querySelector('strong').textContent=+(100*right/n).toFixed(1)
  bar.querySelector('.tally').textContent=(done===n?'已完成':'已答 '+done+'/'+n)+'　正确 '+right+'　错误 '+(done-right)+'　未答 '+(n-done)
  bar.querySelector('progress').value=done/n
 }
 const forms=root.querySelectorAll('#questions form')
 forms.forEach((form,index)=>{
  const {q,j}=selected[index],result=form.querySelector('.result')
  if(q[6]){const source=document.createElement('p');source.className='note';source.textContent=q[6];form.append(source)}
  function display(a){
   result.classList.toggle('wrong',!!a&&!a.correct)
   result.textContent=a?(a.correct?'正确。':'答案有误。')+q[4]:''
  }
  const saved=answers.get(j)
  if(saved){form.elements.answer.value=saved.v;display(saved)}
  form.oninput=form.onreset=()=>{answers.delete(j);display(null);update()}
  form.onsubmit=e=>{
   e.preventDefault()
   const v=new FormData(form).get('answer'),value=q[2]?Number(v):parse(v)
   if(!Number.isFinite(value)){form.oninput();result.textContent='请输入有效的数字或分数。';return}
   const a={v,correct:q[2]?value===q[3]:Math.abs(value-Number(q[3]))<=1e-9}
   answers.set(j,a);display(a);update()
  }
 })
 bar.querySelector('button').onclick=()=>{
  if(confirm('清除本组的答案和得分，重新开始？'))forms.forEach(f=>f.reset())
 }
 update()
}
