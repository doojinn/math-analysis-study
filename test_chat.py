import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge')
 q=b.new_page(viewport={'width':1366,'height':850})
 q.set_default_timeout(6000)
 errors=[]
 q.on('pageerror',lambda e:errors.append(str(e)))
 live='--live' in sys.argv
 url='**/.netlify/functions/tutor'
 if not live:q.route(url,lambda r:r.fulfill(json={'ready':True} if r.request.method=='GET' else {'reply':'$6$'}))
 q.goto('http://127.0.0.1:8766/#ai')
 L=q.locator
 L('.starters button').first.wait_for()
 if live:q.screenshot(path='../chat-preview.png')
 L('.starters button').last.click()
 assert L('select').first.input_value()=='批改'
 L('select').first.select_option('讲解')
 t=L('textarea')
 t.fill('求 f(x)=x² 在 x=3 处的导数，请用一行 LaTeX 公式回答。')
 t.press('Shift+Enter')
 assert t.input_value().endswith('\n')
 t.press('Enter')
 L('.assistant').wait_for(timeout=100000 if live else 6000)
 print(L('.assistant').inner_text()[:140],flush=True)
 L('.assistant .katex').first.wait_for()
 L('.newchat').click()
 t.fill('草稿')
 L('.threads button').filter(has_text='求 f').click()
 assert L('.assistant').count()==1
 L('.threads button').filter(has_text='草稿').click()
 assert t.input_value()=='草稿'
 q.reload()
 L('.threads button').filter(has_text='草稿').click()
 q.set_viewport_size({'width':390,'height':800})
 assert L('.send').bounding_box()['y']<760
 assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('chat OK')
