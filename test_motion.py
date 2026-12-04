from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel="msedge")
 page=b.new_page()
 page.on('pageerror',lambda e:print(e,flush=True))
 page.goto('http://localhost:8765/#text',wait_until='domcontentloaded')
 page.wait_for_selector('a[href$="/61"]',state='attached')
 print(page.evaluate("""async()=>{
 const {visuals}=await (await fetch('data.json')).json()
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 let count=0,fail=[]
 for(const [i,v] of visuals.entries()){
 location.hash='text/'+v.section_id+'/'+i
 await frame();await frame()
 let el=document.querySelector('.motion')
 if(!el||+el.querySelector('select').value!==i){fail.push([i,'missing']);continue}
 let c=el.querySelector('canvas'),s=el.querySelector('input'),[play,restart]=el.querySelectorAll('button'),q=el.querySelectorAll('select')[1]
 c.scrollIntoView({block:'center',behavior:'instant'})
 restart.click()
 await new Promise(r=>setTimeout(r,95))
 if(!+s.value)fail.push([i,'play'])
 play.click();let old=s.value;await frame();await frame()
 if(old!==s.value)fail.push([i,'pause'])
 for(let j=0;j<Math.max(1,q.length);j++){
 q.value=j;q.onchange()
 const states=new Set()
 for(let x of [0,220,500,790,1000]){
 s.value=x;s.oninput()
 if(/NaN|Infinity|undefined/.test(el.innerText))fail.push([i,j,x])
 states.add(c.toDataURL())
 }
 if(states.size<3)fail.push([i,j,'static'])
 count++
 }
 }
 if(fail.length)throw Error(JSON.stringify(fail))
 return [visuals.length,count,visuals[61]]
}"""))
