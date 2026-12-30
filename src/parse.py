"""يطلّع الحلقات والمقالات من صفحة الموقع الحالية إلى episodes.json"""
import re,json,html,sys
s=open(sys.argv[1],encoding='utf8').read(); u=html.unescape
vid={}
for m in re.finditer(r'<article class="ep">(.*?)</article>',s,re.S):
    b=m.group(1); slug=re.search(r'href="#([a-z0-9-]+)"',b).group(1); vid[slug]=b
order=[re.search(r'href="#([a-z0-9-]+)"',m.group(1)).group(1) for m in re.finditer(r'<article class="ep">(.*?)</article>',s,re.S)]
card={m.group(1):u(m.group(2)) for m in re.finditer(r'<a(?: class=big)? href="#([a-z0-9-]+)"><img[^>]*><div><h3>.*?</h3><p>(.*?)</p></div></a>',s)}
E=[]
for m in re.finditer(r'<div class="view" id="([a-z0-9-]+)" hidden>(.*?)</main></div>',s,re.S):
    slug,b=m.groups(); secs=re.findall(r'<section><h2>(.*?)</h2>(.*?)</section>',b,re.S); body=[];src=[]
    for q,p in secs:
        if q=='المصادر': src=[[u(t),u(h)] for h,t in re.findall(r'<li><a href="(.*?)">(.*?)</a></li>',p)]
        else: body.append([u(q),[u(x) for x in re.findall(r'<p>(.*?)</p>',p,re.S)]])
    a=re.search(r'<aside>(.*?)</aside>',b,re.S).group(1)
    E.append(dict(n=int(re.search(r'الحلقة (\d+)',a).group(1)),slug=slug,title=u(re.search(r'<h1>(.*?)</h1>',b).group(1)),desc=u(re.search(r'<p class="lead">(.*?)</p>',b).group(1)),card=card.get(slug,''),rev=u(re.search(r'آخر مراجعة: (.*?)\. محتوى',b).group(1)),links=[[u(t),u(h)] for h,t in re.findall(r'<a href="(https[^"]+)">(.*?)</a>',re.search(r'<div class="lnk">(.*?)</div>',a).group(1))] if '<div class="lnk">' in a else [],body=body,src=src))
plan=json.loads(u(re.search(r'data-plan="(.*?)"',s).group(1)))
assert [e['slug'] for e in reversed(E)]==order,(order,[e['slug'] for e in E])
json.dump(dict(plan=plan,eps=E),open('episodes.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(E),plan); [print(e['n'],e['title'],len(e['body']),len(e['src']),len(e['links']),e['desc']==e['card']) for e in E]
