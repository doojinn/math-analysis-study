const blue='#67d6ff', gold='#ffc281', pink='#ff92b6';
const format=x=>Math.abs(x)<1e-12?'0':Number(x.toPrecision(5)).toString();
const slider=(label,min,max,value,step)=>({label,min,max,value,step});

function chart(xmin,xmax,ymin,ymax){
 const X=x=>54+620*(x-xmin)/(xmax-xmin);
 const Y=y=>245-220*(y-ymin)/(ymax-ymin);
 const line=(a,b,c,d,color,dash='')=>`<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${color}" stroke-dasharray="${dash}"/>`;
 const curve=(fn,color,from=xmin,to=xmax)=>`<polyline fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round" points="${Array.from({length:161},(_,i)=>{const x=from+(to-from)*i/160;return X(x)+','+Y(fn(x));}).join(' ')}"/>`;
 const dot=(x,y,color)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="${color}"/>`;
 const rect=(a,b,c,d,color)=>`<rect x="${X(a)}" y="${Y(d)}" width="${X(c)-X(a)}" height="${Y(b)-Y(d)}" fill="${color}" fill-opacity=".23" stroke="${color}"/>`;
 const grid=(min,max,draw)=>Array.from({length:7},(_,i)=>draw(min+(max-min)*i/6)).join('');
 const xGrid=grid(xmin,xmax,x=>line(x,ymin,x,ymax,'#32435a')+`<text x="${X(x)}" y="266" text-anchor="middle">${format(x)}</text>`);
 const yGrid=grid(ymin,ymax,y=>line(xmin,y,xmax,y,'#32435a')+`<text x="44" y="${Y(y)+4}" text-anchor="end">${format(y)}</text>`);
 const axes=(ymin<=0&&ymax>=0?line(xmin,0,xmax,0,'#8191a7'):'')+(xmin<=0&&xmax>=0?line(0,ymin,0,ymax,'#8191a7'):'');
 return {line,curve,dot,rect,render:(description,body)=>`<svg viewBox="0 0 704 282" role="img" aria-label="${description}"><defs><clipPath id="math-experiment-clip"><rect x="54" y="25" width="620" height="220"/></clipPath></defs>${xGrid}${yGrid}${axes}<g clip-path="url(#math-experiment-clip)">${body}</g></svg>`};
}

const taylorFunctions=[
 {name:'cos x',fn:Math.cos,derivative:(a,k)=>[Math.cos(a),-Math.sin(a),-Math.cos(a),Math.sin(a)][k%4],range:[-3,3]},
 {name:'sin x',fn:Math.sin,derivative:(a,k)=>[Math.sin(a),Math.cos(a),-Math.sin(a),-Math.cos(a)][k%4],range:[-3,3]},
 {name:'exp x',fn:Math.exp,derivative:a=>Math.exp(a),range:[-2,2]},
];
const factorial=n=>Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a*b,1);
export function taylorCoefficients(derivative,a,n){
 return Array.from({length:n+1},(_,k)=>derivative(a,k)/factorial(k));
}
function taylor(lockCenter=false){
 return {
 title:'泰勒多项式如何长出来', prompt:'逐阶加入一项，观察它怎样改变曲线，又怎样保留已经匹配的低阶导数。',
 choices:taylorFunctions.map(f=>f.name),
 sliders:[slider('匹配到第 n 阶',0,8,0,1),slider('观察点 x',-2,2,1.65,.05),
 ...(lockCenter?[]:[slider('展开点 a',-1,1,0,.05)])],
 legend:['目标函数','当前多项式','同一 x 处的误差'],
 render([n,x,a=0],choice){
  const {fn,derivative,range}=taylorFunctions[choice];
  const coefficients=taylorCoefficients(derivative,a,n);
  const polynomial=x=>coefficients.reduceRight((value,c)=>value*(x-a)+c,0);
  const value=polynomial(x), actual=fn(x);
  const g=chart(...range,choice===2?-2:-2,choice===2?8:2);
  const graphic=g.render('目标函数、泰勒多项式、展开点与观察点的误差',
   g.line(a,-2,a,8,'#8191a7','5 5')+g.curve(fn,blue)+g.curve(polynomial,gold)+
   g.line(x,actual,x,value,pink,'4 3')+g.dot(a,fn(a),blue)+g.dot(x,actual,blue)+g.dot(x,value,gold));
  const term=coefficients.map((c,k)=>`<span class="${k===n?'active-term':''}">${k&&c>=0?'+ ':''}${format(c)}${k?`(x−a)${k>1?`<sup>${k}</sup>`:''}`:''}</span>`).join(' ');
  const reason=n===0?'代入 x=a，所有含 (x−a) 的项都消失，所以常数项必须等于 f(a)。':
   `(x−a)<sup>${n}</sup> 的前 ${n-1} 阶导数及函数值在 a 处都为零（只在 n 阶留下 ${n}!）。因此新系数取 f<sup>(${n})</sup>(a)/${n}!，之前的匹配仍成立。`;
  return {graphic,detail:`<strong>P<sub>${n}</sub>(x) = ${term}</strong><p>${reason}</p>`,
   result:`a = ${format(a)}，x = ${format(x)} ｜ f(x) = ${format(actual)} ｜ Pₙ(x) = ${format(value)} ｜ 绝对误差 ${format(Math.abs(value-actual))}`};
 }};
}

const quadratic=x=>x*x;
function riemann(){
 return {title:'让矩形铺满曲线下方',prompt:'改变分割数量和取样位置，比较矩形面积与 ∫₀¹ x² dx。',
 choices:['左端点','中点','右端点'],sliders:[slider('子区间数',1,48,5,1)],legend:['y = x²','矩形取样'],
 render([n],choice){
  const g=chart(0,1,0,1.2); let sum=0;
  const cells=Array.from({length:n},(_,k)=>{
   const left=k/n, right=(k+1)/n, sample=(k+choice/2)/n, height=quadratic(sample);
   sum+=height/n;
   return g.rect(left,0,right,height,gold)+g.dot(sample,height,gold);
  }).join('');
  return {graphic:g.render('定积分的矩形近似',cells+g.curve(quadratic,blue)),result:`和式 ${format(sum)} ｜ 精确值 1/3 ｜ 绝对误差 ${format(Math.abs(sum-1/3))}`};
 }};
}

const models={
 '2.5.1':taylor(), '2.5.2':taylor(true),
 '3.1.1':riemann(), '3.1.2':riemann(),
 '1.1.6':{
  title:'交换坐标，得到反函数',prompt:'移动原函数上的点，观察反射点和两条曲线。',
  sliders:[slider('原函数输入 x',0,2,1.4,.05)],legend:['y = x²（x ≥ 0）','y = √x','反射连线'],
  render([x]){
   const y=x*x,g=chart(0,4,0,4);
   return {graphic:g.render('平方函数限制支和平方根关于 y=x 对称',g.line(0,0,4,4,'#8191a7','5 4')+g.curve(quadratic,blue,0,2)+g.curve(Math.sqrt,gold)+g.line(x,y,y,x,pink)+g.dot(x,y,blue)+g.dot(y,x,gold)),result:`P = (${format(x)}, ${format(y)})，Q = (${format(y)}, ${format(x)})`};
  }
 },
 '2.4.2':{
  title:'寻找与割线平行的切线',prompt:'在 y=x³ 上移动右端点 b。固定左端点为 0，同时观察满足拉格朗日中值定理的点。',
  sliders:[slider('右端点 b',.2,2,1.65,.05)],legend:['y = x³','割线','平行切线'],
  render([b]){
   const c=b/Math.sqrt(3), slope=b*b, fn=x=>x**3,g=chart(0,2,0,8);
   return {graphic:g.render('曲线和斜率相等的割线、切线',g.curve(fn,blue)+g.line(0,0,b,fn(b),gold)+g.curve(x=>fn(c)+slope*(x-c),pink,c-.55,c+.55)+g.dot(c,fn(c),pink)+g.dot(b,fn(b),gold)),result:`c = b/√3 ≈ ${format(c)} ｜ 割线斜率 b² = ${format(slope)} ｜ f′(c) = 3c²`};
  }
 },
 '3.2.2':{
  title:'累积面积怎样增长',prompt:'移动积分上限 t。左轴共用同一数值尺度，比较被积函数、累积函数和累积函数的切线。',
  sliders:[slider('积分上限 t',0,2,1.3,.05)],legend:['f(x) = x²','F(x) = x³/3','F 在 t 处的切线'],
  render([t]){
   const F=x=>x**3/3,g=chart(0,2,0,4);
   const area=Array.from({length:80},(_,k)=>g.rect(k*t/80,0,(k+1)*t/80,quadratic(k*t/80),blue).replace('stroke="#67d6ff"','stroke="none"')).join('');
   return {graphic:g.render('积分累积函数及其切线斜率',area+g.curve(quadratic,blue)+g.curve(F,gold)+g.curve(x=>F(t)+t*t*(x-t),pink,t-.5,t+.5)+g.dot(t,F(t),gold)+g.dot(t,t*t,blue)),result:`F(t) = ${format(F(t))} ｜ 切线斜率 F′(t) = f(t) = ${format(t*t)}`};
  }
 },
 '3.5.1':{
  title:'同样趋零，面积为何不同',prompt:'比较 1/x 和 1/x²。把截断点推远，观察从 1 累积到截断点的面积。',
  choices:['1/x','1/x²'],sliders:[slider('截断点 b',2,25,6,1)],legend:['被积函数','截断区间内的面积'],
  render([b],choice){
   const fn=x=>1/x**(choice+1),g=chart(1,25,0,1.2);
   const area=Array.from({length:100},(_,k)=>{const x=1+k*(b-1)/100;return g.rect(x,0,x+(b-1)/100,fn(x),gold).replace('stroke="#ffc281"','stroke="none"');}).join('');
   return {graphic:g.render('反常积分的截断面积',area+g.curve(fn,blue)+g.dot(b,fn(b),gold)),result:choice?`面积 = 1 − 1/b = ${format(1-1/b)}，随 b 增大趋于 1。`:`面积 = ln b = ${format(Math.log(b))}，随 b 增大无界。`};
  }
 }
};

export function mountExperiment(article,id){
 const model=models[id];
 if(!model)return;
 const panel=document.createElement('section');
 panel.className='math-experiment';
 panel.innerHTML=`<h2>${model.title}</h2><p>${model.prompt}</p><div class="math-controls">
 ${model.choices?`<label>选择 <select>${model.choices.map(c=>`<option>${c}</option>`).join('')}</select></label>`:''}
 ${model.sliders.map(({label,min,max,step,value})=>`<label>${label} <span></span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}
 </div><div class="math-actions"><button type="button" data-step="-1">上一步</button><button type="button" data-play aria-pressed="false">播放</button><button type="button" data-step="1">下一步</button><button type="button" data-reset>重置</button></div>
 <div class="math-legend">${model.legend.map((label,i)=>`<span style="--swatch:${[blue,gold,pink][i]}">${label}</span>`).join('')}</div>
 <div class="math-graphic"></div><div class="math-detail"></div><output aria-live="polite"></output>`;
 article.querySelector('h2')?.insertAdjacentElement('beforebegin',panel) || article.append(panel);
 const inputs=[...panel.querySelectorAll('input')], choice=panel.querySelector('select');
 const play=panel.querySelector('[data-play]');
 const [primary]=inputs;
 let timer;
 const stop=()=>{clearInterval(timer);timer=undefined;play.textContent='播放';play.setAttribute('aria-pressed','false');};
 function draw(){
  const values=inputs.map(input=>input.valueAsNumber);
  const {graphic,result,detail}=model.render(values,choice?.selectedIndex??0);
  inputs.forEach((input,i)=>input.previousElementSibling.textContent=format(values[i]));
  panel.querySelector('.math-graphic').innerHTML=graphic;
  panel.querySelector('.math-detail').innerHTML=detail??'';
  panel.querySelector('output').textContent=result;
 }
 function step(direction){
  primary.value=String(primary.valueAsNumber+direction*Number(primary.step));
  draw();
 }
 panel.addEventListener('input',()=>{stop();draw();});
 panel.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{stop();step(Number(button.dataset.step));});
 panel.querySelector('[data-reset]').onclick=()=>{stop();inputs.forEach((input,i)=>input.value=model.sliders[i].value);if(choice)choice.selectedIndex=0;draw();};
 play.onclick=()=>{
  if(timer){stop();return;}
  if(primary.valueAsNumber>=Number(primary.max)){primary.value=primary.min;draw();}
  play.textContent='暂停';play.setAttribute('aria-pressed','true');
  timer=setInterval(()=>{
   if(!panel.isConnected||primary.valueAsNumber>=Number(primary.max)){stop();return;}
   step(1);
  },id.startsWith('2.5')?1400:450);
 };
 draw();
}
