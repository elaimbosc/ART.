import http.server,threading,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8391),functools.partial(Q,directory='/home/claude/avatar'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':390,'height':760})
    g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and 'net::' not in m.text and print('LOG',m.text))
    three=open('t/node_modules/three/build/three.module.min.js').read();g.route('**/three.module.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript'));g.route('**/fonts.*',lambda r:r.abort())
    g.goto('http://127.0.0.1:8391/index.html');g.wait_for_function('window.bosqui&&bosqui.encre')
    pas="n=>{const b=bosqui,r=b.r.render;b.r.render=()=>{};for(let i=0;i<n;i++)b.pas(1/60);b.r.render=r;b.pas(1/60);return [b.nom,!!b.m,b.levres.visible,b.trait.u.x,b.trait.u.y,Object.values(b.v).every(isFinite)]}"
    g.evaluate("()=>{cancelAnimationFrame(bosqui.raf);bosqui.fige=true}");print(g.evaluate(pas,420))
    g.click('[data-h=bouche]');print('trace',g.evaluate(pas,110));print('fini',g.evaluate(pas,200));g.screenshot(path='/tmp/p.png')
    print('efface',g.evaluate(pas,280));g.click('[data-h=bouche]');g.evaluate(pas,200);g.click('[data-h=dort]');print('dort',g.evaluate(pas,60))
    g.evaluate("bosqui.reveille()");g.evaluate(pas,200);g.click('[data-h=bouche]');g.evaluate(pas,60);g.click('[data-h=entree]');print('entree',g.evaluate(pas,400))
    g.click('[data-h=bouche]');g.evaluate(pas,110);g.evaluate('bosqui.touche(.5)');print('touche',g.evaluate(pas,30));print('puis',g.evaluate(pas,560))
    print('largeur',g.evaluate('[document.documentElement.scrollWidth,innerWidth]'));b.close()
