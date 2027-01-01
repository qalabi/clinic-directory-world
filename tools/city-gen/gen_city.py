# -*- coding: utf-8 -*-
import json, re, html, os, sys, subprocess
from collections import Counter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'data')
NAMES=json.load(open(D+'/names.json'))
DATA={}
def country_rows(cc):
    if cc not in DATA:
        DATA[cc]=json.load(open(f'{D}/{cc}.json'))
    return {r[0]:r for r in DATA[cc]['rows']}
TAG_AR={'general':'طب أسنان عام','ortho':'تقويم الأسنان','endo':'علاج جذور','implant':'زراعة أسنان','cosmetic':'تجميل أسنان','pedo':'أسنان أطفال','perio':'علاج لثة','prostho':'تركيبات أسنان','surgery':'جراحة فم'}
TAG_EN={'general':'General dentistry','ortho':'Orthodontics','endo':'Root canal','implant':'Implants','cosmetic':'Cosmetic dentistry','pedo':'Paediatric dentistry','perio':'Periodontics','prostho':'Prosthodontics','surgery':'Oral surgery'}
BASE='https://qalabi.github.io/clinic-directory-world/dental'
PAGE=40
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def page_exists(cc, slug, lang):
    """لينك بيوّدي على ٤٠٤ أسوأ من مفيش لينك — نربط بس اللي ليه صفحة."""
    sub = ('en/c/' if lang == 'en' else 'c/')
    return os.path.exists(os.path.join(REPO, 'dental', sub, cc, slug + '.html'))
def fetch(u,path):
    if not os.path.exists(path):
        subprocess.run(['curl','-s',u,'-o',path],check=True)
    return open(path,encoding='utf-8').read()
def build_city(cc, slug, city_strings, dry=True, page_size=None):
    rows=country_rows(cc)
    sel=[n for n in NAMES if n[2]==cc and n[3] in city_strings]
    recs=[]
    for s,name,c, city, tags, flag in sel:
        r=rows.get(s)
        if not r: continue
        phone=str(r[3]).strip(); web=str(r[4]).strip()
        if not phone and not web: continue
        recs.append({'slug':s,'name':name,'phone':phone,'web':web,'tags':list(tags)})
    PS=page_size or PAGE
    recs.sort(key=lambda x:(0 if x['phone'] else 1, x['name'].lower()))
    ALL=len(sel); TOTAL=len(recs); PHONE=sum(1 for r in recs if r['phone']); NPAGES=max(1,(TOTAL+PS-1)//PS)
    cnt=Counter(t for c in recs for t in set(c['tags']))
    def first_tag(tags):
        for k in ('ortho','implant','cosmetic','endo'):
            if k in tags: return k
        return 'general'
    def url(lang,n):
        pre=f'{BASE}/city/{cc}/' if lang=='ar' else f'{BASE}/en/city/{cc}/'
        return pre+(f'{slug}.html' if n==1 else f'{slug}-{n}.html')
    out=[]
    for lang in ('ar','en'):
        tpl_url=url(lang,1)
        tpl=fetch(tpl_url, f'/tmp/tpl_{lang}_{cc}_{slug}.html')
        i=tpl.find('<tbody>'); j=tpl.find('</tbody>')
        if i<0 or j<0:
            print('TEMPLATE MISSING',lang,tpl_url); return None
        head0=tpl[:i+len('<tbody>')]; tail0=tpl[j:]
        city = re.search(r'<h1>([^<]*)</h1>',tpl).group(1)
        city = re.sub(r'^(عيادات الأسنان في |Dental clinics in )','',city).strip()
        dsub = re.search(r'<p class="dsub">([^<·]*)·',tpl)
        country = dsub.group(1).strip() if dsub else ''
        for n in range(1,NPAGES+1):
            chunk=recs[(n-1)*PS:n*PS]
            h=head0
            if lang=='ar':
                SPNOTE='المجموع أكبر من عدد العيادات لأن العيادة الواحدة ممكن يكون عندها أكتر من تخصص.'
                pg = (f' — صفحة {n} من {NPAGES}' if n>1 else '')
                h=re.sub(r'(— )?\d+ عيادة( — صفحة \d+ من \d+)? \|', f'— {ALL} عيادة{pg} |', h)
                h=re.sub(r'<meta name="description" content="[^"]*">',
                  f'<meta name="description" content="{ALL} عيادة أسنان في {city}، {country}، منها {TOTAL} بطريقة تواصل ({PHONE} برقم هاتف). {"صفحة "+str(n)+" من "+str(NPAGES)+"." if n>1 else "كل سجل بمصدره وتاريخ تحديثه."}">',h)
                h=re.sub(r'· \d+ عيادة أسنان في هذا الدليل', f'· {ALL} عيادة أسنان في هذا الدليل', h)
                h=re.sub(r'(<dt>عدد العيادات</dt><dd>)\d+(</dd>)', rf'\g<1>{ALL}\g<2>', h)
                h=re.sub(r'(<dt>برقم هاتف منشور</dt><dd>)\d+(</dd>)', rf'\g<1>{PHONE}\g<2>', h)
                h=re.sub(r'<div class="f"><dt>بساعات عمل منشورة</dt><dd>\d+</dd></div>','',h)
                h=re.sub(r'<div class="f"></div>','',h)
                h=re.sub(r'<dt>التخصصات الموجودة</dt><dd>[^<]*</dd>', f'<dt>التخصصات الموجودة</dt><dd>{len(cnt)} تخصص</dd>',h)
                chips=''.join(f'<a class="dchip" href="../../index.html?cc={cc}&city={html.escape(city)}&spec={k}">{TAG_AR.get(k,k)} <b>{v}</b></a>' for k,v in cnt.most_common())
                h=re.sub(r'<div class="dchips">.*?</div>','<div class="dchips">'+chips+'</div>',h,count=1,flags=re.S)
                h=h.replace('<div class="dchips">'+chips+'</div>','<div class="dchips">'+chips+'</div><p class="dnote">'+SPNOTE+'</p>')
                h=re.sub(r'<th>(?:ساعات العمل|العنوان)</th>','',h)
                intro=(f'<p><bdi>{ALL}</bdi> عيادة أسنان في <bdi>{city}</bdi>، منها <b><bdi>{TOTAL}</bdi></b> بطريقة تواصل منشورة (<bdi>{PHONE}</bdi> برقم هاتف). '
                       'الترتيب يبدأ بالعيادات اللي عندها رقم تليفون، وكل سجل مبني على بيانات OpenStreetMap بمصدره وتاريخ تحديثه. '
                       'الأرقام والمواعيد بتتغيّر، فاتأكد من الرقم قبل الزيارة.</p>')
                note=(f'<p class="dnote">بنعرض <b>{TOTAL}</b> عيادة عندها طريقة تواصل من إجمالي <b>{ALL}</b> — الباقي من غير تليفون ولا موقع في المصدر. '
                      f'معروض {len(chunk)} من {TOTAL} — صفحة {n} من {NPAGES}. ')
            else:
                SPNOTE='The totals add up to more than the number of clinics because one clinic can carry more than one specialty.'
                pg = (f' — page {n} of {NPAGES}' if n>1 else '')
                h=re.sub(r'(— )?\d+ clinics( — page \d+ of \d+)? \|', f'— {ALL} clinics{pg} |', h)
                h=re.sub(r'<meta name="description" content="[^"]*">',
                  f'<meta name="description" content="{ALL} dental clinics in {city}, {country}, {TOTAL} of them with a published way to contact ({PHONE} with a phone number). {"Page "+str(n)+" of "+str(NPAGES)+"." if n>1 else "Every record carries its source and update date."}">',h)
                h=re.sub(r'· \d+ clinics in this directory', f'· {ALL} clinics in this directory', h)
                h=re.sub(r'(<dt>Clinics</dt><dd>)\d+(</dd>)', rf'\g<1>{TOTAL}\g<2>', h)
                h=re.sub(r'(<dt>With a phone</dt><dd>)\d+(</dd>)', rf'\g<1>{PHONE}\g<2>', h)
                h=re.sub(r'<div class="f"><dt>With hours</dt><dd>\d+</dd></div>','',h)
                h=re.sub(r'<div class="f"></div>','',h)
                chips=''.join(f'<a class="dchip" href="../../index.html?cc={cc}&city={html.escape(city)}&spec={k}">{TAG_EN.get(k,k)} <b>{v}</b></a>' for k,v in cnt.most_common())
                h=re.sub(r'<div class="dchips">.*?</div>','<div class="dchips">'+chips+'</div>',h,count=1,flags=re.S)
                h=h.replace('<div class="dchips">'+chips+'</div>','<div class="dchips">'+chips+'</div><p class="dnote">'+SPNOTE+'</p>')
                intro=(f'<p><bdi>{ALL}</bdi> dental clinics in <bdi>{city}</bdi>, {TOTAL} of them with a published way to reach them ({PHONE} with a phone number). '
                       'The list starts with clinics that have a phone, and every record is built on OpenStreetMap data with its source and update date. '
                       'Numbers and hours change, so check the number before you visit.</p>')
                note=(f'<p class="dnote">Showing <b>{TOTAL}</b> clinics with a published way to contact out of <b>{ALL}</b> — the rest have neither a phone nor a website in the source. '
                      f'Page {n} of {NPAGES}, {len(chunk)} rows. ')
            h=re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url(lang,n)}">', h)
            h=re.sub(r'<link rel="alternate"[^>]*>\s*','',h)
            nav=(f'<link rel="alternate" hreflang="ar" href="{url("ar",n)}">'
                 f'<link rel="alternate" hreflang="en" href="{url("en",n)}">')
            if n>1: nav+=f'<link rel="prev" href="{url(lang,n-1)}">'
            if n<NPAGES: nav+=f'<link rel="next" href="{url(lang,n+1)}">'
            h=h.replace('</head>', nav+'<style>.dtablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}</style></head>')
            items=','.join(json.dumps({"@type":"ListItem","position":k+1,"name":c['name'],"url":f"{BASE}/c/{cc}/{c['slug']}.html"},ensure_ascii=False) for k,c in enumerate(chunk))
            nm=('عيادات الأسنان في '+city) if lang=='ar' else ('Dental clinics in '+city)
            schema=json.dumps({"@context":"https://schema.org","@type":"ItemList","name":nm,"numberOfItems":len(chunk),"itemListElement":json.loads('['+items+']')},ensure_ascii=False)
            h=re.sub(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">'+schema+'</script>',h,count=1,flags=re.S)
            if n==1:
                h=h.replace('</h1>','</h1>'+intro)
                lbl='تقويم الأسنان — 7,176 عيادة' if lang=='ar' else 'Orthodontics — 7,176 clinics'
                if '<div class="dactbar">' in h:
                    h=h.replace('<div class="dactbar">','<div class="dactbar"><a class="dbtn ghost" href="../../ortho.html">'+lbl+'</a>',1)
                else:
                    h=h.replace(intro, intro+'<p><a class="dbtn ghost" href="../../ortho.html">'+lbl+'</a></p>',1)
                if slug=='berlin':
                    if lang=='ar':
                        extra='<a class="dbtn ghost" href="berlin-saturday.html">عيادات فاتحة السبت — 20</a> <a class="dbtn ghost" href="berlin-arabic.html">فريقها بيتكلم عربي — 5</a>'
                    else:
                        extra='<a class="dbtn ghost" href="berlin-saturday.html">Open on Saturday — 20</a> <a class="dbtn ghost" href="berlin-arabic.html">Arabic-speaking team — 5</a>'
                    if '<div class="dactbar">' in h:
                        h=h.replace('<div class="dactbar">','<div class="dactbar">'+extra,1)
                    else:
                        h=h.replace(intro, intro+'<p>'+extra+'</p>',1)
            trs=[]
            for c in chunk:
                tag=(TAG_AR if lang=='ar' else TAG_EN).get(first_tag(c['tags']),first_tag(c['tags']))
                np_='غير منشور' if lang=='ar' else 'Not published'
                ph=f'<a href="tel:{html.escape(c["phone"])}">{html.escape(c["phone"])}</a>' if c['phone'] else f'<span class="dmut">{np_}</span>'
                site=(f'<div class="dmut"><a href="{html.escape(c["web"])}" rel="noopener nofollow" target="_blank" dir="ltr">{"الموقع" if lang=="ar" else "Website"}</a></div>') if c['web'] else ''
                trs.append(f'<tr><td><a href="../../c/{cc}/{c["slug"]}.html">{html.escape(c["name"])}</a><div class="dmut">{tag}</div>{site}</td>'
                           f'<td dir="ltr" style="white-space:nowrap">{ph}</td></tr>')
            t=tail0
            m=re.search(r'<p class="dnote">(?:معروض|Showing) \d+ (?:من|of) \d+.*?</p>',t,flags=re.S)
            links=' '.join(f'<b aria-current="page">{k}</b>' if k==n else f'<a href="{url(lang,k).split("/")[-1]}">{k}</a>' for k in range(1,NPAGES+1))
            if m: t=t[:m.start()]+note+links+'</p>'+t[m.end():]
            doc=h+''.join(trs)+t
            NOTE = 'المجموع أكبر من عدد العيادات لأن العيادة الواحدة ممكن يكون عندها أكتر من تخصص.' if lang=='ar' else 'The totals add up to more than the number of clinics because one clinic can carry more than one specialty.'
            if NOTE not in doc:
                doc = re.sub(r'(<div class="dchips">.*?</div>)', lambda m: m.group(1)+'<p class="dnote">'+NOTE+'</p>', doc, count=1, flags=re.S)
            out.append((lang,n,doc))
    return {'total':TOTAL,'phone':PHONE,'pages':NPAGES,'docs':out,'city':city,'country':country}
if __name__=='__main__':
    cc=sys.argv[1]; slug=sys.argv[2]; strings=json.loads(sys.argv[3])
    r=build_city(cc,slug,strings)
    if not r: sys.exit(1)
    os.makedirs(f'/tmp/g3/{cc}',exist_ok=True)
    for lang,n,doc in r['docs']:
        fn=f"/tmp/g3/{cc}/{lang}_"+('base.html' if n==1 else f'{n}.html')
        open(fn,'w',encoding='utf-8').write(doc)
    print(cc,slug,r['city'],r['country'],'total',r['total'],'phone',r['phone'],'pages',r['pages'])
