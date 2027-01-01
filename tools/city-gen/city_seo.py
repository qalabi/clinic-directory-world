#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""عناوين وأوصاف وبلوك إجابة لصفحات المدن العشرة — من أرقام الصفحة نفسها.

القاعدة: الأرقام بتتقرا من الصفحة (اللي الزائر بيشوفها)، مش من ملف البيانات،
عشان العنوان ما يقولش رقم والصفحة تقول رقم تاني.

    python3 tools/city-gen/city_seo.py            # معاينة
    python3 tools/city-gen/city_seo.py --apply
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

TARGETS = [('GB', 'london', 'لندن', 'London'), ('DE', 'berlin', 'برلين', 'Berlin'),
           ('PL', 'warszawa', 'وارسو', 'Warsaw'), ('CA', 'toronto', 'تورونتو', 'Toronto'),
           ('ES', 'madrid', 'مدريد', 'Madrid'), ('CA', 'vancouver', 'فانكوفر', 'Vancouver'),
           ('NL', 'amsterdam', 'أمستردام', 'Amsterdam'), ('CA', 'montreal', 'مونتريال', 'Montreal'),
           ('FR', 'paris', 'باريس', 'Paris'), ('ES', 'barcelona', 'برشلونة', 'Barcelona')]

SPEC_AR = {'general': 'طب أسنان عام', 'ortho': 'تقويم الأسنان', 'implant': 'زراعة الأسنان',
           'endo': 'علاج جذور', 'cosmetic': 'التجميل والتبييض', 'pedo': 'أسنان الأطفال',
           'perio': 'علاج اللثة', 'prostho': 'التركيبات والتعويضات', 'surgery': 'جراحة الفم والوجه'}


def numbers(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'<b>(\d+)</b>\s*</div><div><span>([^<]*)</span>', s)
    total = re.search(r'<span>([^<]*)</span><b>(\d+)</b>', s)
    cards = re.findall(r'<div class="f"><dt>([^<]+)</dt><dd>([\d,]+)', s)
    facts = {}
    for k, v in cards:
        facts[k.strip()] = int(v.replace(',', ''))
    specs = re.findall(r'<a[^>]*spec=([a-z]+)[^>]*>([^<]+)\s*<b>(\d+)</b>', s)
    return s, facts, specs


def main():
    apply = '--apply' in sys.argv
    done = 0
    for cc, slug, ar_name, en_name in TARGETS:
        ar = os.path.join(ROOT, 'dental', 'city', cc, slug + '.html')
        en = os.path.join(ROOT, 'dental', 'en', 'city', cc, slug + '.html')
        if not os.path.exists(ar):
            print('مش موجود:', ar)
            continue
        s, facts, specs = numbers(ar)
        total = next((v for k, v in facts.items() if 'عدد' in k or 'Clinics' in k), 0)
        phone = next((v for k, v in facts.items() if 'هاتف' in k), 0)
        hours = next((v for k, v in facts.items() if 'ساعات' in k), 0)
        top = [(re.sub(r'\s+', ' ', SPEC_AR.get(k, k)).strip(), int(n)) for _, k, n in specs][:3]
        if not total:
            print('مفيش أرقام:', ar)
            continue
        spec_line_ar = ' · '.join('%s (%d)' % (n, c) for n, c in top)
        spec_line_en = ' · '.join('%s (%d)' % (n, c) for n, c in top)

        # عربي
        title_ar = 'عيادات أسنان في %s — %d عيادة | مرجع عيادات الأسنان بالعربي' % (ar_name, total)
        hours_part = (' و%d بساعات عمل منشورة' % hours) if hours else ''
        desc_ar = ('%d عيادة أسنان في %s: %d بطريقة تواصل منشورة%s. '
                   'قايمة كاملة بمصدر وتاريخ تحديث لكل سجل.') % (total, ar_name, phone, hours_part)
        block_ar = ('<p class="dsub" style="font-weight:600">%d عيادة أسنان في %s، %d منها بطريقة تواصل منشورة%s.</p>'
                    '<p class="dsub">التخصصات الأكثر في المدينة: %s.</p>'
                    '<p class="dsub">كل سجل بمصدره وتاريخ تحديثه؛ الأرقام والمواعيد تتغير، فتأكد من الرقم قبل الزيارة.</p>') % (
            total, ar_name, phone, hours_part, spec_line_ar)

        for path, title, desc, block in ((ar, title_ar, desc_ar, block_ar),):
            s2 = open(path, encoding='utf-8').read()
            s2 = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, s2, count=1, flags=re.S)
            s2 = re.sub(r'<meta name="description" content="[^"]*">',
                        '<meta name="description" content="%s">' % desc, s2, count=1)
            if 'class="dsub" style="font-weight:600"' not in s2:
                s2 = s2.replace('<dl class="dfacts">', block + '<dl class="dfacts">', 1)
            if apply:
                open(path, 'w', encoding='utf-8').write(s2)
            done += 1
        print('%s %s: %d عيادة · %d تواصل · %d ساعات · %s' % (cc, slug, total, phone, hours, spec_line_ar))
    print('صفحات اتعملت: %d%s' % (done, '' if apply else '  (معاينة)'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
