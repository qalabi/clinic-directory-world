#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يسحب بيانات كل عيادة من OpenStreetMap (Overpass) ويحفظها في الريبو.

ده الملف اللي بيحل مشكلة «الأصل ضاع»: الصفحات اتبنت من مستخرج OSM فيه عناوين
وساعات، والمستخرج ده مكانش محفوظ. السكربت ده بيعيد بناء الأصل ويحفظه.

الاستخدام:
    python3 tools/city-gen/fetch_osm.py                 # كمّل من حيث وقفت
    python3 tools/city-gen/fetch_osm.py --country DE    # دولة واحدة
    python3 tools/city-gen/fetch_osm.py --time-budget 100   # يقف بعد ١٠٠ ثانية

النتيجة: tools/city-gen/data/osm/<CC>.json
    {"cc": "DE", "pulled": "2027-01-01", "source": "Overpass API (ODbL)",
     "elements": {"<osm_id>": {"type": "node|way|relation", "tags": {...}, "lat":..,"lon":..}}}

قواعد لازم:
- `nwr(id:…)` مش `node(id:…)` — ٤٦٪ من العيادات ways.
- رقم الـid مش فريد بين الأنواع، فبناخد كل العناصر ونطابق في خطوة لاحقة على
  `addr:city` و`healthcare`/`amenity=dentist`.
"""
import glob
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DATA = os.path.join(HERE, 'data')
OUT = os.path.join(DATA, 'osm')
API = 'https://overpass-api.de/api/interpreter'
BATCH = 500
UA = 'clinic-directory-world/1.0 (OSM data refresh; contact via github)'


def ids_of(cc):
    """(id, expected_city, expected_name) لكل صف في الدولة."""
    try:
        d = json.load(open(os.path.join(DATA, cc + '.json'), encoding='utf-8'))
    except (OSError, ValueError):
        return []
    if not isinstance(d, dict):
        return []
    out = []
    for r in d.get('rows') or []:
        m = re.search(r'(\d+)$', str(r[0]))
        if not m:
            continue
        out.append((m.group(1), (r[2] or '').strip(), (r[1] or '').strip()))
    return out


def query(ids):
    q = '[out:json][timeout:120];nwr(id:%s);out tags center;' % ','.join(ids)
    body = urllib.parse.urlencode({'data': q}).encode()
    req = urllib.request.Request(API, data=body, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def main():
    budget = 100.0
    only = None
    args = sys.argv[1:]
    if '--time-budget' in args:
        budget = float(args[args.index('--time-budget') + 1])
    if '--country' in args:
        only = args[args.index('--country') + 1]

    os.makedirs(OUT, exist_ok=True)
    countries = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(DATA, '*.json')))
    countries = [c for c in countries if c != 'names' and re.fullmatch(r'[A-Z]{2}', c)]
    if only:
        countries = [only]

    started = time.time()
    done_files = 0
    total_elements = 0
    for cc in countries:
        dst = os.path.join(OUT, cc + '.json')
        if os.path.exists(dst):
            continue
        rows = ids_of(cc)
        if not rows:
            continue
        elements = {}
        for i in range(0, len(rows), BATCH):
            if time.time() - started > budget:
                print('وقفت بالوقت. آخر دولة ناقصة: %s (%d/%d صف اتحفظوا مؤقتًا)' % (cc, i, len(rows)))
                return 0
            chunk = rows[i:i + BATCH]
            try:
                data = query([c[0] for c in chunk])
            except Exception as e:  # noqa: BLE001
                print('فشل %s دفعة %d: %s — هعيد بعد ٦٠ ثانية' % (cc, i, e))
                time.sleep(60)
                try:
                    data = query([c[0] for c in chunk])
                except Exception as e2:  # noqa: BLE001
                    print('فشل تاني: %s — أقف' % e2)
                    return 1
            for e in data.get('elements', []):
                elements[str(e['id'])] = {
                    'type': e['type'],
                    'tags': e.get('tags', {}),
                    'lat': e.get('lat') or (e.get('center') or {}).get('lat'),
                    'lon': e.get('lon') or (e.get('center') or {}).get('lon'),
                }
            time.sleep(3.0)
        json.dump({'cc': cc, 'pulled': time.strftime('%Y-%m-%d'), 'source': 'Overpass API (ODbL)',
                   'asked': len(rows), 'elements': elements},
                  open(dst, 'w', encoding='utf-8'), ensure_ascii=False)
        done_files += 1
        total_elements += len(elements)
        print('%s: سألت %d · رجع %d' % (cc, len(rows), len(elements)))
    print('خلص: %d ملف · %d عنصر · %.0f ثانية' % (done_files, total_elements, time.time() - started))
    return 0


if __name__ == '__main__':
    sys.exit(main())
