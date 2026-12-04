from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge')
 page=b.new_page(viewport={'width':1440,'height':900})
 page.set_default_timeout(5000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8766/')
 L=page.locator
 L('.portal a[href="#kb"]').click()
 L('.atlas').wait_for()
 assert L('[data-node]').count()==528
 assert L('.atlas line').count()==582
 assert page.evaluate("""async()=>{const {excerpt}=await import('./network.js');return (await (await fetch('data.json')).json()).sections.every(s=>excerpt(s.id).textContent.trim())}""")
 L('[data-node=c2] circle').click()
 L('[data-node="2.5.1"] circle').click()
 L('[data-node^="KB-2.5.1-"] circle').first.click()
 assert L('.info .lesson').inner_text()
 L('.network input').fill('泰勒')
 L('.matches button').last.click()
 url='**/.netlify/functions/tutor'
 page.route(url,lambda r:r.fulfill(json={'ready':True,'locked':False} if r.request.method=='GET' else {'reply':'模拟答复'}))
 L('.info a[href^="#ai"]').click()
 for mode in ['讲解','引导','出题','批改']:
  L('.tutor select').first.select_option(mode)
  L('textarea').fill('求导')
  L('.tutor form button').first.click()
  page.wait_for_function("!document.querySelector('textarea').readOnly")
 assert L('.assistant').count()==4
 assert not errors,errors
 print('graph and simulated chat OK')
