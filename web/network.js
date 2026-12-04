import {lessons} from './lessons.js'
const links=[["KB-0-02", "KB-1.2.1-02"], ["KB-1.2.1-02", "KB-1.3.1-01"], ["KB-1.2.2-01", "KB-1.3.2-01"], ["KB-1.2.2-04", "KB-1.3.2-04"], ["KB-1.2.2-05", "KB-1.3.2-05"], ["KB-1.1.5-02", "KB-1.3.2-06"], ["KB-1.3.2-06", "KB-1.5.2-02"], ["KB-1.1.5-02", "KB-2.2.2-01"], ["KB-1.3.1-01", "KB-1.5.1-01"], ["KB-1.3.1-01", "KB-2.1.1-02"], ["KB-1.3.1-04", "KB-2.1.1-03"], ["KB-1.5.1-01", "KB-2.1.3-01"], ["KB-1.5.4-01", "KB-3.1.3-04"], ["KB-1.5.4-03", "KB-3.1.3-04"], ["KB-2.2.1-02", "KB-2.2.5-03"], ["KB-2.2.1-02", "KB-3.3.2-01"], ["KB-2.2.2-01", "KB-3.3.1-01"], ["KB-2.2.2-01", "KB-2.2.7-02"], ["KB-2.2.5-01", "KB-2.5.1-01"], ["KB-2.4.2-02", "KB-2.5.1-03"], ["KB-2.4.2-02", "KB-2.6.1-01"], ["KB-2.4.2-03", "KB-2.4.3-03"], ["KB-2.5.1-02", "KB-2.5.3-01"], ["KB-2.5.1-03", "KB-2.5.3-02"], ["KB-2.5.1-03", "KB-2.5.3-03"], ["KB-1.5.1-03", "KB-3.1.3-04"], ["KB-3.1.1-03", "KB-3.1.2-06"], ["KB-3.1.3-03", "KB-3.1.3-08"], ["KB-3.1.4-07", "KB-3.2.2-02"], ["KB-3.2.2-02", "KB-3.2.2-03"], ["KB-3.2.2-03", "KB-3.3.2-02"], ["KB-3.2.2-03", "KB-3.3.1-03"], ["KB-2.2.1-02", "KB-4.1.3-03"], ["KB-2.2.2-01", "KB-4.2.5-02"], ["KB-3.5.3-02", "KB-3.5.4-02"]]
const pairs='1.1.5:2.2.2 1.1.6:2.2.3 1.2.1:1.3.4 1.3.1:2.1.1 1.5.1:2.1.3 1.5.3:2.4.2 1.5.4:3.1.3 2.2.5:2.5.1 2.4.2:2.5.1 2.5.1:2.5.2 2.5.1:2.5.3 1.4.3:2.5.3 2.1.1:3.2.1 2.2.1:3.3.2 2.2.2:3.3.1 3.2.3:4.1.2 3.3.2:3.5.5 A.5:4.2.3 A.1:2.2.7 A.6:3.2.3'.split(' ').map(x=>x.split(':'))
export function excerpt(id){
 const el=document.createElement('div')
 el.innerHTML=lessons[id]?.(()=>'','')||''
 el.querySelectorAll('section.experiment,button,input,select,figure,script,[data-lab]').forEach(n=>n.remove())
 return el
}
export function network(root,knowledge,chapters,members,notes,section,esc){
 const panel=document.createElement('section')
 panel.className='network'
 root.querySelector('.hero').after(panel)
 panel.innerHTML=`<div class="tools"><b>知识网络</b><button>全图</button><button aria-label="放大">＋</button><button aria-label="缩小">−</button><input type="search" placeholder="全网搜索，如 泰勒" aria-label="搜索知识网络"></div><div class="matches"></div><div class="atlas"><svg aria-label="知识网络图"></svg><div class="info"></div></div><p>实线表示教材归属，虚线表示相关小节或知识点。点击节点逐层展开，拖动平移，滚轮缩放。</p>`
 const svg=panel.querySelector('svg'),info=panel.querySelector('.info'),search=panel.querySelector('input'),matches=panel.querySelector('.matches')
 const nodes=new Map(),colors=['#586883','#005396','#13715e','#a0541e','#6652a1','#973873']
 function node(id,title,parent,r=0,angle=0,color=parent?.color,k){
  const n={id,title,parent,color,k,children:[],level:parent?parent.level+1:0,x:(parent?.x||0)+r*Math.cos(angle),y:(parent?.y||0)+r*Math.sin(angle)}
  nodes.set(id,n);parent?.children.push(n);return n
 }
 const base=node('*','数学分析',null,0,0,'#153557')
 chapters.forEach((name,i)=>{
  const ch=node('c'+i,name,base,640,i*Math.PI/3,colors[i])
  members(i).forEach((s,j,list)=>{
   const sec=node(s.id,s.title,ch,238,2*Math.PI*j/list.length)
   knowledge.filter(k=>k.section_id===s.id).forEach((k,h,arr)=>node(k.id,k.title,sec,21,2*Math.PI*h/arr.length,sec.color,k))
  })
 })
 const edge=(a,b,dash=false)=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${dash?'#8391a6':b.color}" stroke-opacity=".36" vector-effect="non-scaling-stroke" ${dash?'stroke-dasharray="4 5"':''}/>`
 const all=[...nodes.values()]
 svg.innerHTML=[...pairs,...links].map(([a,b])=>edge(nodes.get(a),nodes.get(b),true)).join('')+all.slice(1).map(n=>edge(n.parent,n)).join('')+all.map(n=>`<g data-node="${n.id}" transform="translate(${n.x} ${n.y})"><title>${esc(n.title)}</title><circle fill="${n.color}" r="${[65,56,6,2][n.level]}"/><text text-anchor="middle"></text></g>`).join('')
 svg.querySelectorAll('g').forEach(el=>nodes.get(el.dataset.node).el=el)
 let x,y,size,current
 function draw(){
  const scale=size/Math.min(svg.clientWidth,svg.clientHeight),w=scale*svg.clientWidth,h=scale*svg.clientHeight
  svg.setAttribute('viewBox',[x-w/2,y-h/2,w,h].join(' '))
  for(const n of all){
   const label=n.el.lastChild,level=n.level,r=[65,56,6,2][level]
   const visible=level<2?size>200:level===2?size<800:size<115&&n.parent===(current.k?current.parent:current)
   const short=n.title.length>7?n.title.slice(0,6)+'…':n.title
   label.textContent=!visible?'':level===2?n.id:level===1?['绪论','极限与连续','微分学','积分学','微分方程','附录'][Number(n.id.slice(1))]:short
   label.setAttribute('font-size',scale*(level>=2?11:13))
   label.setAttribute('y',r+scale*12)
   n.el.querySelector('circle').setAttribute('r',Math.max(r,scale*(level===3?1.35:3)))
  }
 }
 function list(el,ns){
  for(const n of ns){
   const b=document.createElement('button');b.textContent=(n.level===2?n.id+'　':n.k?n.k.type+' · ':'')+n.title
   b.onclick=()=>focus(n);el.append(b)
  }
 }
 function focus(n){
  current?.el.classList.remove('chosen');current=n;n.el.classList.add('chosen')
  const center=n.k?n.parent:n
  x=center.x;y=center.y;size=[1960,610,72][center.level];draw()
  matches.replaceChildren();search.value='';info.replaceChildren();info.scrollTop=0
  if(n.parent)list(info,[n.parent])
  const title=document.createElement('h3');title.textContent=n===base?knowledge.length+' 个知识点':n.title;info.append(title)
  if(n.k){
   const k=n.k,s=k.section_id
   info.insertAdjacentHTML('beforeend',`<p>${esc(k.type)} · 第 ${k.print_start}–${k.print_end} 页</p><p>${esc(notes[k.title]||'')}</p><a href="#text/${s}">教材</a>　<a href="#quiz/${s}">练习</a>　<a href="#ai/${s}/${k.id}">问助教</a><details open><summary>所在小节正文</summary></details>`)
   const related=links.filter(p=>p.includes(n.id)).map(p=>nodes.get(p.find(id=>id!==n.id)))
   if(related.length){const wrap=document.createElement('div');wrap.innerHTML='<h3>相关知识点</h3>';list(wrap,related);info.querySelector('details').before(wrap)}
   const content=excerpt(s);content.className='lesson';info.querySelector('details').append(content)
  }
  list(info,n.children)
  if(center.level===2){
   const related=pairs.filter(p=>p.includes(center.id)).map(p=>nodes.get(p.find(v=>v!==center.id)))
   if(related.length){info.insertAdjacentHTML('beforeend','<h3>关联小节</h3>');list(info,related)}
  }
 }
 const zoom=f=>{size=Math.min(2400,Math.max(35,size*f));draw()}
 const [reset,plus,minus]=panel.querySelectorAll('button')
 const expand=document.createElement('button');expand.textContent='全屏';panel.querySelector('.tools').append(expand)
 expand.onclick=()=>document.fullscreenElement?document.exitFullscreen():panel.requestFullscreen()
 panel.onfullscreenchange=()=>expand.textContent=document.fullscreenElement?'退出全屏':'全屏'
 reset.onclick=()=>focus(base);plus.onclick=()=>zoom(.68);minus.onclick=()=>zoom(1.47)
 svg.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87)}
 let drag
 svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y,e.target.closest('g')];svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(!drag)return;let r=size/Math.min(svg.clientWidth,svg.clientHeight);x=drag[2]-(e.clientX-drag[0])*r;y=drag[3]-(e.clientY-drag[1])*r;draw()}
 svg.onpointerup=e=>{if(drag?.[4]&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)focus(nodes.get(drag[4].dataset.node));drag=null}
 svg.onpointercancel=()=>drag=null
 search.oninput=()=>{
  const norm=s=>s.toLowerCase().replaceAll('泰勒','taylor')
  matches.replaceChildren()
  if(search.value.trim()){list(matches,all.filter(n=>norm(n.id+n.title).includes(norm(search.value.trim()))));if(!matches.children.length)matches.textContent='暂无匹配'}
 }
 focus(nodes.get(location.hash.split('/')[2])||nodes.get(section?.id)||base)
 const observer=new ResizeObserver(()=>panel.isConnected?draw():observer.disconnect());observer.observe(svg)
}
