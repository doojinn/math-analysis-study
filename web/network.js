import {lessons} from './lessons.js'
export function excerpt(id){
 const el=document.createElement('div')
 el.innerHTML=lessons[id]?.(()=>'','')||''
 el.querySelectorAll('section.experiment,button,input,select,figure,script,[data-lab]').forEach(n=>n.remove())
 return el
}
import {positions,edges} from './relations.js'
const palette={'概念':'#185ca4','定理':'#6943a1','方法':'#087869','公式':'#aa5118','性质':'#9e3964','例子与反例':'#546477'}
export function network(root,knowledge,chapters,members,notes,section,esc){
 const panel=document.createElement('section')
 panel.className='network'
 root.querySelector('.hero').after(panel)
 panel.innerHTML='<div class="tools"><b>知识网络</b><input type="search" placeholder="查找知识点，如 泰勒" aria-label="搜索知识网络"><button>全图</button><button aria-label="放大">＋</button><button aria-label="缩小">−</button><button>全屏</button></div><div class="matches"></div><div class="atlas"><svg aria-label="知识点关系图"></svg><div class="info"></div></div><div class="legend"></div><p>点越大，直接关联越多。点击查看关系，拖动平移，滚轮缩放。连线不表示必然推导或先修顺序。</p>'
 const $=s=>panel.querySelector(s),svg=$('svg'),info=$('.info'),search=$('input'),matches=$('.matches')
 $('.legend').innerHTML=Object.entries(palette).map(([name,c])=>'<span style="color:'+c+'">● '+name+'</span>').join(' ')
 const nodes=new Map(knowledge.map(k=>[k.id,{...k,xy:positions[k.id],adj:new Map()}]))
 for(const [a,b,r] of edges){nodes.get(a).adj.set(b,r);nodes.get(b).adj.set(a,r)}
 const all=[...nodes.values()].sort((a,b)=>b.adj.size-a.adj.size)
 svg.innerHTML=edges.map(([a,b,r])=>`<line x1="${positions[a][0]}" y1="${positions[a][1]}" x2="${positions[b][0]}" y2="${positions[b][1]}" vector-effect="non-scaling-stroke"><title>${esc(r)}</title></line>`).join('')+all.map(n=>`<g data-node="${n.id}" transform="translate(${n.xy.join(' ')})"><title>${esc(n.title)}</title><circle fill="${palette[n.type]}"/></g>`).join('')+'<g class="labels"></g>'
 const lines=svg.querySelectorAll('line'),labels=$('.labels')
 svg.querySelectorAll('[data-node]').forEach(el=>nodes.get(el.dataset.node).el=el)
 let x,y,z,current,route=[],highlight=new Set(),seeking=false,drag
 function bounds(ns){
  const xs=ns.map(n=>n.xy[0]),ys=ns.map(n=>n.xy[1])
  x=(Math.min(...xs)+Math.max(...xs))/2;y=(Math.min(...ys)+Math.max(...ys))/2
  z=Math.min(2.4,(svg.clientWidth-90)/Math.max(1,Math.max(...xs)-Math.min(...xs)),(svg.clientHeight-65)/Math.max(1,Math.max(...ys)-Math.min(...ys)))
 }
 function draw(){
  const w=svg.clientWidth,h=svg.clientHeight
  svg.setAttribute('viewBox',[x-w/(2*z),y-h/(2*z),w/z,h/z].join(' '))
  const boxes=[],texts=[]
  for(const n of current?[current,...all.filter(a=>a!==current)]:all){
   const lit=highlight.has(n.id),r=Math.min(9,1.1+Math.sqrt(n.adj.size)*Math.min(1.8,.62+z))+(lit?2:0)
   n.el.lastChild.setAttribute('r',r/z)
   const px=(n.xy[0]-x)*z+w/2,py=(n.xy[1]-y)*z+h/2
   if(highlight.size&&!lit||px<0||px>w||py<0||py>h||!lit&&z<.65&&n.adj.size<(z<.4?10:7))continue
   const title=n.title.length>12?n.title.slice(0,11)+'…':n.title,width=title.length*12+6
   const left=Math.max(2,Math.min(w-width-2,px-width/2))
   for(const top of [py+r+2,py-r-19]){
    if(top<0||top+18>h||boxes.some(([a,b,c])=>left<a+c+4&&left+width+4>a&&Math.abs(top-b)<21))continue
    boxes.push([left,top,width])
    texts.push(`<text data-label="${n.id}" x="${x+(left+width/2-w/2)/z}" y="${y+(top+13-h/2)/z}" text-anchor="middle" font-size="${12/z}">${esc(title)}</text>`);break
   }
  }
  labels.innerHTML=texts.join('')
 }
 function list(container,ns,reason){
  ns.forEach((n,i)=>{
   const b=document.createElement('button')
   b.innerHTML=(reason?'<small>'+esc(reason(n,i))+'</small>':'')+esc(n.title)
   b.onclick=()=>pick(n);container.append(b)
  })
 }
 function pick(n){
  if(innerWidth<=1100)requestAnimationFrame(()=>info.scrollIntoView({block:'nearest'}))
  if(!seeking||!current||n===current)return focus(n)
  const prev=new Map([[current.id,null]])
  for(const [id] of prev){
   if(id===n.id)break
   for(const next of nodes.get(id).adj.keys())if(!prev.has(next))prev.set(next,id)
  }
  const path=[]
  for(let id=n.id;id;id=prev.get(id))path.unshift(id)
  focus(current,path)
 }
 function focus(n,path=[],subset=[]){
  current=n;route=path;seeking=false
  highlight=new Set(path.length?path:n?[n.id,...n.adj.keys()]:subset.map(k=>k.id))
  search.placeholder='查找知识点，如 泰勒';matches.replaceChildren();search.value='';info.replaceChildren();info.scrollTop=0
  for(const v of all){
   v.el.classList.toggle('chosen',v===n)
   v.el.style.opacity=highlight.size&&!highlight.has(v.id)?'.16':'1'
  }
  edges.forEach(([a,b],i)=>{
   const lit=highlight.has(a)&&highlight.has(b)&&(route.length?Math.abs(route.indexOf(a)-route.indexOf(b))===1:!n||a===n.id||b===n.id)
   lines[i].setAttribute('class',lit?'linked':highlight.size?'faint':'')
  })
  fit()
  if(path.length){
   info.innerHTML='<h3>最短关联路径 · '+(path.length-1)+' 步</h3><p>点击任一步查看详情。</p>'
   list(info,path.map(id=>nodes.get(id)),(v,i)=>i?'↓ '+v.adj.get(path[i-1]):'起点')
  }else if(n){
   const s=n.section_id
   info.innerHTML=`<small>${esc(n.type)} · ${s} · 第 ${n.print_start}–${n.print_end} 页</small><h3>${esc(n.title)}</h3>${notes[n.title]?'<p>'+esc(notes[n.title])+'</p>':''}<a href="#text/${s}">教材</a>　<a href="#quiz/${s}">练习</a>　<a href="#ai/${s}/${n.id}">问助教</a><details><summary>阅读所在小节正文</summary></details><button class="path">查找与另一知识点的联系 →</button><h3>直接关联 · ${n.adj.size}</h3>`
   const content=excerpt(s);content.className='lesson';info.querySelector('details').append(content)
   $('.path').onclick=()=>{
    seeking=!seeking;$('.path').textContent=seeking?'取消选点':'查找与另一知识点的联系 →'
    search.placeholder=seeking?'搜索终点，或点击图中节点':'查找知识点';search.focus()
   }
   list(info,[...n.adj.keys()].map(id=>nodes.get(id)),v=>n.adj.get(v.id))
  }else{
   info.innerHTML='<h3>'+all.length+' 个知识点</h3><p>'+edges.length+' 条数学关联</p><b>'+(subset.length?'本节知识点':'从这些知识点开始')+'</b>'
   list(info,subset.length?subset:all.slice(0,10))
  }
 }
 function fit(){bounds(highlight.size?[...highlight].map(id=>nodes.get(id)):all);draw()}
 function zoom(f,dx=0,dy=0){
  const old=z;z=Math.max(.08,Math.min(6,z*f));x+=dx*(1/old-1/z);y+=dy*(1/old-1/z);draw()
 }
 const [reset,plus,minus,expand]=panel.querySelectorAll('button')
 reset.onclick=()=>focus();plus.onclick=()=>zoom(1.45);minus.onclick=()=>zoom(1/1.45)
 expand.onclick=()=>document.fullscreenElement?document.exitFullscreen():panel.requestFullscreen()
 panel.onfullscreenchange=()=>expand.textContent=document.fullscreenElement?'退出全屏':'全屏'
 svg.onwheel=e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoom(e.deltaY>0?.86:1.16,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)}
 svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y,e.target.closest('[data-node]')?.dataset.node||e.target.dataset.label];svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(drag){x=drag[2]-(e.clientX-drag[0])/z;y=drag[3]-(e.clientY-drag[1])/z;draw()}}
 svg.onpointerup=e=>{if(drag?.[4]&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)pick(nodes.get(drag[4]));drag=null}
 svg.onpointercancel=()=>drag=null
 search.oninput=()=>{
  const norm=s=>s.toLowerCase().replaceAll('泰勒','taylor').replaceAll('拉格朗日','lagrange').replaceAll('柯西','cauchy').replaceAll('黎曼','riemann')
  matches.replaceChildren()
  if(search.value.trim()){list(matches,all.filter(n=>norm(n.id+n.title).includes(norm(search.value.trim()))));if(!matches.children.length)matches.textContent='暂无匹配'}
 }
 focus(nodes.get(location.hash.split('/')[2]),[],section?all.filter(n=>n.section_id===section.id):[])
 root.querySelector('#cards').onclick=e=>{const id=e.target.dataset.locate;if(id){focus(nodes.get(id));panel.scrollIntoView()}}
 const observer=new ResizeObserver(()=>panel.isConnected?fit():observer.disconnect());observer.observe(svg)
}
