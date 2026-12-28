import http.server,threading,functools,base64,subprocess as sp,sys,time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
apercu='--apercu' in sys.argv;noms=[a for a in sys.argv[1:] if a[0]!='-'];port=8200+int(noms[0][:2])+(50 if apercu else 0)+(70 if '--oeil' in sys.argv else 0)
s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory='/home/claude/avatar'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    three=open('t/node_modules/three/build/three.module.min.js').read()
    for nom in noms:
        t0=time.time();g=b.new_page(viewport={'width':1080,'height':1350},device_scale_factor=1);g.on('pageerror',lambda e:print('ERR',e))
        g.route('**/three.module.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript'));g.route('**/fonts.*',lambda r:r.abort())
        g.goto(f'http://127.0.0.1:{port}/index.html');g.wait_for_function('window.bosqui&&bosqui.encre')
        g.evaluate("async()=>{const f=new FontFace('FigtreeB','url(t/node_modules/@fontsource/figtree/files/figtree-latin-500-normal.woff2)');document.fonts.add(await f.load())}")
        g.add_script_tag(path='scenes.js');N=round(g.evaluate(f"(prepare('{nom}'),duree('{nom}'))")*60)
        if '--oeil' in sys.argv: print(nom,g.evaluate('('+open('couvre.js').read()[open('couvre.js').read().index('async'):]+f')({N})'));g.close();continue
        if apercu:
            # quelques images seulement, le reste avance sans dessin
            import io;from PIL import Image
            n=14;ch={round(j*(N-1)/(n-1)) for j in range(n)};I=[]
            g.evaluate("()=>{window.R=bosqui.r.render;window.V=()=>{};}")
            for i in range(N):
                if i in ch:
                    d=g.evaluate("()=>{bosqui.r.render=R;return im().toDataURL('image/jpeg',.9)}");I.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).resize((216,270)))
                else: g.evaluate("()=>{bosqui.r.render=V;im()}")
            S=Image.new('RGB',(216*n,270));[S.paste(m,(216*k,0)) for k,m in enumerate(I)];S.save(f'/home/claude/car2/a-{nom}.png')
        else:
            ff=sp.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','60','-c:v','png','-i','-','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','14','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',f'/home/claude/car2/bosqui-{nom}.mp4'],stdin=-1,stderr=sp.DEVNULL)
            for i in range(N): ff.stdin.write(base64.b64decode(g.evaluate("im().toDataURL('image/png').slice(22)")))
            ff.stdin.close();ff.wait()
        g.close();print(nom,N,round(time.time()-t0),'s',flush=True)
    b.close()
