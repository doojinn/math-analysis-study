from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(channel='msedge')
 page=browser.new_page(viewport={'width':1366,'height':890})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://localhost:8765/#text',wait_until='domcontentloaded')
 page.wait_for_selector('.cover')
 assert page.locator('.brand img').evaluate('im=>im.naturalWidth>0')
 for tab in ['kb','quiz','text']:
  page.locator('nav a[href="#'+tab+'"]').click()
  page.wait_for_selector('aside a[href^="#'+tab+'/"]',state='attached')
  assert page.locator('aside a[href^="#'+tab+'/"]').count()==90
  for sid in ['1.1.1','2.5.1','0']:
   link=page.locator('aside a[data-id="'+sid+'"]')
   link.evaluate('a=>a.parentNode.open=true')
   link.click()
   page.wait_for_selector('aside a[aria-current][data-id="'+sid+'"]')
   if tab=='quiz':
    assert page.locator('#topic').input_value()==sid
    print(sid,page.locator('#quizCount').inner_text())
   if tab=='kb':
    assert page.locator('#cards a').evaluate_all('(aa,id)=>aa.every(a=>a.hash==="#text/"+id)',sid)
 assert not errors,errors
 print('OK')
