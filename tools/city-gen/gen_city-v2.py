# -*- coding: utf-8 -*-
import json, re, html, os, sys
from collections import Counter
D='/tmp/dd'
names=json.load(open(D+'/names.json'))
mx=json.load(open(D+'/MX.json'))
rows={r[0]:r for r in mx['rows']}
CITY='Oaxaca de Juárez'
CITY_Q='Oaxaca%20de%20Ju%C3%A1rez'
PAGE=40
TAG_AR={'general':'طب أسنان عام','ortho':'تقويم الأسنان','endo':'علاج جذور','implant':'زراعة أسنان','cosmetic':'تجميل أسنان'}
TAG_EN={'general':'General dentistry','ortho':'Orthodontics','endo':'Root canal','implant':'Implants','cosmetic':'Cosmetic dentistry'}
sel=[n for n in names if n[2]=='MX' and 'axaca' in n[3]]
recs=[]
for slug,name,cc,city,tags,flag in sel:
    r=rows.get(slug)
    if not r: continue
    phone=str(r[3]).strip(); addr=str(r[2]).strip()
    if not phone and not addr: continue
    recs.append({'slug':slug,'name':name,'phone':phone,'addr':addr,'tags':list(tags)})
recs.sort(key=lambda x:(0 if x['phone'] else 1, x['name'].lower()))
TOTAL=len(recs); PHONE=sum(1 for r in recs if r['phone']); NPAGES=(TOTAL+PAGE-1)//PAGE
cnt=Counter(t for c in recs for t in set(c['tags']))
def first_tag(tags):
    for k in ('ortho','implant','cosmetic','endo'):
        if k in tags: return k
    return 'general'
BASE='https://qalabi.github.io/clinic-directory-world/dental'
def url(lang,n):
    pre=f'{BASE}/city/MX/' if lang=='ar' else f'{BASE}/en/city/MX/'
    return pre+('oaxaca-de-juarez.html' if n==1 else f'oaxaca-de-juarez-{n}.html')
def build(lang,n):
    tpl='/tmp/oax.html' if lang=='ar' else '/tmp/en_oax.html'
    src=open(tpl,encoding='utf-8').read()
    i=src.find('<tbody>'); j=src.find('</tbody>')
    head=src[:i+len('<tbody>')]; tail=src[j:]
    start=(n-1)*PAGE; chunk=recs[start:start+PAGE]
    h=head
    if lang=='ar':
        h=h.replace('— 131 عيادة |', f'— {TOTAL} عيادة |')
        h=re.sub(r'<meta name="description" content="[^"]*">',
          f'<meta name="description" content="{TOTAL} عيادة أسنان في {CITY}، المكسيك، منها {PHONE} برقم هاتف منشور. كل سجل بمصدره وتاريخ تحديثه.">',h)
        h=h.replace('المكسيك · 131 عيادة أسنان في هذا الدليل', f'المكسيك · {TOTAL} عيادة أسنان في هذا الدليل')
        h=h.replace('<dt>عدد العيادات</dt><dd>131</dd>', f'<dt>عدد العيادات</dt><dd>{TOTAL}</dd>')
        h=h.replace('<dt>برقم هاتف منشور</dt><dd>131</dd>', f'<dt>برقم هاتف منشور</dt><dd>{PHONE}</dd>')
        h=re.sub(r'<dt>بساعات عمل منشورة</dt><dd>\d+</dd>','',h)
        h=re.sub(r'<dt>التخصصات الموجودة</dt><dd>[^<]*</dd>', f'<dt>التخصصات الموجودة</dt><dd>{len(cnt)} تخصص</dd>',h)
        chips=''.join(f'<a class="dchip" href="../../index.html?cc=MX&city={CITY_Q}&spec={k}">{TAG_AR[k]} <b>{v}</b></a>' for k,v in cnt.most_common())
        h=re.sub(r'<div class="dchips">.*?</div>','<div class="dchips">'+chips+'</div>',h,count=1,flags=re.S)
        h=h.replace('<div class="f"></div>','')
        h=h.replace('<th>ساعات العمل</th>','<th>العنوان</th>')
        intro=(f'<p><bdi>{TOTAL}</bdi> عيادة أسنان في <bdi>{CITY}</bdi>، منها <b><bdi>{PHONE}</bdi></b> برقم هاتف منشور. '
               'الترتيب يبدأ بالعيادات اللي عندها رقم تليفون، وكل سجل مبني على بيانات OpenStreetMap بمصدره وتاريخ تحديثه. '
               'الأرقام والمواعيد بتتغيّر، فاتأكد من الرقم قبل الزيارة.</p>')
        note=(f'<p class="dnote">معروض {len(chunk)} من {TOTAL} — صفحة {n} من {NPAGES}. ')
    else:
        h=h.replace('— 131 clinics |', f'— {TOTAL} clinics |')
        h=re.sub(r'<meta name="description" content="[^"]*">',
          f'<meta name="description" content="{TOTAL} dental clinics in {CITY}, Mexico. {PHONE} have a published phone number. Every record carries its source and update date.">',h)
        h=h.replace('Mexico · 131 clinics in this directory', f'Mexico · {TOTAL} clinics in this directory')
        h=h.replace('<dt>Clinics</dt><dd>131</dd>', f'<dt>Clinics</dt><dd>{TOTAL}</dd>')
        h=h.replace('<dt>With a phone</dt><dd>131</dd>', f'<dt>With a phone</dt><dd>{PHONE}</dd>')
        h=re.sub(r'<div class="f"><dt>With hours</dt><dd>\d+</dd></div>','',h)
        h=h.replace('<th>Hours</th>','<th>Address</th>')
        chips=''.join(f'<a class="dchip" href="../../index.html?cc=MX&city={CITY_Q}&spec={k}">{TAG_EN[k]} <b>{v}</b></a>' for k,v in cnt.most_common())
        h=re.sub(r'<div class="dchips">.*?</div>','<div class="dchips">'+chips+'</div>',h,count=1,flags=re.S)
        intro=(f'<p><bdi>{TOTAL}</bdi> dental clinics in <bdi>{CITY}</bdi>, {PHONE} of them with a published phone number. '
               'The list starts with clinics that have a phone, and every record is built on OpenStreetMap data with its source and update date. '
               'Numbers and hours change, so check the number before you visit.</p>')
        note=(f'<p class="dnote">Showing {len(chunk)} of {TOTAL} — page {n} of {NPAGES}. ')
    # canonical + hreflang pair + rel
    h=re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url(lang,n)}">', h)
    alts=(f'<link rel="alternate" hreflang="ar" href="{url("ar",n)}">'
          f'<link rel="alternate" hreflang="en" href="{url("en",n)}">')
    h=re.sub(r'<link rel="alternate"[^>]*>\s*','',h)
    nav=alts
    if n>1: nav+=f'<link rel="prev" href="{url(lang,n-1)}">'
    if n<NPAGES: nav+=f'<link rel="next" href="{url(lang,n+1)}">'
    h=h.replace('</head>', nav+'</head>')
    # schema
    items=','.join(json.dumps({"@type":"ListItem","position":k+1,"name":c['name'],
        "url":f"{BASE}/c/MX/{c['slug']}.html"},ensure_ascii=False) for k,c in enumerate(chunk))
    schema='{"@context":"https://schema.org","@type":"ItemList","name":"%s","numberOfItems":%d,"itemListElement":[%s]}'%(
        ('عيادات الأسنان في '+CITY) if lang=='ar' else ('Dental clinics in '+CITY), len(chunk), items)
    h=re.sub(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">'+schema+'</script>',h,count=1,flags=re.S)
    if n==1: h=h.replace('</h1>','</h1>'+intro)
    trs=[]
    for c in chunk:
        tag=(TAG_AR if lang=='ar' else TAG_EN)[first_tag(c['tags'])]
        ph=f'<a href="tel:{html.escape(c["phone"])}">{html.escape(c["phone"])}</a>' if c['phone'] else f'<span class="dmut">{"غير منشور" if lang=="ar" else "Not published"}</span>'
        ad=html.escape(c['addr']) if c['addr'] else f'<span class="dmut">{"غير منشور" if lang=="en" else "غير منشور"}</span>'
        trs.append(f'<tr><td><a href="../../c/MX/{c["slug"]}.html">{html.escape(c["name"])}</a><div class="dmut">{tag}</div></td>'
                   f'<td dir="ltr" style="white-space:nowrap">{ph}</td><td>{ad}</td></tr>')
    t=tail
    m=re.search(r'<p class="dnote">(?:معروض 40 من 131|Showing 40 of 131).*?</p>',t,flags=re.S)
    links=' '.join(f'<b aria-current="page">{k}</b>' if k==n else f'<a href="{url(lang,k).split("/")[-1]}">{k}</a>' for k in range(1,NPAGES+1))
    if m: t=t[:m.start()]+note+links+'</p>'+t[m.end():]
    return h+''.join(trs)+t
out='/tmp/out2'
for lang in ('ar','en'):
    os.makedirs(out+'/'+lang,exist_ok=True)
    for n in range(1,NPAGES+1):
        doc=build(lang,n)
        fn=out+f'/{lang}/'+('oaxaca-de-juarez.html' if n==1 else f'oaxaca-de-juarez-{n}.html')
        open(fn,'w',encoding='utf-8').write(doc)
    print(lang,"built",NPAGES,"pages")
print("TOTAL",TOTAL,"PHONE",PHONE,"PAGES",NPAGES,"tags",dict(cnt))
