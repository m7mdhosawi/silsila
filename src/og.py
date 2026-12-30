"""صورة المشاركة 1200×630 لكل حلقة ناقصة:  python3 og.py   (يحتاج playwright وchrome)"""
import json,os,sys
from html import escape as h
from playwright.sync_api import sync_playwright
O=os.path.abspath('../public'); E=json.load(open('episodes.json',encoding='utf8'))['eps']
CSS=f'''@font-face{{font-family:A;src:url(file://{O}/media/f/alexandria-arabic-wght-normal.woff2);font-weight:100 900;unicode-range:U+600-6FF,U+FB50-FEFC}}@font-face{{font-family:A;src:url(file://{O}/media/f/alexandria-latin-wght-normal.woff2);font-weight:100 900;unicode-range:U+0-2FF,U+2000-206F}}
*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;overflow:hidden;background:#00020f url(file://{O}/media/b/site-wide.jpg) left bottom/cover;color:#eef3ff;position:relative}}
body.e{{background:linear-gradient(180deg,#00020f,#06154f 78%,#0a2282)}}
.c{{position:absolute;left:64px;top:50px;height:530px;width:298px;object-fit:cover;box-shadow:0 0 0 2px rgba(96,146,255,.5)}}
.t{{position:absolute;right:64px;top:0;bottom:0;width:700px;display:flex;flex-direction:column;justify-content:center;gap:26px}}
h1{{margin:0;font:600 62px/1.32 A;text-wrap:balance}}.l{{display:flex;align-items:center;gap:14px;font:600 36px/1 A}}.l img{{width:74px}}
.big{{right:64px;top:96px;bottom:auto;width:560px;gap:6px}}.big b{{font:700 90px/1.3 A;white-space:nowrap}}.big i{{font:600 46.6px/1.4 A;font-style:normal;white-space:nowrap}}'''
L=f'<div class="l"><img src="file://{O}/media/b/links.webp">سلسلة</div>'
J={'home':('','<div class="t big"><b>المعرفة قوة</b><i>سلسلة وعيك تبدأ من هنا</i></div>'),'start':('','<div class="t big"><b>ابدأ من هنا</b><i>5 حلقات للمبتدئ</i></div>')}
for e in E: J[str(e['n'])]=('e',f'<img class="c" src="file://{O}/media/cover{e["n"]}.jpg"><div class="t">{L}<h1>{h(e["title"])}</h1></div>')
os.makedirs(O+'/media/og',exist_ok=True); T=os.path.abspath('_og.html')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']); g=b.new_page(viewport={'width':1200,'height':630})
    for k,(c,x) in J.items():
        f=f'{O}/media/og/{k}.jpg'
        if os.path.exists(f) and k not in sys.argv: continue
        open(T,'w',encoding='utf8').write(f'<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>{CSS}</style><body class="{c}">{x}</body></html>')
        g.goto('file://'+T); g.evaluate('document.fonts.ready'); g.wait_for_timeout(120); g.screenshot(path=f,type='jpeg',quality=84); print(k,end=' ')
    b.close()
os.remove(T); print()
