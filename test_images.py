import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=not sys.argv[1].startswith('https'))
 q=b.new_page(viewport={'width':1366,'height':850})
 q.goto(sys.argv[1])
 q.locator('[data-art=logo][data-loaded]').wait_for(timeout=12000)
 if len(sys.argv)>2:q.screenshot(path=sys.argv[2])
 result=q.evaluate("""async()=>{
 const ids=[...document.querySelectorAll('aside [data-id]')].map(n=>n.dataset.id)
 const seen=new Set(),samples=[]
 for(const id of ids){
  await new Promise(r=>{window.addEventListener('hashchange',r,{once:true});location.hash='text/'+id})
  const pics=[...document.querySelectorAll('canvas[data-art]')]
  for(const c of pics){
   for(let i=0;!c.dataset.loaded&&i<200;i++)await new Promise(r=>setTimeout(r,15))
   if(!c.dataset.loaded||!c.clientWidth||!c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,j)=>j%4===3&&v))throw Error(id)
   seen.add(c.dataset.art)
  }
  if(pics.length>1)samples.push(id)
 }
 return [ids.length,seen.size,samples.slice(0,5)]
}""")
 print(result)
 assert result[:2]==[90,77]
