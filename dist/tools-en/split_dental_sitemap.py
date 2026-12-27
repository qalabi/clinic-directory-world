#!/usr/bin/env python3
"""Split dental/sitemap.xml into four small sitemaps plus an index.

Google reports "could not fetch" on the single 1.95 MB dental sitemap: the file
is valid but too big to fetch reliably from GitHub Pages. This script reads the
current dental sitemap (either a <urlset> or an index), keeps every URL, and
writes dental/dental-1.xml .. dental-4.xml with dental/sitemap.xml as the index
that points at them. Running it twice is safe: it always rebuilds from the
union of the index and the parts.

    python3 tools-en/split_dental_sitemap.py [--parts 4]
"""
import re, sys, os, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DENTAL = os.path.join(ROOT, 'dental')
INDEX = os.path.join(DENTAL, 'sitemap.xml')
BASE = 'https://qalabi.github.io/clinic-directory-world/dental/'
PARTS = 4
for i, a in enumerate(sys.argv):
    if a == '--parts':
        PARTS = int(sys.argv[i + 1])

LOC = re.compile(r'<loc>\s*([^<\s]+)\s*</loc>')

def locs_of(path):
    if not os.path.exists(path):
        return []
    return LOC.findall(open(path, encoding='utf-8').read())

# every URL: from the index (if it is one) and from the part files
urls = []
seen = set()
def add(u):
    if u not in seen:
        seen.add(u)
        urls.append(u)

for u in locs_of(INDEX):
    if u.endswith('.xml'):
        continue          # an index entry, not a page
    add(u)
for n in range(1, 50):
    p = os.path.join(DENTAL, 'dental-%d.xml' % n)
    if not os.path.exists(p):
        continue
    for u in locs_of(p):
        add(u)

if not urls:
    sys.exit('no URLs found')

size = math.ceil(len(urls) / PARTS)
names = []
for n in range(PARTS):
    chunk = urls[n * size:(n + 1) * size]
    if not chunk:
        continue
    name = 'dental-%d.xml' % (n + 1)
    names.append(name)
    body = ['<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    body += ['<url><loc>%s</loc></url>' % u for u in chunk]
    body.append('</urlset>')
    out = '\n'.join(body) + '\n'
    open(os.path.join(DENTAL, name), 'w', encoding='utf-8').write(out)
    print('%s: %d urls, %d bytes' % (name, len(chunk), len(out.encode())))

idx = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
idx += ['<sitemap><loc>%s%s</loc></sitemap>' % (BASE, n) for n in names]
idx.append('</sitemapindex>')
open(INDEX, 'w', encoding='utf-8').write('\n'.join(idx) + '\n')
print('sitemap.xml: index of %d parts, %d urls total' % (len(names), len(urls)))
