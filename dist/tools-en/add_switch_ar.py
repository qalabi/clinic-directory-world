#!/usr/bin/env python3
"""Add the language switch to the Arabic pages and the hreflang pairs to both sides.

Additive only: inserts one link and one small style block after <body>, and two
<link rel="alternate" hreflang> tags in <head>. Running it twice changes nothing.
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['index.html', 'c-eg.html', 'c-de.html', 'c-gb.html', 'c-ca.html', 'c-ae.html',
         'c-sa.html', 'data-status.html', 'niches.html', 'requests.html', 'app.html', '404.html']

CSS = ('<style id="lang-switch-style">.lang-switch-en{position:fixed;inset-inline-end:12px;top:12px;z-index:9999;box-shadow:0 2px 10px rgba(0,0,0,.25);'
       'background:#12141a;color:#fff;border-radius:999px;padding:6px 12px;font:600 13px/1 system-ui,sans-serif;'
       'text-decoration:none;opacity:.92}.lang-switch-en:hover{opacity:1}</style>')

BASE = 'https://qalabi.github.io/clinic-directory-world/'


def hreflang(page):
    ar = BASE + page
    en = BASE + 'en/' + page
    return (f'<link rel="alternate" hreflang="ar" href="{ar}">'
            f'<link rel="alternate" hreflang="en" href="{en}">'
            f'<link rel="alternate" hreflang="x-default" href="{ar}">')


def patch(path, target, label='English'):
    src = open(path, encoding='utf-8').read()
    orig = src
    # keep an existing switch link correct instead of leaving a stale label
    def fix_link(m):
        return (f'<a class="lang-switch-en" href="{target}" hreflang="{"en" if label == "English" else "ar"}" '
                f'lang="{"en" if label == "English" else "ar"}" title="{label}">{label}</a>')
    if 'class="lang-switch-en"' in src:
        src = re.sub(r'<a class="lang-switch-en"[^>]*>[^<]*</a>', fix_link, src)
    if 'lang-switch-style' not in src:
        m = re.search(r'<body[^>]*>', src)
        if m:
            href_lang = 'en' if label == 'English' else 'ar'
            link = (f'<a class="lang-switch-en" href="{target}" hreflang="{href_lang}" lang="{href_lang}" '
                    f'title="{label}">{label}</a>')
            src = src[:m.end()] + CSS + link + src[m.end():]
    if 'hreflang="x-default"' not in src:
        page = os.path.basename(path)
        src = re.sub(r'</head>', hreflang(page) + '</head>', src, count=1)
    if src != orig:
        open(path, 'w', encoding='utf-8').write(src)
        return True
    return False


changed = 0
for page in PAGES:
    p = os.path.join(ROOT, page)
    if os.path.exists(p):
        changed += patch(p, 'en/' + page, 'English')
    q = os.path.join(ROOT, 'en', page)
    if os.path.exists(q):
        changed += patch(q, '../' + page, 'العربية')
print('pages changed:', changed)
