"""Package the public edition for static hosts. Requires esbuild on PATH."""
import io
from PIL import Image
import base64, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as tmp:
    stage = Path(tmp)
    shutil.copytree(root/'web', stage/'web')
    for name in ['catalog.json','build.py']:
        shutil.copy(root/name, stage/name)
    subprocess.run([sys.executable,'build.py','--public'],cwd=stage,check=True)
    dist = stage/'dist'
    def read(name):
        return (dist/name).read_text('utf-8-sig')
    def write(name,s):
        (dist/name).write_text(s,'utf8')
    data=json.loads(read('data.json'))
    assert not data['pages'] and not data['sourceQuestions']
    app=read('app.js')
    app=app.replace("const response=await fetch('data.json');if(!response.ok)throw Error();","").replace('=await response.json();','=course;')
    images={}
    def embed(id,path):
        with Image.open(path) as im:
            buffer=io.BytesIO()
            im.save(buffer,format='WEBP',quality=79,lossless=id=='logo')
            images[id]=base64.b64encode(buffer.getvalue()).decode()
    embed('logo',dist/'bupt.png')
    lessons=read('lessons.js')
    ids=set(re.findall(r"originalFigure\('([^']+)'",lessons))
    for id in sorted(ids):
        embed(id,root/'dist'/'book'/f'figure-{id}.jpg')
    write('lessons.js',lessons.replace('<img src="book/figure-${id}.jpg" alt="${alt}" loading="lazy">','<canvas data-art="${id}" role="img" aria-label="${alt}"></canvas>'))
    app=app.replace("else main.querySelectorAll('[data-original-figure]').forEach(figure=>figure.remove());","paintFigures(main);")
    write('art.json',json.dumps(images))
    app="""import art from './art.json';
function paintFigures(parent){
 for(const c of parent.querySelectorAll('canvas[data-art]')){
  const bytes=Uint8Array.from(atob(art[c.dataset.art]),s=>s.charCodeAt(0));
  createImageBitmap(new Blob([bytes],{type:'image/webp'})).then(bitmap=>{
   c.width=bitmap.width;c.height=bitmap.height;
   c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();c.dataset.loaded='true';
  }).catch(()=>c.replaceWith(document.createTextNode(c.getAttribute('aria-label'))))
 }
}
paintFigures(document.querySelector('.brand'));
"""+app
    write('app.js',"import course from './data.json';\n"+app)
    # Static hosting has no model endpoint. Keep the learning context and avoid sending student data.
    write('tutor.js',"""export function leaveTutor(){}
export function tutor(root,section,k){
 document.body.classList.remove('chat-page');
 const panel=document.createElement('article');
 const title=document.createElement('h2');title.textContent='在线助教暂未启用';
 const msg=document.createElement('p');msg.textContent='当前站点没有连接模型服务。你可以先查看相关知识点、阅读教材或完成练习。';
 panel.append(title,msg);
 for(const [path,label] of [['kb','知识网络'],['text','教材学习'],['quiz','练习题库']]){
  const a=document.createElement('a');a.href='#'+path+(section?'/'+section.id:'')+(path==='kb'&&k?'/'+k.id:'');a.textContent=label;panel.append(a,'　');
 }
 root.append(panel);
}""")
    subprocess.run([shutil.which('esbuild'),'app.js','--bundle','--format=esm','--minify','--charset=utf8','--outfile=bundle.js'],cwd=dist,check=True)
    html=re.sub(r'<link rel="stylesheet"[^>]*>|<script type="module"[^>]*></script>','',read('index.html'))
    icon=base64.b64encode((dist/'favicon.ico').read_bytes()).decode()
    icon_script="<script>{const icon=document.createElement('link');icon.rel='icon';icon.type='image/x-icon';icon.href=URL.createObjectURL(new Blob([Uint8Array.from(atob('"+icon+"'),c=>c.charCodeAt(0))],{type:icon.type}));document.head.append(icon)}</script>"
    html=re.sub(r'<link rel="icon"[^>]*>',icon_script,html)
    css=read('style.css').replace('.brand img','.brand canvas').replace('.original-figure img','.original-figure canvas')
    html=html.replace('<img src="bupt.png" alt="北京邮电大学">','<canvas data-art="logo" width="800" height="240" role="img" aria-label="北京邮电大学"></canvas>').replace('<body>','<style>'+css+'</style><body>')
    js=read('bundle.js').replace('讲解、引导、出题与批改','在线服务暂未启用').replace('从左侧选择小节，或直接提出数学分析问题。','选择小节，查看对应的学习资源。')
    assert '</script' not in js.lower()
    html=html.replace('</body>','<script type="module">'+js+'</script></body>')
    out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(html,'utf8')
