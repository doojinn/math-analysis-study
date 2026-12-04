from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge')
 page=b.new_page(viewport={'width':1366,'height':850})
 page.goto('http://localhost:8765/',wait_until='domcontentloaded')
 L=page.locator
 assert L('.front h1').inner_text()==page.title()=='数分研习室'
 def frame():return L('canvas').evaluate('c=>c.toDataURL()')
 a=frame();page.wait_for_timeout(150);assert a!=frame()
 L('.wave-toggle').click();a=frame();page.wait_for_timeout(150);assert a==frame()
 for tab in ['text','kb','ai','quiz']:
  L('.portal a[href="#'+tab+'"] svg').click()
  page.wait_for_selector('nav a[href="#'+tab+'"][aria-current]')
  if tab!='quiz':L('.brand').click()
 f=L('[data-q="0"]')
 def submit(form):form.locator('button').first.click()
 def score():return float(L('#score strong').inner_text())
 f.locator('input').last.check();submit(f);s=score();assert s>0
 submit(f);assert score()==s
 f.locator('input').first.check();submit(f);assert score()==0
 f=L('[data-q="1"]')
 f.locator('input').fill('1/0');submit(f);assert score()==0
 f.locator('input').fill('0/3');submit(f);assert score()==s
 L('#topic').select_option('1.2.1')
 page.wait_for_selector('aside [data-id="1.2.1"][aria-current]')
 assert score()>0
 page.once('dialog',lambda d:d.accept())
 L('#score button').click();assert score()==0
 print('portal and scoring OK')
