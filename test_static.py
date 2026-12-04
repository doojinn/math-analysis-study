import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge')
    q=b.new_page()
    q.set_default_timeout(12000)
    errors=[]
    q.on('pageerror',lambda e:errors.append(str(e)))
    q.goto(sys.argv[1],wait_until='domcontentloaded')
    L=q.locator
    L('.portal a[href="#kb"]').click()
    L('.atlas text').first.click()
    assert L('.atlas line').count()==640
    assert L('[data-node]').count()==431
    L('.info a').first.click()
    L('.motion canvas').scroll_into_view_if_needed()
    L('.motion button').last.click()
    q.wait_for_function("Number(document.querySelector('.motion input').value)>0")
    L('nav a[href="#quiz"]').click()
    f=L('[data-q="0"]')
    f.locator('input').last.check()
    f.locator('button').first.click()
    assert float(L('#score strong').inner_text())>0
    L('nav a[href="#ai"]').click()
    q.get_by_text('在线助教暂未启用',exact=True).wait_for()
    assert not errors,errors
    print('Static release OK',q.url)
