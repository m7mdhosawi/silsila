"""يبني موقع سلسلة للاستضافة.   python3 build.py   ->   ../public
حلقة جديدة: ضيفها في آخر eps داخل episodes.json، وحدّث plan، وحط public/media/coverN.jpg و epN.mp4، وابنِ، وارفع على main.
الإعدادات في config.json: base رابط الموقع كامل (لو فاضي، الصفحات تطلب من قوقل ما يسجلها)، وbeacon رمز عدّاد Cloudflare (فاضي = بدون عدّاد)."""
import json,os,re,shutil
from html import escape as h
from urllib.parse import quote
C=json.load(open('config.json')); BASE=C['base'].rstrip('/'); D=json.load(open('episodes.json',encoding='utf8')); E=D['eps']; O='../public'
ACC=[('إنستقرام','silsila.pro','https://www.instagram.com/silsila.pro/','ig'),('تيك توك','silsila.pro','https://www.tiktok.com/@silsila.pro','tt'),('يوتيوب','سلسلة | كريبتو ببساطة','https://www.youtube.com/channel/UCGSMBvoCA9FINUbWAVDi3Zw','yt'),('X','@silsilapro','https://x.com/silsilapro','x'),('ثريدز','silsila.pro','https://www.threads.com/@silsila.pro','th'),('سناب شات','silsilapro','https://www.snapchat.com/add/silsilapro','sc')]
# مسار المبتدئ: الحلقة وسطر «ليش تبدأ بها»
START=[(15,'قبل أي شي: ليش عدد البتكوين محدود، وليش هذا يهم.'),(8,'العملة اللي سعرها ثابت على الدولار، وتشوفها في كل منصة.'),(26,'أول قرار ياخذه كل مبتدئ: مين يمسك مفاتيح عملاتك؟'),(17,'أكثر شي لازم تحميه، وكيف ياخذه المحتال منك.'),(14,'ليش ناس تخسر كل شي والسوق نزل شوية بس.')]
MON=dict(zip('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(),range(1,13)))
def iso(t):
    m=re.match(r'(\d+) (\S+) (\d{4})',t); return f'{m[3]}-{MON[m[2]]:02d}-{int(m[1]):02d}' if m and m[2] in MON else ''
url=lambda e:f'/articles/{e["slug"]}/'
TOP='<div class="top"><div class="w"><a class="brand" href="/"><img src="/media/b/links.webp" alt="" width="52" height="52">سلسلة</a><nav aria-label="القائمة"><a href="/#prices">الأسعار</a><a href="/#episodes">الحلقات</a><a href="/#blog">المقالات</a><a href="/#about">عن سلسلة</a></nav></div></div>'
FOOT='<footer><div class="w"><p>سلسلة محتوى تعليمي عن الكريبتو، وليس نصيحة مالية أو قانونية أو ضريبية. الأسعار للاطلاع، وممكن تتأخر أو تختلف عن سعر منصتك.</p><p>سلسلة ما تطلب منك أبداً عبارة الاسترداد أو كلمة المرور أو تحويل عملات.</p>'+('<p>نعدّ الزيارات بعدّاد Cloudflare، بدون كوكيز وبدون ما نعرف مين إنت.</p>' if C['beacon'] else '')+'</div></footer>'
BEACON=f'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{{"token": "{C["beacon"]}"}}\'></script>' if C['beacon'] else ''
def head(title,desc,path,img,kind='website',extra='',index=True):
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{h(title)}</title><meta name="description" content="{h(desc)}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#00020f">
{f'<link rel="canonical" href="{BASE}{path}">' if BASE else ''}{'' if index and BASE else '<meta name="robots" content="noindex">'}<meta property="og:type" content="{kind}"><meta property="og:site_name" content="سلسلة"><meta property="og:locale" content="ar_SA"><meta property="og:title" content="{h(title)}"><meta property="og:description" content="{h(desc)}"><meta property="og:url" content="{BASE}{path}"><meta property="og:image" content="{BASE}{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@silsilapro">
<link rel="icon" href="/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="preload" href="/media/f/alexandria-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css">{extra}</head><body>
'''
ld=lambda o:'<script type="application/ld+json">'+json.dumps(o,ensure_ascii=False).replace('<','\\u003c')+'</script>'
ORG={'@type':'Organization','name':'سلسلة','url':BASE+'/','logo':BASE+'/icon-180.png','sameAs':[a[2] for a in ACC]}
links=lambda e:'<div class="lnk">'+''.join(f'<a href="{h(u)}">{h(n)}</a>' for n,u in e['links'])+'</div>' if e['links'] else ''
has=lambda e:os.path.exists(f'{O}/media/ep{e["n"]}.mp4')
def vid(e,tag=False):
    if has(e): return f'<video controls playsinline preload="none" poster="/media/cover{e["n"]}.jpg" src="/media/ep{e["n"]}.mp4" aria-label="{h(e["title"])}"></video>'
    # ما عندنا ملف الفيديو: الغلاف يفتح الحلقة على يوتيوب
    u=dict(e['links'])['يوتيوب']; return f'<a class="vd" href="{h(u)}" aria-label="شوف الحلقة على يوتيوب: {h(e["title"])}"><img src="/media/cover{e["n"]}.jpg" alt="" loading="lazy"><b>شوفها على يوتيوب</b></a>'+(f'<span class="epn">EP {e["n"]:03d}</span>' if tag else '')
BREAK='<div class="brk" aria-hidden="true"><canvas></canvas></div>'
def put(p,t):
    os.makedirs(os.path.dirname(O+p),exist_ok=True); open(O+p,'w',encoding='utf8').write(t)
def post(i,e):
    a=E[i-1] if i else None; b=E[i+1] if i+1<len(E) else None
    nx='<div class="nx">'+(f'<a href="{url(a)}">السابق: {h(a["title"])}</a>' if a else '<span></span>')+(f'<a href="{url(b)}">التالي: {h(b["title"])}</a>' if b else '')+'</div>'
    body=''.join(f'<section><h2>{h(q)}</h2>'+''.join(f'<p>{h(p)}</p>' for p in ps)+'</section>\n' for q,ps in e['body'])
    src=''.join(f'<li><a href="{h(u)}">{h(t)}</a></li>' for t,u in e['src'])
    wa='https://wa.me/?text='+quote(e['title']+'\n'+BASE+url(e))
    d={'@context':'https://schema.org','@type':'Article','headline':e['title'],'description':e['desc'],'inLanguage':'ar','image':[BASE+f'/media/og/{e["n"]}.jpg'],'mainEntityOfPage':BASE+url(e),'author':ORG,'publisher':ORG,'isAccessibleForFree':True,'citation':[u for _,u in e['src']]}
    if iso(e['rev']): d['dateModified']=iso(e['rev'])
    return head(e['title']+' | سلسلة',e['desc'],url(e),f'/media/og/{e["n"]}.jpg','article',ld(d))+f'''<div class="bar">{TOP}</div><main class="post"><div class="w"><div class="hh"><a class="back" href="/#blog">كل المقالات</a><h1>{h(e['title'])}</h1><p class="lead">{h(e['desc'])}</p></div><article>
{body}<section><h2>المصادر</h2><ul>{src}</ul></section>
<div class="share"><a class="btn on" href="{h(wa)}">أرسلها لصديق في واتساب</a><a class="btn" href="/start/">ابدأ من هنا</a></div>
<p class="note">آخر مراجعة: {h(e['rev'])}. محتوى تعليمي، وليس نصيحة مالية.</p>{nx}</article><aside>{vid(e)}<p>الحلقة {e['n']}</p>{links(e)}</aside></div></main>{FOOT}{BEACON}</body></html>
'''
N=list(reversed(E)); BY={e['n']:e for e in E}; plan=h(json.dumps(D['plan'],ensure_ascii=False))
eps='\n'.join(f'<article class="ep">{"<span class=new>الأحدث</span>" if i==0 else ""}{vid(e,True)}<h3>{h(e["title"])}</h3><a href="{url(e)}">اقرأ المقال</a>{links(e)}</article>' for i,e in enumerate(N))
lst='\n'.join(f'<a{" class=big" if i==0 else ""} href="{url(e)}"><img src="/media/cover{e["n"]}.jpg" alt="" loading="lazy"><div><h3>{h(e["title"])}</h3><p>{h(e["card"] or e["desc"])}</p></div></a>' for i,e in enumerate(N))
acc=''.join(f'<li><a href="{u}">{n}<span>{h(s)}</span></a></li>' for n,s,u,_ in ACC)
T,DS='سلسلة | كريبتو ببساطة','أخبار الكريبتو بالعربي وببساطة: أسعار لايف، حلقات قصيرة، ومقال بمصادره لكل حلقة.'
def home(index=True):
    return head(T,DS,'/','/media/og/home.jpg','website',ld({'@context':'https://schema.org','@type':'WebSite','name':'سلسلة','url':BASE+'/','inLanguage':'ar','publisher':ORG}),index)+f'''<div id="home"><header class="hero"><video class="film" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" data-wide="/media/b/site-wide.mp4" data-tall="/media/b/site-tall.mp4"></video>{TOP}<div class="w"><div><h1><span>المعرفة قوة</span> <span>سلسلة وعيك تبدأ من هنا</span></h1><p>نشرح لك أخبار الكريبتو بالعربي وببساطة: إيش صار، ليش صار، وإيش تنتبه له.</p><div class="btns"><a class="btn on" href="/start/">ابدأ من هنا</a><a class="btn" href="#episodes">شوف الحلقات</a></div></div></div></header>
<section class="px" id="prices"><div class="w"><div class="slab"><header><h2>أسعار العملات الآن</h2><button type="button" class="live" id="live" aria-label="حدّث الأسعار الآن"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="bg" cx="12" cy="12" r="9.5"/><circle class="rg" cx="12" cy="12" r="9.5"/><circle class="dt" cx="12" cy="12" r="4"/></svg><span>مباشر</span></button><div class="seg" role="group" aria-label="العملة"><button type="button" id="c-usd" data-c="usd" aria-pressed="true">دولار</button><button type="button" id="c-sar" data-c="sar" aria-pressed="false">ريال</button></div></header><ul id="coins"></ul><small id="pxst" aria-live="off">نجيب الأسعار الآن…</small></div></div></section>
<main><section class="eps" id="episodes">{BREAK}<div class="w hd"><img class="ic" src="/media/b/play.webp" alt="" width="132" height="132" loading="lazy"><div class="tx"><h2>الحلقات</h2><p>عشرين ثانية لكل فكرة، بمصدر واضح.</p><div class="next" id="next" data-plan="{plan}" hidden><span>الحلقة الجاية بعد</span><time></time><b></b></div></div><div class="arr"><button type="button" data-d="1" aria-label="السابق">›</button><button type="button" data-d="-1" aria-label="التالي">‹</button></div></div>
<div class="rail" id="rail" tabindex="0" aria-label="شريط الحلقات">{eps}</div></section>
<section class="blog" id="blog"><div class="w"><div class="hd"><img class="ic" src="/media/b/magnifier.webp" alt="" width="132" height="132" loading="lazy"><div class="tx"><h2>المقالات</h2></div></div><div class="list">{lst}</div></div></section>
<section class="abt" id="about">{BREAK}<div class="w"><div><img class="ic xl" src="/media/b/safe.webp" alt="" width="260" height="260" loading="lazy"><h2>عن سلسلة</h2><p>منصة عربية لفهم الكريبتو، للمهتمين وللي توّه يبدأ يسأل. كل رقم نقوله له مصدر وتاريخ، ولما تختلف المصادر نقول لك.</p><p>ما نعطي توصيات شراء أو بيع، وما نوعد بأرباح. نبغاك تفهم وتقرر بنفسك.</p></div><ul class="acc">{acc}</ul></div></section></main></div>
{FOOT}<script src="/site.js"></script>{BEACON}</body></html>
'''
steps=''.join(f'<li><a href="{url(BY[n])}"><b>{i+1}</b><img src="/media/cover{n}.jpg" alt=""><div><h2>{h(BY[n]["title"])}</h2><p>{h(w)}</p></div></a></li>' for i,(n,w) in enumerate(START))
SD='خمس حلقات بالترتيب، أقل من دقيقتين كلها. بعدها تفهم الأساس وتعرف كيف تحمي نفسك.'
start=head('ابدأ من هنا | سلسلة',SD,'/start/','/media/og/start.jpg')+f'<div class="bar">{TOP}</div><main class="post solo"><div class="w"><h1>ابدأ من هنا</h1><p class="lead">{SD}</p><ol class="steps">{steps}</ol><p class="note">محتوى تعليمي، وليس نصيحة مالية.</p></div></main>{FOOT}{BEACON}</body></html>\n'
nf=head('الصفحة مو موجودة | سلسلة','الرابط قديم أو فيه حرف ناقص.','/404','/media/og/home.jpg',index=False)+f'<div class="bar">{TOP}</div><main class="post solo"><div class="w"><h1>الصفحة مو موجودة</h1><p class="lead">الرابط قديم أو فيه حرف ناقص.</p><div class="share"><a class="btn on" href="/">الصفحة الرئيسية</a><a class="btn" href="/#blog">كل المقالات</a></div></div></main>{FOOT}</body></html>\n'
shutil.rmtree(O+'/articles',ignore_errors=True)
put('/index.html',home()); put('/start/index.html',start); put('/404.html',nf)
for i,e in enumerate(E): put(url(e)+'index.html',post(i,e))
for *_,k in ACC: put(f'/{k}/index.html',home(False))   # رابط خاص لكل منصة: نفس الصفحة، والعدّاد يفرّق بينها
PAGES=['/','/start/']+[url(e) for e in N]
put('/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{BASE}{p}</loc></url>' for p in PAGES)+'</urlset>\n')
put('/robots.txt',f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
put('/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/media/*\n  Cache-Control: public, max-age=604800\n')
R=lambda f:open(f,encoding='utf8').read()
put('/style.css',(R('style.css')+R('matrix.css')).replace('url(media/','url(/media/')+R('launch.css'))
put('/site.js',(R('site.js')+R('matrix.js')).replace("'media/","'/media/"))
os.makedirs(O+'/media/f',exist_ok=True)
for f in os.listdir('f'): shutil.copy('f/'+f,O+'/media/f/'+f)
miss=[p for e in E for p in (f'/media/cover{e["n"]}.jpg',f'/media/og/{e["n"]}.jpg') if not os.path.exists(O+p)]
print('حلقات',len(E),'صفحات',len(PAGES),'| ناقص:',miss or 'لا شي')
print('بدون ملف فيديو (تفتح على يوتيوب):',[e['n'] for e in E if not has(e)] or 'لا شي')
