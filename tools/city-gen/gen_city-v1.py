# -*- coding: utf-8 -*-
import json, re, html, os
D='/tmp/dd'
names=json.load(open(D+'/names.json'))
mx=json.load(open(D+'/MX.json'))
rows={r[0]:r for r in mx['rows']}
CITY='Oaxaca de Juárez'
sel=[n for n in names if n[2]=='MX' and 'axaca' in n[3]]
recs=[]
for slug,name,cc,city,tags,flag in sel:
    r=rows.get(slug)
    if not r: continue
    phone=str(r[3]).strip(); addr=str(r[2]).strip()
    if not phone and not addr: continue
    tag='تقويم أسنان' if 'ortho' in tags else ('زراعة أسنان' if 'implant' in tags else ('تجميل أسنان' if 'cosmetic' in tags else ('علاج جذور' if 'endo' in tags else 'طب أسنان عام')))
    recs.append({'slug':slug,'name':name,'phone':phone,'addr':addr,'tag':tag,'tags':[t for t in tags]})
# phone first, then name
recs.sort(key=lambda x:(0 if x['phone'] else 1, x['name'].lower()))
TOTAL=len(recs); PHONE=sum(1 for r in recs if r['phone']); HOURS=0
PAGE=40
NPAGES=(TOTAL+PAGE-1)//PAGE
src=open('/tmp/oax.html',encoding='utf-8').read()
i=src.find('<tbody>'); j=src.find('</tbody>')
head=src[:i+len('<tbody>')]; tail=src[j:]
BASE='https://qalabi.github.io/clinic-directory-world/dental/city/MX/'
def page_url(n): return BASE+('oaxaca-de-juarez.html' if n==1 else f'oaxaca-de-juarez-{n}.html')
def build(n):
    start=(n-1)*PAGE; chunk=recs[start:start+PAGE]
    h=head
    # counts
    h=h.replace('— 131 عيادة |', f'— {TOTAL} عيادة |')
    h=re.sub(r'<meta name="description" content="[^"]*">',
             f'<meta name="description" content="{TOTAL} عيادة أسنان في {CITY}، المكسيك، منها {PHONE} برقم هاتف منشور. كل سجل بمصدره وتاريخ تحديثه.">', h)
    h=h.replace('المكسيك · 131 عيادة أسنان في هذا الدليل', f'المكسيك · {TOTAL} عيادة أسنان في هذا الدليل')
    h=h.replace('<dt>عدد العيادات</dt><dd>131</dd>', f'<dt>عدد العيادات</dt><dd>{TOTAL}</dd>')
    h=h.replace('<dt>برقم هاتف منشور</dt><dd>131</dd>', f'<dt>برقم هاتف منشور</dt><dd>{PHONE}</dd>')
    h=re.sub(r'<dt>بساعات عمل منشورة</dt><dd>\d+</dd>', '', h)
    # canonical + hreflang
    h=re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{page_url(n)}">', h)
    if n>1:
        h=re.sub(r'<link rel="alternate"[^>]*>', '', h)
    nav=''
    if n>1: nav+=f'<link rel="prev" href="{page_url(n-1)}">'
    if n<NPAGES: nav+=f'<link rel="next" href="{page_url(n+1)}">'
    h=h.replace('</head>', nav+'</head>')
    # schema
    items=','.join(json.dumps({"@type":"ListItem","position":k+1,"name":c['name'],
        "url":f"https://qalabi.github.io/clinic-directory-world/dental/c/MX/{c['slug']}.html"},ensure_ascii=False) for k,c in enumerate(chunk))
    schema='{"@context":"https://schema.org","@type":"ItemList","name":"عيادات الأسنان في %s","numberOfItems":%d,"itemListElement":[%s]}'%(CITY,len(chunk),items)
    h=re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">'+schema+'</script>', h, count=1, flags=re.S)
    intro=('<p>%d عيادة أسنان في %s، منها <b>%d</b> برقم هاتف منشور. '
           'الترتيب يبدأ بالعيادات اللي عندها رقم تليفون، وكل سجل مبني على بيانات OpenStreetMap بمصدره وتاريخ تحديثه. '
           'الأرقام والمواعيد بتتغيّر، فاتأكد من الرقم قبل الزيارة.</p>')%(TOTAL,CITY,PHONE)
    h=h.replace('</h1>','</h1>'+intro) if n==1 else h
    # specialities chips from data
    from collections import Counter
    lab={'general':'طب أسنان عام','ortho':'تقويم الأسنان','endo':'علاج جذور','implant':'زراعة أسنان','cosmetic':'تجميل أسنان'}
    cnt=Counter(t for c in recs for t in set(c['tags']))
    chips=''.join(f'<a class="dchip" href="../../index.html?cc=MX&city=Oaxaca%20de%20Ju%C3%A1rez&spec={k}">{lab.get(k,k)} <b>{v}</b></a>' for k,v in cnt.most_common())
    h=re.sub(r'<div class="dchips">.*?</div>', '<div class="dchips">'+chips+'</div>', h, count=1, flags=re.S)
    h=re.sub(r'<dt>التخصصات الموجودة</dt><dd>[^<]*</dd>', f'<dt>التخصصات الموجودة</dt><dd>{len(cnt)} تخصص</dd>', h)
    h=h.replace('<div class="f"></div>','')
    # thead: replace hours col with address
    h=h.replace('<th>ساعات العمل</th>','<th>العنوان</th>')
    # rows
    trs=[]
    for c in chunk:
        ph=f'<a href="tel:{html.escape(c["phone"])}">{html.escape(c["phone"])}</a>' if c['phone'] else '<span class="dmut">غير منشور</span>'
        ad=html.escape(c['addr']) if c['addr'] else '<span class="dmut">غير منشور</span>'
        trs.append(f'<tr><td><a href="../../c/MX/{c["slug"]}.html">{html.escape(c["name"])}</a><div class="dmut">{c["tag"]}</div></td>'
                   f'<td dir="ltr" style="white-space:nowrap">{ph}</td><td>{ad}</td></tr>')
    body=''.join(trs)
    t=tail
    old_note=re.search(r'<p class="dnote">معروض 40 من 131\..*?</p>', t, flags=re.S)
    navs=[]
    for k in range(1,NPAGES+1):
        label=str(k)
        if k==n: navs.append(f'<b aria-current="page">{label}</b>')
        else: navs.append(f'<a href="{page_url(k).split("/")[-1]}">{label}</a>')
    note=(f'<p class="dnote">معروض {len(chunk)} من {TOTAL} — صفحة {n} من {NPAGES}. '
          +' '.join(navs)+'</p>')
    if old_note: t=t[:old_note.start()]+note+t[old_note.end():]
    return h+body+t
os.makedirs('/tmp/out',exist_ok=True)
for n in range(1,NPAGES+1):
    out=build(n)
    fn='/tmp/out/'+('oaxaca-de-juarez.html' if n==1 else f'oaxaca-de-juarez-{n}.html')
    open(fn,'w',encoding='utf-8').write(out)
    left=out.count('131')+out.count('معروض 40')
    print(fn, len(out.encode()), 'stale-count-hits:', left, 'rows:', out.count('<tr><td>'))
print("TOTAL",TOTAL,"PHONE",PHONE,"PAGES",NPAGES)
