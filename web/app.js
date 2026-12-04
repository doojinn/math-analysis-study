import {network} from './network.js';
import {tutor,leaveTutor} from './tutor.js';
import {home,scoreQuestions} from './portal.js';
import {mountMotion} from './motion.js';
import {mountExperiment} from './experiments.js';
import {extra} from './questions.js';
import {lessons} from './lessons.js';
const main=document.querySelector('#main'),side=document.querySelector('#side');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chapters=['绪论','函数、极限、连续','一元函数微分学及其应用','一元函数积分学及其应用','常微分方程','附录'];
const notes={
 '映射':'定义域的每个元素在陪域中恰有一个对应元素。判断满射时要检查陪域的每个元素是否都有原像。',
 '单射':'若两个输入的像相同，则这两个输入相同。',
 '满射':'陪域中的每个元素至少有一个原像。',
 '双射':'同时是单射和满射。陪域中每个元素恰好有一个原像。',
 'ε-N定义':'对每个 ε>0，都存在 N，使每个 n>N 都满足 |aₙ−L|<ε。证明时先给定 ε，再构造满足要求的 N。',
 'Lagrange中值定理':'若 f 在 [a,b] 上连续，在 (a,b) 上可导，则存在 c∈(a,b)，使 f′(c)=(f(b)−f(a))/(b−a)。',
 'Riemann和':'在每个小区间选一点，把该点函数值乘以区间长度后求和。',
 '分割细度':'取所有子区间长度的最大值。子区间数量增加时，最大长度未必变小。',
 '一元可导与可微等价':'一元函数在某点可微当且仅当它在该点可导。微分为 f′(x)dx。',
 '分离变量法':'将一阶方程中的变量分到等式两侧并积分。除以可能为零的表达式前，先检查对应的常数解。'
};
const labs=[
['映射箭头编辑器','选择三个输入各自的像，观察单射与满射。','1.1.3'],
['ε–N 数列极限','改变 ε 与 N，检验数列 1/n 的全部尾项。','1.2.1'],
['拉格朗日中值定理','改变区间端点，比较割线与中值点处的切线。','2.4.2'],
['黎曼和','改变分割数和取样点，观察矩形和逼近积分。','3.1.2']];
const Q=[
['1.1.3','映射 f 从 {1,2,3} 到 {a,b,c}，分别取像 a,a,c。它具有哪种性质？',['仅单射','仅满射','既非单射也非满射'],2,'输入 1 和 2 具有同一个像，且 b 没有原像。'],
['1.2.1','数列 aₙ=1/n 的极限是多少？',null,'0','对每个 ε>0，取 N≥1/ε，则 n>N 时有 1/n<ε。'],
['1.2.3','以下哪项单独足以保证实数列收敛？',['有界','单调','单调且有界'],2,'单调有界收敛准则同时需要这两项条件。'],
['1.5.1','连续性要求某点处的极限等于什么？',['左侧某个函数值','该点的函数值','导数'],1,'一点连续要求双侧极限存在且等于该点函数值。'],
['2.4.2','对 f(x)=x² 在 [0,2] 应用拉格朗日中值定理，求 c。',null,'1','割线斜率是 2，因此 2c=2。'],
['2.1.3','函数 |x| 在原点是否可导？',['可导','不可导'],1,'左导数是 −1，右导数是 1。'],
['3.1.2','常数函数 f(x)=2 在 [0,3] 上的定积分是多少？',null,'6','矩形面积为 2×3=6。'],
['3.1.3','闭区间上的连续函数是否一定黎曼可积？',['是','否'],0,'这是闭区间连续函数的可积性定理。'],
['4.1.1','方程 y″+y=0 的阶数是多少？',null,'2','方程中最高阶导数是二阶。']];
Q.push(...extra);
const hero=(t,d='')=>`<div class="hero"><span class="tag">工科数学分析基础 · 上册</span><h1>${t}</h1><p>${d}</p></div>`;
const lab=(i)=>`<article><h2>${labs[i][0]}</h2><p>${labs[i][1]}</p><div data-lab="${i}"></div></article>`;
const num=(name,min,max,value,step=1)=>`<label>${name} <input type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
const svg=(content)=>`<svg viewBox="0 0 520 240" role="img" aria-label="交互数学图">${content}</svg>`;
function initLab(box){
 const i=Number(box.dataset.lab);
 box.innerHTML=`<div class="controls">${[
  ['输入 1','输入 2','输入 3'].map((x,j)=>`<label>${x} <select>${['a','b','c'].map((y,k)=>`<option ${j===k?'selected':''}>${y}</option>`).join('')}</select></label>`).join(''),
  num('ε',.03,.5,.15,.01)+num('N',0,40,7),
  num('左端点',0,1.9,.3,.1)+num('右端点',.1,2,1.8,.1),
  num('分割数',1,40,8)+'<label>取样 <select><option value="0">左端</option><option value=".5">中点</option><option value="1">右端</option></select></label>'
 ][i]} <button type="button">重置</button></div><div class="plot"></div><p class="result" aria-live="polite"></p>`;
 const controls=[...box.querySelectorAll('input,select')], initial=controls.map(x=>x.value);
 const line=(x,y,u,v,c='#087f70')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="2"/>`;
 const dot=(x,y,c='#194f86')=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
 const label=(x,y,t)=>`<text x="${x}" y="${y}" fill="#14253a">${t}</text>`;
 function draw(){
  let pic='',message='';
  const [a,b]=controls.map(x=>Number(x.value));
  if(i===0){const values=controls.map(x=>x.value);pic=values.map((x,j)=>line(125,55+j*65,395,55+'abc'.indexOf(x)*65)).join('');for(let j=0;j<3;j++)pic+=label(90,60+65*j,j+1)+label(415,60+65*j,'abc'[j]);message=new Set(values).size===3?'这是双射。':'两个输入共享同一个像，且有目标未被覆盖。';}
  if(i===1){
   const y=t=>120-90*t, cutoff=36+b*10, first=b+1;
   const passes=100<Math.round(a*100)*first;
   pic=`<rect x="${cutoff}" y="25" width="${486-cutoff}" height="174" fill="#e7eef8"/><rect x="36" y="${y(a)}" width="450" height="${180*a}" fill="#bde9db" fill-opacity=".8"/>`
    +line(36,120,486,120,'#687b90')+line(cutoff,25,cutoff,199,'#ac6632')
    +label(38,22,'误差带 |aₙ| < ε')+label(Math.min(448,cutoff+8),194,'尾项')+label(Math.min(455,cutoff+5),219,`N=${b}`)+label(495,126,'n');
   for(let n=1;n<=44;n++)pic+=dot(36+n*10,y(1/n),n<=b?'#8698ac':100>=Math.round(a*100)*n?'#b83737':'#087f70');
   pic+=`<circle cx="${36+first*10}" cy="${y(1/first)}" r="8" fill="none" stroke="${passes?'#087f70':'#b83737'}" stroke-width="2"/>`;
   message=`ε=${a.toFixed(2)}，N=${b}。首个尾项 1/${first} ${passes?'小于':'大于或等于'} ε。${passes?'其后的项更小，整个尾项满足条件。':'圈出的项就是反例。'}`;
  }
  if(i>=2){const x=t=>38+t*220,y=t=>207-t*44;pic=line(38,207,490,207,'#657a91')+line(38,207,38,20,'#657a91');pic+=`<polyline points="${Array.from({length:81},(_,j)=>x(j/40)+','+y((j/40)**2)).join(' ')}" fill="none" stroke="#194f86" stroke-width="3"/>`;
   if(i===2){if(a>=b){message='请选择左端点小于右端点。';}else{const c=(a+b)/2,m=a+b;pic+=line(x(a),y(a*a),x(b),y(b*b),'#a65021')+line(x(c-.2),y(c*c-.2*m),x(c+.2),y(c*c+.2*m))+dot(x(c),y(c*c));message=`c=${c.toFixed(2)}，割线和切线的斜率均为 ${m.toFixed(2)}。`;}}
   else{let sum=0;for(let j=0;j<a;j++){const height=((j+b)/a)**2;sum+=height/a;pic+=`<rect x="${x(j/a)}" y="${y(height)}" width="${220/a}" height="${44*height}" fill="#75cdb4" fill-opacity=".55" stroke="#087f70"/>`;}message=`在 [0,1] 上，矩形和为 ${sum.toFixed(5)}，积分为 1/3。`;}
  }
  box.querySelector('.plot').innerHTML=svg(pic);box.querySelector('.result').textContent=message;
 }
 box.addEventListener('input',draw);box.querySelector('button').onclick=()=>{controls.forEach((x,j)=>x.value=initial[j]);draw();};draw();
 if(i===1||i===3){
  const slider=controls[i===1?1:0], play=document.createElement('button');
  play.type='button';play.textContent='播放演示';box.querySelector('.controls').append(play);
  let timer;
  function stop(){clearInterval(timer);timer=undefined;play.textContent='播放演示';}
  play.onclick=()=>{if(timer){stop();return;}slider.value=slider.min;draw();play.textContent='暂停';timer=setInterval(()=>{if(!box.isConnected||Number(slider.value)>=Number(slider.max)){stop();return;}slider.value=Number(slider.value)+1;draw();},160);};
  box.querySelector('button').addEventListener('click',stop);
 }
}
function initIntermediate(box){
 const slider=box.querySelector('input');
 function draw(){
  const target=Number(slider.value), y=205-target*170, cx=40+440*Math.sqrt(target);
  const curve=Array.from({length:81},(_,j)=>`${40+440*j/80},${205-170*(j/80)**2}`).join(' ');
  box.querySelector('.plot').innerHTML=svg(`<path d="M40 25V205H480" fill="none" stroke="#64748b"/><polyline points="${curve}" fill="none" stroke="#194f86" stroke-width="3"/><path d="M40 ${y}H480 M${cx} ${y}V205" fill="none" stroke="#087f70" stroke-dasharray="5 4"/><circle cx="${cx}" cy="${y}" r="5" fill="#a65021"/>`);
  box.querySelector('output').textContent=`目标值 μ = ${target.toFixed(2)}，交点横坐标 c ≈ ${Math.sqrt(target).toFixed(3)}。`;
 } slider.oninput=draw;draw();
}
function initDelta(box){
 const epsilon=box.querySelector('[name=epsilon]'),delta=box.querySelector('[name=delta]');
 const sx=x=>260+185*x,sy=y=>120-76*y;
 function draw(){
  const e=Number(epsilon.value)/100,d=Number(delta.value)/100,valid=2*Number(delta.value)<=Number(epsilon.value);
  const color=valid?'#087f70':'#b83737';
  box.querySelector('.plot').innerHTML=svg(`<rect x="68" y="${sy(e)}" width="384" height="${152*e}" fill="#c8eee2"/><rect x="${sx(-d)}" y="20" width="${370*d}" height="190" fill="#d7e5fb" fill-opacity=".62"/><path d="M68 120H452 M260 20V210" stroke="#70869c" stroke-dasharray="5 4"/><path d="M${sx(-.65)} ${sy(-1.3)} L${sx(.65)} ${sy(1.3)}" stroke="#245584" stroke-width="2"/><path d="M${sx(-d)} ${sy(-2*d)} L${sx(d)} ${sy(2*d)}" stroke="${color}" stroke-width="4"/><circle cx="260" cy="120" r="5" fill="white" stroke="${color}"/><text x="74" y="38" fill="#14253a">输出误差带 ε</text><text x="320" y="229" fill="#14253a">输入去心邻域 δ</text>`);
  box.querySelector('output').textContent=`ε=${e.toFixed(2)}，δ=${d.toFixed(2)}。邻域边界的输出距离为 ${(2*d).toFixed(2)}。${valid?'边界不包含在邻域内，所有内部点均满足严格不等式。':'绿色误差带包不住红色线段，存在越界点。'}`;
 }
 box.oninput=draw;draw();
}
function initJump(box){
 const select=box.querySelector('select'),out=box.querySelector('output');
 function draw(){
  const jump=select.value==='jump',fixed=select.value==='fixed',right=jump?65:115;
  box.querySelector('.plot').innerHTML=svg(`<path d="M50 195H480 M260 30V210" stroke="#8293a6" stroke-dasharray="5 4"/><path d="M60 169L260 115 M260 ${right}L460 ${right-54}" fill="none" stroke="#195389" stroke-width="3"/><circle cx="260" cy="115" r="6" fill="${fixed?'#087f70':'white'}" stroke="#087f70" stroke-width="2"/>${jump?'<circle cx="260" cy="65" r="6" fill="white" stroke="#087f70" stroke-width="2"/>':''}<text x="275" y="200">x = 0</text>`);
  out.textContent=jump?'左右极限不同，任何点值都无法使函数连续。':fixed?'补上共同极限作为点值后，函数连续。':'左右极限相同，中心处暂未定义。';
 }
 select.onchange=draw;draw();
}
function initSecant(box){
 const slider=box.querySelector('input'),direction=box.querySelector('select'),button=box.querySelector('button');
 const X=x=>45+210*x,Y=y=>205-45*y;
 const curve=Array.from({length:101},(_,i)=>`${X(i/50)},${Y((i/50)**2)}`).join(' ');
 let timer;
 function draw(){
  const h=Number(slider.value)*Number(direction.value)/100,b=1+h;
  const guide=(s,c,dash='')=>`<path d="M${X(.1)} ${Y(1-.9*s)} L${X(1.9)} ${Y(1+.9*s)}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="${dash}"/>`;
  box.querySelector('.plot').innerHTML=svg(`<path d="M45 20V205H465" fill="none" stroke="#8293a6"/><polyline points="${curve}" fill="none" stroke="#195389" stroke-width="3"/>${guide(2,'#087f70','5 4')}${guide(2+h,'#a65021')}<circle cx="${X(1)}" cy="${Y(1)}" r="5" fill="#087f70"/><circle cx="${X(b)}" cy="${Y(b*b)}" r="5" fill="#a65021"/><text x="55" y="28">橙色：割线 · 绿色虚线：切线</text>`);
  box.querySelector('output').textContent=`h = ${h.toFixed(2)}，割线斜率 = ${(2+h).toFixed(2)}，距切线斜率 2 还差 ${Math.abs(h).toFixed(2)}。`;
 }
 function stop(){clearInterval(timer);timer=undefined;button.textContent='播放趋近';}
 button.onclick=()=>{if(timer){stop();return;}if(Number(slider.value)===1)slider.value=60;draw();button.textContent='暂停';timer=setInterval(()=>{if(!box.isConnected||Number(slider.value)<=1){stop();return;}slider.value=Math.max(1,Math.floor(Number(slider.value)*.82));draw();},180);};
 box.oninput=()=>{stop();draw();};draw();
}
function initUniform(box){
 const slider=box.querySelector('input'), out=box.querySelector('output');
 const x=v=>45+v*96,y=v=>205-v*7;
 const path=(fn)=>Array.from({length:51},(_,j)=>`${x(j/10)},${y(fn(j/10))}`).join(' ');
 function draw(){
  const a=Number(slider.value)/10,b=a+.5;
  const marks=(fn,color)=>[a,b].map(v=>`<path d="M${x(v)} 205V${y(fn(v))}" stroke="${color}" stroke-dasharray="3 2"/><circle cx="${x(v)}" cy="${y(fn(v))}" r="5" fill="${color}"/>`).join('');
  box.querySelector('.plot').innerHTML=svg(`<path d="M45 25V205H525" fill="none" stroke="#8293a6"/><polyline points="${path(v=>v)}" fill="none" stroke="#087f70" stroke-width="2"/><polyline points="${path(v=>v*v)}" fill="none" stroke="#195389" stroke-width="2"/>${marks(v=>v,'#087f70')}${marks(v=>v*v,'#195389')}<text x="55" y="25">蓝色 x² · 绿色 x</text>`);
  out.textContent=`两点距离始终为 0.5。直线输出差为 0.5，平方函数输出差为 ${(b*b-a*a).toFixed(2)}。`;
 }
 slider.oninput=draw;draw();
}
function parseNumber(s){const m=/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\s*\/\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/.exec(s.trim().replaceAll('−','-'));return m?Number(m[1])/Number(m[2]??1):NaN;}
try {
const response=await fetch('data.json');if(!response.ok)throw Error();
const {sections,knowledge,visuals,pages,sourceQuestions=[]}=await response.json();
let draftsPromise;
function openDraft(section, whole=false){
 main.innerHTML=hero(whole?'全书文字校对稿':esc(section.title),'扫描初稿。数学公式、术语和插图请同时对照原页。')+`<article class="lesson"><p><a href="#text/${section.id}">返回教材</a> · <a href="#read/${section.id}">对照原页</a></p><div class="controls"><button id="draftPrev">上一页</button><label>PDF 页码 <input id="draftPage" type="number" min="${whole?1:section.pdf_start}" max="${whole?pages.length:section.pdf_end}" value="${section.pdf_start}"></label><button id="draftNext">下一页</button></div><div id="draftBody">正在读取…</div></article>`;
 const input=main.querySelector('#draftPage'),body=main.querySelector('#draftBody');
 const low=Number(input.min),high=Number(input.max);
 draftsPromise??=fetch('drafts.json').then(r=>{if(!r.ok)throw Error();return r.json();}).catch(e=>{draftsPromise=undefined;throw e;});
 async function render(){
  try{
   const list=await draftsPromise,n=Number(input.value);
   const record=Number.isInteger(n)&&n>=low&&n<=high?list[n-1]:null;
   body.innerHTML=record?record.blocks.map(b=>b.kind==='heading'?'<h2>'+esc(b.text)+'</h2>':b.kind==='source-line'?'<div class="draft-line">'+esc(b.text)+'</div>':'<p>'+esc(b.text)+'</p>').join(''):'<p>请选择阅读范围内的页码。</p>';
  }catch{body.textContent='文字校对稿加载失败。';}
 }
 input.oninput=render;
 main.querySelector('#draftPrev').onclick=()=>{input.value=Math.max(low,(Number(input.value)||low)-1);render();};
 main.querySelector('#draftNext').onclick=()=>{input.value=Math.min(high,(Number(input.value)||low)+1);render();};render();
}
Q.push(...sourceQuestions);
const code=i=>i===5?'A':String(i);
const members=i=>sections.filter(s=>s.id.split('.')[0]===code(i));
let quizMode='practice';
side.innerHTML='<h2>教材目录</h2>'+chapters.map((name,i)=>`<details><summary><small>${i===5?'A':'0'+i}</small>${esc(name)}</summary>${members(i).map(s=>`<a data-id="${s.id}"><small>${s.id}</small>${esc(s.title)}</a>`).join('')}</details>`).join('');
function directory(tab,id){
 const module=['kb','quiz','ai'].includes(tab)?tab:'text';
 side.querySelector('h2').textContent={ai:'助教课程范围',text:'教材目录',kb:'知识库目录',quiz:'练习题库目录'}[module];
 side.querySelectorAll('a').forEach(link=>{
  link.href='#'+module+'/'+link.dataset.id;
  if(link.dataset.id===id){link.setAttribute('aria-current','location');link.closest('details').open=true;}
  else link.removeAttribute('aria-current');
 });
}
function show(){
 leaveTutor();
 const [view,id]=location.hash.slice(1).split('/');
 const tab=!view||view==='home'?'home':['kb','quiz','ai'].includes(view)?view:'text';
 document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const section=sections.find(s=>s.id===id);
 document.body.classList.toggle('chat-page',tab==='ai');
 document.body.classList.toggle('landing',tab==='home');
 if(tab==='home'){home(main);window.scrollTo(0,0);return}
 directory(tab,id);
 window.scrollTo(0,0);
 const scope=section?esc(id+'　'+section.title):'';
 if(pages.length&&(view==='draft'||view==='full')){openDraft(section??sections[0],view==='full');return;}
 if(tab==='kb'){
  main.innerHTML=hero('知识库',scope||'按名称查找概念、定理、公式与解题方法。')+'<h2>知识点列表</h2><label>搜索 <input type="search" id="query" placeholder="例如 中值定理"></label> <label>类型 <select id="type"><option value="">全部</option>'+[...new Set(knowledge.map(k=>k.type))].map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label><p id="count"></p><div class="grid" id="cards"></div>';
  network(main,knowledge,chapters,members,notes,section,esc);
  const query=main.querySelector('#query'),type=main.querySelector('#type');
  const filter=()=>{const found=knowledge.filter(k=>(!section||section.id===k.section_id)&&(!type.value||k.type===type.value)&&[k.title,k.section_title,k.id,notes[k.title]].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()));main.querySelector('#count').textContent=found.length?found.length+' 项':'此范围暂无匹配的知识点。';main.querySelector('#cards').innerHTML=found.map(k=>`<div class="card"><div class="tag">${esc(k.type)}</div><h3>${esc(k.title)}</h3>${Object.hasOwn(notes,k.title)?'<p>'+esc(notes[k.title])+'</p>':''}<p>印刷页 ${k.print_start}–${k.print_end}</p><a href="#text/${k.section_id}">查看教材</a>　<button data-locate="${k.id}">查看关联</button></div>`).join('');};
  query.oninput=type.onchange=filter;filter();
 }else if(tab==='quiz'){
  main.innerHTML=hero('练习题库',scope||'按章节或知识点练习。题目采用统一编号。')+`<div class="controls"><label>题组 <select id="mode"><option value="practice">章节练习</option><option value="test">章节测试</option><option value="unit">单元综合</option></select></label><label>章节 <select id="chapter">${chapters.map((s,i)=>`<option value="${code(i)}">${s}</option>`).join('')}</select></label><label>知识点 <select id="topic"></select></label></div><p id="quizCount" aria-live="polite"></p><section id="score" aria-label="本组成绩"></section><div id="questions"></div>`;
  const topic=main.querySelector('#topic'),chapter=main.querySelector('#chapter'),mode=main.querySelector('#mode');
  mode.value=quizMode;
  chapter.value=section?id.split('.')[0]:chapters.some((_,i)=>id==='ch'+code(i))?id.slice(2):'1';
  function updateTopics(preferred=''){const ids=sections.map(s=>s.id).filter(s=>s.split('.')[0]===chapter.value);topic.innerHTML='<option value="">全章</option>'+ids.map(s=>`<option value="${s}">${esc(sections.find(x=>x.id===s)?.title||s)}</option>`).join('');topic.value=ids.includes(preferred)?preferred:'';drawQuestions();}
  function drawQuestions(){
   const selected=Q.map((q,j)=>({q,j})).filter(({q:[s,,,,,kind='practice']})=>s.split('.')[0]===chapter.value&&(!topic.value||topic.value===s)&&kind===mode.value);
   main.querySelector('#quizCount').textContent=selected.length?`共 ${selected.length} 题，每题等分。得分 = 正确题数 ÷ 总题数 × 100。修改后需重新提交，刷新页面清空记录。`:'此范围暂无题目，请切换知识点或题组。';
   main.querySelector('#questions').innerHTML=selected.map(({q:[,stem,choices],j})=>`<article><form data-q="${j}"><span class="tag">第 ${String(j+1).padStart(3,'0')} 题 · ${choices?'单选':'填空'}</span><h3>${esc(stem)}</h3>${choices?choices.map((c,k)=>`<label><input type="radio" name="answer" value="${k}" required> ${'ABCD'[k]}. ${esc(c)}</label><br>`).join(''):'<label>答案 <input name="answer" required inputmode="decimal" placeholder="数字或分数"></label>'}<p><button>提交答案</button> <button type="reset">重答</button></p><p class="result" aria-live="polite"></p></form></article>`).join('');
   scoreQuestions(main,selected,parseNumber);
  }
  chapter.onchange=()=>{location.hash='quiz/ch'+chapter.value};
  topic.onchange=()=>{location.hash='quiz/'+(topic.value||'ch'+chapter.value)};
  mode.onchange=()=>{quizMode=mode.value;drawQuestions()};updateTopics(id);
  }else if(tab==='ai'){
 main.innerHTML=hero('AI 助教',scope||'从左侧选择小节，或直接提出数学分析问题。');
 tutor(main,section,knowledge.find(k=>k.section_id===id&&k.id===location.hash.split('/')[2]),sections,knowledge);
 }
 else if(!section){
  const curve=f=>Array.from({length:201},(_,i)=>[i*2,100-60*f((i-100)*.035)].join(',')).join(' ');
  main.innerHTML=`<div class="cover"><div><span>教材学习　/　第三版 · 上册</span><h1>工科数学分析基础</h1><a href="#text/0">从绪论开始 →</a></div>
  <a class="illustration" href="#text/${visuals[61].section_id}/61"><svg viewBox="0 0 400 200" aria-hidden="true"><path d="M0 100H400 M200 10V190" stroke="#779cc8"/><polyline points="${curve(Math.sin)}" fill="none" stroke="white" stroke-width="3"/><polyline points="${curve(x=>x-x**3/6+x**5/120)}" fill="none" stroke="#ffcd84" stroke-width="2.5" stroke-dasharray="6 4"/></svg><span>sin x 与五阶泰勒多项式　▷ 播放演示</span></a></div>
  <h2 class="index-title">章节导读 <small>${sections.length} 个小节</small></h2><div class="chapter-list">${chapters.map((name,i)=>`<a href="#text/${members(i)[0].id}"><b>${i===5?'A':'0'+i}</b><span>${esc(name)}<small>${members(i).length} 个小节</small></span>→</a>`).join('')}</div>
  <details class="demo-index"><summary>全部动态演示 · ${visuals.length} 项</summary>${visuals.map((v,i)=>`<div><a href="#text/${v.section_id}/${i}">${v.section_id} · ${esc(v.title)}</a></div>`).join('')}</details>`;
 }
 else{
  const local=pages.filter(p=>p.pdf_page>=section.pdf_start&&p.pdf_page<=section.pdf_end);
  const formatted=Object.hasOwn(lessons,id), read=view==='read';
  if(!formatted&&!read&&local.length){openDraft(section);return;}
  if(formatted&&!read){
   main.innerHTML=`<article class="lesson"><div class="tag">教材学习 · ${esc(id)}</div><h1>${esc(section.title)}</h1><p class="note">教材印刷页 ${section.print_start}–${section.print_end} · 网页校订节选</p><div class="lesson-links"><a href="#kb/${id}">知识库</a> · <a href="#quiz/${id}">相关练习</a>${local.length?` · <a href="#read/${id}">对照原书</a>`:''}</div>${lessons[id](lab,`<section class="experiment" data-intermediate><h3>实验 · 在连续图像上寻找介值</h3><p>固定 f(x)=x² 和区间 [0,1]，移动目标高度。</p>${num('目标高度 μ',.01,.99,.45,.01)}<div class="plot"></div><output aria-live="polite"></output></section>`)}</article>`;
   if(local.length){const link=document.createElement('a');link.href='#draft/'+id;link.textContent='查看本节扫描初稿';main.querySelector('.lesson-links').append(' · ',link);}
   else main.querySelectorAll('[data-original-figure]').forEach(figure=>figure.remove());
   mountExperiment(main.querySelector('.lesson'),id);
   mountMotion(main,id,visuals);
   main.querySelectorAll('[data-lab]').forEach(initLab);
   const intermediate=main.querySelector('[data-intermediate]');if(intermediate)initIntermediate(intermediate);
   const delta=main.querySelector('[data-delta]');if(delta)initDelta(delta);
   const jump=main.querySelector('[data-jump]');if(jump)initJump(jump);
   const secant=main.querySelector('[data-secant]');if(secant)initSecant(secant);
   const uniform=main.querySelector('[data-uniform]');if(uniform)initUniform(uniform);
   const sets=main.querySelector('[data-sets]');
   if(sets){
    const op=sets.querySelector('select'),out=sets.querySelector('output');
    const left=[1,2,3],right=[3,4],universe=[1,2,3,4,5];
    const results=[[...new Set([...left,...right])],left.filter(x=>right.includes(x)),left.filter(x=>!right.includes(x)),universe.filter(x=>!left.includes(x))];
    const update=()=>out.textContent='{'+results[op.selectedIndex].join(', ')+'}';
    op.onchange=update;update();
   }
   window.scrollTo(0,0);return;
  }
  const proposals=visuals.filter(v=>v.section_id===id);
  main.innerHTML=hero(esc(section.title),`印刷页 ${section.print_start}–${section.print_end} · 教材小节 ${section.id}`)+`<p><a href="#kb/${id}">查看相关知识</a> ${Q.some(q=>q[0]===id)?` · <a href="#quiz/${id}">做相关练习</a>`:''} · <a href="#read/${id}">按 PDF 页码读全书</a></p>`+labs.map((l,i)=>l[2]===id?lab(i):'').join('')+(proposals.length?`<article><details><summary>本节交互设计清单</summary><ul>${proposals.map(v=>'<li>'+esc(v.title)+'</li>').join('')}</ul></details></article>`:'')+
  (local.length?`<article class="reader"><h2>教材阅读</h2><div class="controls"><button id="prev">上一页</button><label>PDF 页码 <input id="page" type="number" min="${view==='read'?1:section.pdf_start}" max="${view==='read'?pages.length:section.pdf_end}" value="${section.pdf_start}"></label><button id="next">下一页</button><label><input id="large" type="checkbox"> 放大原页</label></div><div class="book-paper" id="pageImage"></div><details><summary>查看可复制文字和 OCR 校对提示</summary><p class="note">文字识别可能错读符号或打乱行序。公式和插图以原书页为准。</p><div id="pageText" class="ocr"></div></details></article>`:'<article>教材原页可在本地阅读。</article>');
  if(!read)mountMotion(main,id,visuals);
  if(formatted&&read){const link=document.createElement('a');link.href='#text/'+id;link.textContent='返回网页正文';main.querySelector('.hero').after(link);}
  const p=main.querySelector('#page');if(p){
   const low=Number(p.min),high=Number(p.max),paper=main.querySelector('#pageImage');
   const display=()=>{const n=Number(p.value),record=Number.isInteger(n)&&n>=low&&n<=high?pages[n-1]:null;paper.innerHTML=record?`<img src="book/${n}.jpg" alt="教材原书 PDF 第 ${n} 页，含原始图文和公式">`:'<p role="status">请输入当前阅读范围内的页码。</p>';main.querySelector('#pageText').textContent=record?.text??'';main.querySelector('#prev').disabled=n<=low;main.querySelector('#next').disabled=n>=high;};
   p.oninput=display;main.querySelector('#prev').onclick=()=>{p.value=Math.max(low,(Number(p.value)||low)-1);display();};main.querySelector('#next').onclick=()=>{p.value=Math.min(high,(Number(p.value)||low)+1);display();};main.querySelector('#large').onchange=e=>paper.classList.toggle('large',e.target.checked);display();
  }
 }
 main.querySelectorAll('[data-lab]').forEach(initLab);
 if(!section&&tab==='text'&&pages.length){const link=document.createElement('a');link.href='#full';link.textContent='浏览全书文字校对稿（含附录、习题与答案）';main.append(link);}
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',show);show();
}catch(e){console.error(e);main.textContent='课程数据加载失败。请通过本地 HTTP 服务打开网页。';}

