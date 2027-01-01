#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""lastmod لخرائط كبيرة — مرور واحد على git بدل استدعاء لكل ملف.

بيقرأ `git log --name-only --format=C%cI` مرة واحدة ويبني خريطة «ملف → تاريخ آخر كوميت»،
وبعدها يحقن <lastmod> في كل <url> من خرائط الموقع.

    python3 tools/sitemap-lastmod-fast.py dental/dental-1.xml dental/dental-2.xml ... [--apply]

قاعدة إضافية للعيادات: --floor 2026-12-21 — التاريخ ده أرضية، لأن الصفحة مبنية من
بيانات OpenStreetMap بتاريخه، فأي تاريخ أقدم منه مش حقيقي.
"""
import os
import re
from urllib.parse import unquote
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DEFAULT_BASE = 'https://qalabi.github.io/clinic-directory-world/'


def build_map():
    out = subprocess.run(['git', '-c', 'core.quotePath=false', 'log', '--name-only', '--format=C%cI'],
                         cwd=ROOT, capture_output=True, text=True, timeout=300).stdout
    dates = {}
    cur = None
    for line in out.splitlines():
        if line.startswith('C') and len(line) > 20:
            cur = line[1:].strip()
        elif line.strip() and cur:
            dates.setdefault(line.strip(), cur)  # أول ظهور = الأحدث (git log بترتيب تنازلي)
    return dates


def main():
    argv = sys.argv[1:]
    args, skip = [], False
    for a in argv:
        if skip:
            skip = False
            continue
        if a in ('--floor', '--base'):
            skip = True
            continue
        if a.startswith('--'):
            continue
        args.append(a)
    apply = '--apply' in sys.argv
    floor = None
    if '--floor' in sys.argv:
        floor = sys.argv[sys.argv.index('--floor') + 1]
    base = DEFAULT_BASE
    if '--base' in sys.argv:
        base = sys.argv[sys.argv.index('--base') + 1]

    dates = build_map()
    print('ملفات في تاريخ git:', len(dates))
    total_add = total_same = total_miss = 0
    for rel in args:
        path = os.path.join(ROOT, rel)
        xml = open(path, encoding='utf-8').read()
        added = same = miss = 0

        def rep(m):
            nonlocal added, same, miss
            loc = m.group(1)
            block = m.group(0)
            u = loc[len(base):] if loc.startswith(base) else loc
            u = u.split('?')[0]
            if u.endswith('/') or u == '':
                u += 'index.html'
            d = dates.get(u) or dates.get(unquote(u))
            if not d:
                miss += 1
                return block
            if floor and d < floor:
                d = floor
            ex = re.search(r'<lastmod>[^<]*</lastmod>', block)
            if ex:
                if ex.group(0) == '<lastmod>%s</lastmod>' % d:
                    same += 1
                    return block
                return block.replace(ex.group(0), '<lastmod>%s</lastmod>' % d)
            added += 1
            return block.replace('</loc>', '</loc><lastmod>%s</lastmod>' % d, 1)

        new = re.sub(r'<url>\s*<loc>([^<]+)</loc>.*?</url>', rep, xml, flags=re.S)
        print('%s: +%d · نفس الشيء %d · مش لاقي %d' % (rel, added, same, miss))
        if apply and new != xml:
            open(path, 'w', encoding='utf-8').write(new)
        total_add += added
        total_same += same
        total_miss += miss
    print('الإجمالي: +%d · نفس الشيء %d · مش لاقي %d%s'
          % (total_add, total_same, total_miss, '' if apply else '  (معاينة)'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
