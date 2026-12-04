const {sin,cos,exp,log,sqrt,abs,PI,floor,min,max}=Math;
const C=['#63ddff','#ffbe75','#ec91cf','#81edbf'];
const fmt=x=>Number(x.toPrecision(4)).toString();
const scenes={};
function add(id,title,draw,options=[]){scenes[id]={title,draw,options}}
function plot(id,title,range,functions,labels,options=[],reverse=false){
 add(id,title,(g,t,q)=>{
  const [a,b,c,d]=range;
  g.axes(a,b,c,d);
  const x=a+(b-a)*(reverse?1-t:t);
  g.line(x,c,x,d,3,true);
  return ['x = '+fmt(x),...functions.map((fn,k)=>{
   const f=u=>fn(u,q);
   g.curve(f,C[k]+"55");g.curve(f,k,reverse?b:a,x);g.point(x,f(x),k);
   return labels[k]+' = '+fmt(f(x));
  })];
 },options)
}
function painter(canvas){
 const ctx=canvas.getContext('2d'), w=canvas.clientWidth||700,h=canvas.clientHeight||300,r=devicePixelRatio;
 if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
 ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);ctx.save();
 let X,Y,left,right;
 const color=k=>C[k]??k;
 function path(points,k,width=2.5,dashed=false,fill=false){
  ctx.beginPath();let start=true;
  for(const [x,y] of points){
   if(!Number.isFinite(x+y)){start=true;continue}
   if(start)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y));start=false;
  }
  ctx.strokeStyle=color(k);ctx.lineWidth=width;ctx.setLineDash(dashed?[5,5]:[]);
  if(fill){ctx.fillStyle=color(k)+'44';ctx.fill()}ctx.stroke();ctx.setLineDash([]);
 }
 const line=(a,b,c,d,k,dash=false)=>path([[a,b],[c,d]],k,dash?1.3:2,dash);
 function axes(a,b,c,d,equal=false){
  left=a;right=b;
  let sx=(w-80)/(b-a),sy=(h-60)/(d-c);
  if(equal)sx=sy=min(sx,sy);
  X=x=>w/2+12+(x-(a+b)/2)*sx;Y=y=>h/2-5-(y-(c+d)/2)*sy;
  ctx.font='12px system-ui';ctx.fillStyle='#b1c6dc';
  for(let j=0;j<=4;j++){
   const x=a+(b-a)*j/4,y=c+(d-c)*j/4;
   path([[x,c],[x,d]],'#294058',1);path([[a,y],[b,y]],'#294058',1);
   ctx.textAlign='center';ctx.fillText(fmt(x),X(x),Y(c)+20);
   ctx.textAlign='right';ctx.fillText(fmt(y),X(a)-8,Y(y)+4);
  }
  if(a<=0&&b>=0)line(0,c,0,d,'#607992');
  if(c<=0&&d>=0)line(a,0,b,0,'#607992');
  ctx.beginPath();ctx.rect(X(a)-6,Y(d)-6,X(b)-X(a)+12,Y(c)-Y(d)+12);ctx.clip();
 }
 function point(x,y,k){ctx.beginPath();ctx.arc(X(x),Y(y),5,0,2*PI);ctx.fillStyle=color(k);ctx.fill();ctx.strokeStyle='#101d2d';ctx.lineWidth=1.5;ctx.stroke()}
 const param=(fn,k,a,b)=>path(Array.from({length:301},(_,j)=>fn(a+(b-a)*j/300)),k);
 const curve=(fn,k,a=left,b=right)=>param(x=>[x,fn(x)],k,a,b);
 const box=(a,b,c,d,k)=>path([[a,b],[a,d],[c,d],[c,b],[a,b]],k,1,false,true);
 return {axes,line,point,param,curve,box,path,end:()=>ctx.restore()}
}
const sq=x=>x*x,cube=x=>x**3,one=()=>1,zero=()=>0;
const unit=[0,1,0,1],signed=[-2,2,-4,4];
plot(3,'|x+1| ≤ |x|+1',[-2,2,0,3],[x=>abs(x+1),x=>abs(x)+1],['直接距离','分段距离']);
plot(7,'沿抛物线读取输出',signed,[sq],['x²']);
plot(9,'同样前进 0.2，改变量相同吗？',[-2,2,-1,1],[()=>.4,x=>.4*x+.04],['2x 的增量','x² 的增量']);
plot(10,'先平方再取正弦，与反向复合',signed,[sq,x=>sin(x*x),x=>sin(x)**2],['中间量 x²','sin(x²)','sin²x']);
plot(12,'双曲函数的奇偶与单调性',signed,[Math.sinh,Math.cosh,Math.tanh],['sh','ch','th']);
plot(23,'向右走，振荡幅度逐渐缩小',[1,25,-1,1],[x=>sin(x)/x,x=>1/x,x=>-1/x],['sin x / x','上界','下界']);
plot(24,'x → 0 时，和与积怎样变化？',unit,[x=>x,x=>1-x,x=>x*(1-x),one],['x','1−x','积','和'],[],true);
plot(25,'弧度制下 cos x ≤ sin x / x ≤ 1',[.001,1.5,0,1],[cos,x=>sin(x)/x,one],['下界','比值','上界'],[],true);
plot(26,'(1+1/x)ˣ 逼近 e',[1,80,2,3],[x=>(1+1/x)**x,()=>Math.E],['幂','e']);
plot(28,'振荡被 ±x 夹住',[.01,1,-1,1],[x=>x*sin(1/x),x=>x,x=>-x],['x sin(1/x)','上界','下界'],[],true);
plot(29,'用比值比较 x² 和 x',[.001,1,0,1],[sq,x=>x],['x²','x²/x'],[],true);
plot(30,'相消后直接替换会丢失主项',[.01,1,0,.2],[x=>(x-sin(x))/x**3,zero],['(x−sin x)/x³','替换后'],[],true);
plot(31,'无界振荡仍反复回到零',[0,24,-24,24],[x=>x*sin(x),x=>x],['x sin x','x']);
plot(33,'平方根复合只取 1−x² ≥ 0',[-1,1,0,1],[x=>1-x*x,x=>sqrt(max(0,1-x*x))],['内层','平方根']);
plot(34,'闭区间端点也参与最值比较',[-1,2,0,4],[sq],['x²（最小 0，最大 4）']);
plot(36,'固定输入间距 0.1，输出间距能否统一控制？',[0,20,0,5],[x=>.2*x+.01,()=>.1],['平方函数的差','恒等函数的差']);
plot(42,'简谐运动的三条时间曲线',[0,2*PI,-1,1],[sin,cos,x=>-sin(x)],['位置','速度','加速度']);
plot(44,'y=sin(x²)，两层变化率相乘',signed,[x=>2*x,x=>cos(x*x),x=>2*x*cos(x*x)],['内层导数','外层导数','乘积']);
plot(45,'平方函数与反函数在对应点的斜率',[.25,2,0,4],[x=>2*x,x=>1/(2*x),one],['原斜率','逆斜率','积']);
plot(46,'exp(sin x) 的求导链',signed,[sin,x=>exp(sin(x)),x=>exp(sin(x))*cos(x)],['内层','复合值','导数']);
plot(47,'逐阶求导，相位如何变化？',[-PI,PI,-1,1],[sin,cos,x=>-sin(x),x=>-cos(x)],['原函数','一阶','二阶','三阶']);
plot(50,'半径匀速增长：r=t，A=πr²',[0,2,0,14],[x=>PI*x*x,x=>2*PI*x],['面积','面积变化率']);
plot(51,'x² 在 1 处：横轴为增量 h',[-1,1,-2,3],[x=>2*x+x*x,x=>2*x,sq],['Δy','dy','差']);
plot(52,'u=x²，y=u²，取 dx=0.1',[0,2,0,4],[x=>.2*x,x=>.4*x**3],['du','dy=2u du']);
plot(53,'y=u²，u=x²，二阶链式法则',[0,1,0,12],[x=>8*x*x,x=>4*x*x,x=>12*x*x],['2(u′)²','2u u″','y″']);
plot(54,'在 1 附近线性估计 √x',[.2,2,0,2],[sqrt,x=>(1+x)/2,x=>(1+x)/2-sqrt(x)],['真值','线性估计','误差']);
plot(55,'原点导数都为零，是否都是极值？',[-1,1,-1,1],[sq,cube],['x²','x³']);
plot(60,'0/0 型：比较原比值与导数比',[.001,1.5,0,1],[x=>sin(x)/x,cos],['sin x / x','cos x'],[],true);
plot(64,'消去常数与一次项，留下二次主项',[.001,1,0,1],[x=>(Math.expm1(x)-x)/x**2,()=>.5],['(eˣ−1−x)/x²','二次系数'],[],true);
for(const id of [65,66,68])plot(id,['导数符号与增减','驻点 ±1 的二阶判别','二阶导数在原点变号'][[65,66,68].indexOf(id)],[-1.5,1.5,-9,9],[x=>x**3-3*x,x=>3*x*x-3,x=>6*x],['x³−3x','一阶','二阶']);
plot(69,'曲线与斜渐近线的间距',[.2,8,0,10],[x=>x+1/x,x=>x,x=>1/x],['曲线','渐近线','间距']);

function group(ids,fn,options=[]){for(const i of ids)add(i,'',(g,t,q)=>fn(i,g,t,q),options)}
group([1,2,4,5,19,35],(i,g,t,q)=>{
 g.axes(-2,3,0,3)
 const seg=(a,b,y,k)=>{g.line(a,y,b,y,k);g.point(a,y,k);g.point(b,y,k)}
 let x=3*t-2
 if(i===1){seg(-1,1,2.5,0);seg(x,x+2,1.5,1);let a=max(-1,x),b=min(1,x+2);seg(a,b,.5,2);return ['移动闭区间 B','A','B','交集 ['+fmt(a)+', '+fmt(b)+']']}
 if(i===2){let r=2-1.95*t;seg(-r,r,1,0);g.point(0,1,1);return ['闭邻域 |x| ≤ r','r = '+fmt(r)]}
 if(i===4){seg(0,1,1,0);x=2-2*t;g.line(x,0,x,3,1);return ['[0,1] 的最小上界为 1','候选 '+fmt(x),x>=1?'是上界':'反例 x = 1']}
 let a=0,b=2,n=floor(t*9)
 for(let j=0;j<=n;j++){if(j){let m=(a+b)/2;if(m*m<2)a=m;else b=m}seg(a,b,2.9-j*.30,j===n?1:0)}
 g.line(sqrt(2),0,sqrt(2),3,3,true);return ['按中点平方与 2 的大小二分，有理端点夹住 √2','第 '+n+' 次','宽 '+fmt(b-a)]
})
group([6],(_,g,t,q)=>{
 g.axes(0,1,0,4)
 for(let j=1;j<=3;j++){let y=q===1?2:4-j;g.line(0,j,1,y,j-1);g.point(0,j,0);g.point(1,j,1);g.point(t,j+t*(y-j),3)}
 return ['从左到右追踪每个输入的唯一像',q?'三个输入同像':'一一对应']
},['双射','常值'])
group([8,121],(_,g,t,q)=>{
 g.axes(0,1,0,1);let n=2+floor(48*t)
 for(let j=0;j<n;j++){let x=(j+(q?sqrt(2)/2:.5))/n;g.point(x,1-q,q)}
 return ['每格都含两类点，有限采样不能代表全图','等分 '+n+' 格','和 = '+(1-q)]
},['有理中点','无理偏移'])
group([13,14,15,16,17,18,27],(i,g,t,q)=>{
 g.axes(0,40,-1,1)
 let e=(500-Math.round(450*t))/1000,n=1+floor(39*t),osc=[14,15,16,27].includes(i)
 if(i<=14)g.box(0,40,-e,e,3)
 for(let j=1;j<=40;j++){
 let y=i===18?1-.85**j:(-1)**j/(osc?1:j)
 if(i===17){g.point(j,1/j,1);g.point(j,-1/j,2);y=sin(j)/j}
 g.point(j,y,i===15&&j%2!==q?'#465369':j===n?3:0)}
 g.line(n,-1,n,1,3,true)
 return [{13:'(−1)ⁿ/n，n > ⌊1/ε⌋ 保证严格进带',14:'(−1)ⁿ 总在零附近的带外',15:'奇偶子列各自恒定',16:'有界但不收敛，奇偶子列极限不同',17:'±1/n 夹住 sin(n)/n',18:'a₀=0，下一项为 0.85aₙ+0.15，递增趋于 1',27:'沿 xₙ=1/n，cos(π/xₙ) 交替取 ±1，故零点处无极限'}[i],'n = '+n,...(i<=14?['ε ≈ '+fmt(e),...(i===13?['N = '+floor(1/e)]:[])]:[])]
})
scenes[15].options=['偶数项','奇数项']
group([20],(_,g,t,q)=>{
 g.axes(0,8,0,8,true);let n=1+floor(30*t),f=j=>q?(-1)**j:1/j,m=0
 for(let a=0;a<8;a++)for(let b=0;b<8;b++){let d=abs(f(n+a)-f(n+b));m=max(m,d);g.box(a,a+1,b,b+1,d<.05?0:1)}
 g.point(8*t,0,3);return ['从第 '+n+' 项取连续八项，两两比较','距离 < 0.05','其余','最大 '+fmt(m)]
},['1/n','(−1)ⁿ'])
group([21],(_,g,t)=>{g.axes(...signed);let d=1.9-1.84*t;g.box(-2,2,-d*d,d*d,1);g.box(-d,d,-4,4,0);g.curve(sq,3);return ['0 < |x| < δ ⇒ x² < ε','δ = '+fmt(d),'ε = '+fmt(d*d)]})
group([22,32],(_,g,t,q)=>{
 g.axes(-1,1,-3,3);let f=x=>q===2?1/x:q?Math.sign(x):x,r=1-.99*t
 for(let s of [-1,1]){g.curve(f,0,s,s*.008);g.point(s*r,f(s*r),1)}g.point(0,2,2)
 return ['单独指定 f(0)=2，观察两侧趋近','左 '+fmt(f(-r)),'右 '+fmt(f(r))]
},['可去','跳跃','无穷'])
group([11,37],(i,g,t)=>{
 g.axes(...unit,true);g.curve(x=>x,3)
 if(i===11){g.curve(sq,0);g.curve(sqrt,1);g.line(t,t*t,t*t,t,2,true);g.point(t,t*t,0);g.point(t*t,t,1);return ['关于 y=x 对称','平方','平方根']}
 let f=x=>.8-.6*x,x=0;g.curve(f,0)
 for(let j=0;j<10*t;j++){let y=f(x),u=min(1,10*t-j),a=x+(y-x)*max(0,2*u-1),b=x+(y-x)*min(1,2*u);g.path([[x,x],[x,b],[a,b]],1);x=y}
 return ['每轮到不动点 0.5 的距离缩为原来的 0.6','0.8−0.6x','迭代']
})
group([38,39,40,41,56,57,58,59],(i,g,t,q)=>{
 let h=1.4-1.39*t,x=2*t-1,f=i===39||i===56&&q?abs:i===41?u=>u+h*u*u:i===59?u=>u*u+(1-t)*u:i===57||i===58?u=>u*u+u:sq
 g.axes(-2,2,-2,3,i===40);g.curve(f,0)
 if(i===38||i===39){for(let s of [-1,1]){let u=s*h;g.curve(z=>z*f(u)/u,s<0?1:2);g.point(u,f(u),3)}return ['在零点比较两侧割线','函数','左斜率 '+fmt(f(-h)/-h),'右斜率 '+fmt(f(h)/h)]}
 if(i===41){g.curve(u=>u,1);return ['放大原点，(hu+(hu)²)/h 趋于 u','h = '+fmt(h),'切线']}
 let m=f===abs?Math.sign(x):2*x+(i===59?1-t:i===57||i===58?1:0)
 if(f!==abs||x!==0)g.curve(z=>f(x)+m*(z-x),1)
 if(i===40)g.line(x-5*m,f(x)+5,x+5*m,f(x)-5,2)
 else g.line(-1,f(-1),1,f(1),2)
 g.point(x,f(x),3)
 return [i===40?'切线与法线正交':i===59?'逐渐从 x²+x 减去 x，使端点等高':i===58?'参数 X=s³+s，Y=X²+X，切线斜率 Y′/X′':f===abs?'原点不可导，无水平切线':'中点处切线平行于弦','x = '+fmt(x),f===abs&&!x?'不可导':'切线 '+fmt(m),i===40?'法线':'弦 '+fmt((f(1)-f(-1))/2)]
})
scenes[56].options=['光滑','尖点']
group([43,67],(i,g,t)=>{
 g.axes(0,3,0,3,true)
 if(i===67){let x=3*t;g.box(0,x,0,3-x,0);return ['周长 6，正方形面积最大','面积 '+fmt(x*(3-x))]}
 let h=1-t;g.box(0,2,0,1,0);g.box(2,2+h,0,1,1);g.box(0,2,1,1+h,2);g.box(2,2+h,1,1+h,3)
 return ['(2+h)(1+h)−2 = 3h+h²','原面积','h','2h','h² = '+fmt(h*h)]
})

group([61,62,63],(i,g,t,q)=>{
 const f=[exp,sin,cos][q],D=n=>q?[0,1,0,-1][(n+q-1)%4]:1
 const j=min(6,floor(7*t)),n=q?2*j+(q===1?1:0):j
 let u=min(1,(7*t-j)*2);u=j?u*u*(3-2*u):1
 const fact=k=>k<2?1:k*fact(k-1)
 const P=x=>{let a=0;for(let k=n;k>=0;k--)a=a*x+D(k)*(k===n?u:1)/fact(k);return a}
 let b=q?4:2,x=b*.84
 g.axes(-b,b,q?-2:-2,q?2:8);g.curve(f,0);g.curve(P,1)
 if(i===62&&u===1)for(const s of [-1,1])g.curve(z=>P(z)+s*(q?1:exp(max(0,z)))*abs(z)**(n+1)/fact(n+1),2)
 g.line(x,f(x),x,P(x),3);g.point(x,f(x),0);g.point(x,P(x),1)
 const power=k=>String(k).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
 const polynomial=Array.from({length:n+1},(_,k)=>!D(k)?'':(k> (q===1?1:0)?D(k)<0?' − ':' + ':'')+(k===0?'1':k===1?'x':'x'+power(k)+'/'+k+'!')).join('')
 return ['目标多项式  '+polynomial+'\n在 0 处匹配第 '+n+' 阶导数。低次项求导后消失，高次项代入 0 为零，所以 '+n+'! × 系数 = '+D(n)+'。','原函数',u<1?'加入新项 '+Math.round(u*100)+'%':'P'+n+' · 系数 '+D(n)+'/'+fact(n),i===62?'整阶包络 ± M|x|ⁿ⁺¹/(n+1)!，M='+ (q?'1':'exp(max(0,x))'):'x = '+x,'差距 '+fmt(abs(P(x)-f(x)))]
},['exp x','sin x','cos x'])
group([0,70,71,72,73,74,75,76,77,80,83,84,86,122],(i,g,t,q)=>{
 let odd=i===72||i===80,weighted=i===122,a=odd?-1:0,b=t||.00001,f=odd?(q?sq:x=>x):weighted?cube:sq
 g.axes(a,1,odd?-1:0,1)
 let area=(l,r,k,fn=f)=>g.path([[l,0],...Array.from({length:81},(_,j)=>{let x=l+(r-l)*j/80;return [x,fn(x)]}),[r,0]],k,1,false,true)
 let result
 if([0,71,73,83].includes(i)){
 let n=2+floor(38*t),sum=0
 for(let j=0;j<n;j++){let l=(j/n)**(q?2:1),r=((j+1)/n)**(q?2:1),y=f(i===73?l:(l+r)/2)
 g.box(l,r,0,y,1);if(i===73)g.box(l,r,y,f(r),2);sum+=y*(r-l)}
 result=['细分 '+n+' 段，精确积分 1/3','x²',(i===73?'下和 ':'中点和 ')+fmt(sum),i===73?'上下和差':'']
 }else{
 area(0,b,1)
 if(odd){area(-b,0,2);result=['对称两侧的有向面积','合计 '+fmt(q?2*b**3/3:0)]}
 else if(i===75||weighted){let m=b*b/(weighted?2:3);area(0,b,2,x=>weighted?m*x:m);g.point(sqrt(m),f(sqrt(m)),3);result=['两片面积相等，ξ² = 平均值','被积函数',weighted?'x² × 权重 x':'x²','平均值 '+fmt(m),'ξ = '+fmt(sqrt(m))]}
 else {if(i===74)area(b,1,2)
 if([76,77].includes(i)){g.curve(x=>x**3/3,2);g.curve(x=>b**3/3+b*b*(x-b),3);g.point(b,b**3/3,2)}
 result=[({70:'速度 x² 从 0 累积成位移',74:'左右面积之和恒为 1/3',76:'F(b)−F(0) = b³/3',77:'面积函数的切线斜率等于右端高度',84:'正方形截面边长 x，累积截面积得到体积',86:'力 x² 沿位移累积成做功'})[i],'高度 '+fmt(b*b),'积分 '+fmt(b**3/3),i===74?'剩余 '+fmt((1-b**3)/3):[76,77].includes(i)?'F(x)':'']}
 g.point(b,f(b),3)}
 g.curve(f,0);return result
})
for(let i of [0,71,73,83])scenes[i].options=['均匀分割','左侧加密']
for(let i of [72,80])scenes[i].options=['奇函数 x','偶函数 x²']
group([48,49,85,109,112,113,114,116],(i,g,t,q)=>{
 g.axes(-1.5,1.5,-1.5,1.5,true)
 let a=2*PI*t,R=z=>i===109?exp(-z*.2):i===112||i===113?q?.65*(1+cos(z)):cos(3*z):1
 let F=z=>[R(z)*cos(z),R(z)*sin(z)], [x,y]=F(a)
 g.param(F,'#506680',0,2*PI);g.param(F,0,0,a);g.line(0,0,x,y,1);g.point(x,y,1)
 if(i===85){let n=3+floor(t*32);g.path(Array.from({length:n+1},(_,k)=>F(2*PI*k/n)),2);return ['内接折线趋向圆周','2π','边数 '+n,'周长 '+fmt(2*n*sin(PI/n))]}
 if(i===48||i===49)g.line(x+y,y-x,x-y,y+x,2)
 if(i===116){g.line(0,0,-y,x,2);g.point(-y,x,2)}
 if(i===114)g.path([[x,0],[x,y],[0,y]],2)
 return [({48:'x²+y²=1，切线垂直半径',49:'速度 (−sin θ, cos θ) 沿切线',109:'x′=−0.2x−y，y′=x−0.2y，旋转衰减',114:'两轴投影满足 cos²θ+sin²θ=1',116:'乘 i 将 (x,y) 逆时针旋转到 (−y,x)'})[i]||(q?'r=0.65(1+cos θ)':'r=cos 3θ'),'θ = '+fmt(a),'('+fmt(x)+', '+fmt(y)+')']
})
for(let i of [112,113])scenes[i].options=['玫瑰线','心形线']
group([78,94,95,96,101,108],(i,g,t)=>{
 let k=2*t-1,f=(x,c)=>i===78?x*x+c:i>=101?cos(x)+c*sin(x):i===96?1+c*exp(-x):c*exp(x)
 g.axes(-2,2,-3,3)
 if(i===94)for(let x=-2;x<=2;x+=.25)for(let y=-3;y<=3;y+=.375){let h=.09/sqrt(1+y*y);g.line(x-h,y-h*y,x+h,y+h*y,'#54718a')}
 for(let c of [-1,0,1])g.curve(x=>f(x,c),'#526b83')
 g.curve(x=>f(x,k),0);g.point(0,f(0,k),1)
 if(i===108)g.curve(x=>-sin(x)+k*cos(x),1)
 return [({78:'x²+C 的导数恒为 2x',94:'y′=y，改变初值',95:'y′=y，除以 y 会漏掉 C=0 的解',96:'y′+y=1，解为 1+Ce⁻ˣ',101:'cos x+C sin x 满足 y″+y=0',108:'旋转矩阵两列按 (1,C) 组合，得到 y 与 y′'})[i],'C = '+fmt(k)]
})
plot(79,'u=x²，∫₀ˣ 2s³ ds = ∫₀ᵘ v dv',unit,[sq,x=>x**4/2],['新上限','共同积分'])
plot(81,'从 xeˣ 扣掉 ∫₀ˣ eˢ ds',[0,1,0,3],[x=>x*exp(x),x=>exp(x)-1,x=>(x-1)*exp(x)+1],['乘积','扣除','∫₀ˣ seˢ ds'])
for(let i of [82,117])plot(i,'比较被积函数与原函数的数值导数',[0,2,-2,2],[(x,q)=>q?x*cos(x):2*x/(1+x*x),(x,q)=>{let F=z=>q?z*sin(z)+cos(z):log(1+z*z);return (F(x+.001)-F(x-.001))/.002}],['被积函数','中心差分'],['换元 · ln(1+x²)','分部 · x sin x+cos x'])
plot(87,'从 1 积到 x，比较幂指数',[1,50,0,4],[log,x=>1-1/x],['1/s 的积分','1/s² 的积分'])
plot(88,'s/(1+s²) 对称截断为零，两侧各自发散',[0,20,-4,4],[x=>log(1+x*x)/2,x=>-log(1+x*x)/2,zero],['右','左','主值'])
for(let i of [89,92])plot(i,'距奇点 0 留出 x，从 x 积到 1，负侧按 |s| 对称',[.001,1,0,7],[x=>2*(1-sqrt(x)),x=>-log(x)],['阶 1/2','阶 1'],[],true)
plot(90,'1/(1+x²) ≤ 1/x²，尾积分也有序',[1,10,0,1],[x=>Math.atan(1/x),x=>1/x],['尾积分','上界'])
plot(91,'e⁻ˣsin(5x) 的绝对值被可积函数控制',[0,5,-1,1],[x=>exp(-x)*sin(5*x),x=>exp(-x)*abs(sin(5*x)),x=>exp(-x)],['振荡','绝对值','上界'])
plot(93,'截断到 x，边界项 x²e⁻ˣ 消失时 Γ(3)=2Γ(2)',[0,12,0,2],[x=>2-(x*x+2*x+2)*exp(-x),x=>2-2*(1+x)*exp(-x)],['截断 Γ(3)','两倍截断 Γ(2)'])
plot(97,'y′=1+y/x，令 u=y/x 则 u′=1/x',[1,3,0,4],[x=>x*log(x),log],['y','u'])
const wave=[0,12,-1.5,1.5]
for(let i of [98,107,111])plot(i,i===98?'y″=−sin x，先求 v′=−sin x 再积分':'将 y″+y=0 拆成 y′=v，v′=−y',wave,[sin,cos,x=>-sin(x)],['y','v','v′'])
plot(99,'增长率正比于存量，冷却速率正比于温差',[0,3,0,3],[x=>exp(x/3),x=>exp(-x)],['存量','温差'])
plot(100,'y″+2βy′+y=0，从静止释放',wave,[cos,x=>exp(-.6*x)*(cos(.8*x)+.75*sin(.8*x)),x=>(1+x)*exp(-x)],['无阻尼','欠阻尼','临界'])
plot(102,'cos x 与 sin x 的 Wronski 行列式',wave,[x=>cos(x)**2,x=>-(sin(x)**2),one],['主对角积','副对角积','差'])
plot(103,'比较特征根对应的解',wave,[x=>exp(-x),x=>x*exp(-x),x=>exp(-.1*x)*cos(x)],['实根 −1','重根第二解','共轭根'])
plot(104,'y″+y=cos ωx，零初值',[0,16,-8,8],[x=>x*sin(x)/2,x=>(cos(x)-cos(2*x))/3],['ω=1 共振','ω=2'])
plot(105,'y′+y=e⁻ˣ，齐次解乘 x 得特解',[0,5,0,1],[x=>exp(-x),x=>x*exp(-x)],['齐次','特解'])
plot(106,'x²y″+xy′+y=0，t=ln x 后变为简谐方程',[.05,6,-3,2],[log,x=>cos(log(x))],['t','cos t'])
plot(110,'y′=v，v′=1−y，零初值响应',[0,12,-1,2],[x=>1-cos(x),sin],['y','v'])
plot(115,'arcsin 把角度折回 [−π/2,π/2]',[-6,6,-2,2],[sin,x=>Math.asin(sin(x))],['正弦','主值'])
plot(119,'等体积容量，x 是已转移比例，锥体体积正比于高度三次方',unit,[x=>Math.cbrt(1-x),x=>x],['漏斗相对高度','圆桶相对高度'])
group([118,120],(i,g,t)=>{
 g.axes(-2,2,-1,3,true);let x=4*t-2
 if(i===118){g.curve(z=>z*z/4,0);g.path([[x,3],[x,x*x/4],[0,1]],1);g.point(0,1,3);return ['平行光经 y=x²/4 反射过焦点 (0,1)','入射横坐标 '+fmt(x)]}
 g.path([[-2,2],[x,0],[2,-1]],0);g.point(x,0,1)
 let a=Math.hypot(x+2,2),b=Math.hypot(2-x,1)
 return ['上下速度分别为 2 和 1，时间导数为零时最短','时间 '+fmt(a/2+b),'导数 '+fmt((x+2)/(2*a)+(x-2)/b)]
})

export function mountMotion(root,id,visuals){
 const panel=document.createElement('section');panel.className='motion'
 panel.innerHTML='<div class="bar"><b>动态演示</b><select aria-label="本节演示"></select><select aria-label="比较案例"></select></div><div class="insight"></div><canvas role="img"></canvas><div class="metrics"></div><div class="bar"><button></button><button>重播</button><input type="range" min="0" max="1000" aria-label="演示进度"><select aria-label="速度"><option value=".5">半速</option><option value="1" selected>正常</option><option value="2">双速</option></select></div>'
 ;(root.querySelector('.lesson-links')||root.querySelector('.hero')).after(panel)
 const [topic,variant,speed]=panel.querySelectorAll('select'),[play,restart]=panel.querySelectorAll('button'),slider=panel.querySelector('input'),canvas=panel.querySelector('canvas'),note=panel.querySelector('.insight'),values=panel.querySelector('.metrics')
 visuals.forEach((v,i)=>{if(v.section_id===id)topic.add(new Option(v.title,i))})
 const deep=location.hash.split('/')[2]
 if([...topic.options].some(o=>o.value===deep))topic.value=deep
 let t=0,on=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,scene
 function render(){
  const g=painter(canvas)
  const [explain,...labels]=scene.draw(g,min(1,t),+variant.value);g.end()
  note.textContent=scene.title||explain
  values.innerHTML=(scene.title?'<span>'+explain+'</span>':'')+labels.map((s,i)=>s?'<span style="color:'+C[i]+'">'+s+'</span>':'').join('')
  slider.value=Math.round(t*1000);play.textContent=on?'暂停':'播放'
 }
 topic.onchange=()=>{
  scene=scenes[topic.value];variant.replaceChildren();scene.options.forEach((s,i)=>variant.add(new Option(s,i)));variant.hidden=!variant.length;if(+topic.value===61)variant.value="1"
  canvas.setAttribute('aria-label',topic.selectedOptions[0].text);t=0;render()
 }
 variant.onchange=render
 slider.oninput=()=>{on=false;t=slider.value/1000;render()}
 play.onclick=()=>{on=!on;render()}
 restart.onclick=()=>{on=true;t=0;render()}
 topic.onchange()
 function tick(now){
  if(!panel.isConnected)return
  if(now-last>=30){
   const rect=canvas.getBoundingClientRect()
   if(on&&rect.bottom>0&&rect.top<innerHeight){
    t=(t+min(80,now-last)*speed.value/12000)%1.06;render()
   }else if(canvas.width!==Math.round(canvas.clientWidth*devicePixelRatio))render()
   last=now
  }
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
