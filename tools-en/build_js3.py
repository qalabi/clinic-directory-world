import json, re, os, sys
import re
os.chdir('/tmp/cw')
sys.path.insert(0, 'tools-en')
import build_en as B

d = json.load(open('tools-en/ui-js.json', encoding='utf-8'))
AR = re.compile(r'[\u0600-\u06FF]')
lit = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"")
LONG = {
 'دليل عالمي للمستشفيات في كل دولة فيها بيانات مفتوحة.': 'A world directory of hospitals in every country with open data. The data comes from Wikidata (CC0) and from the facilities\u2019 own official pages, and every page shows the source and the date. Some names, numbers or locations may be out of date, so call the facility before relying on them.',
 'دليل للمستشفيات والعيادات من بيانات مفتوحة': 'A directory of hospitals and clinics from open data (Wikidata CC0) and from the facilities\u2019 own official pages. Every facility shows its source and the date it was read. Some data may be out of date, so call the facility before you go.',
 'بيانات المنشآت العامة': 'Public facility data (name, location, phone) comes from Wikidata (CC0) or from the facilities\u2019 own official pages. A facility can ask for its data to be corrected or removed at any time.',
}

def pass_literals(src):
    left = []
    def sub(m):
        q = m.group(0)[0]
        body = m.group(1) if m.group(1) is not None else m.group(2)
        if not AR.search(body):
            return m.group(0)
        def esc(val):
            return val.replace('\\', '\\\\').replace(q, '\\' + q)
        if body in d:
            return q + esc(d[body]) + q
        for pref, en in LONG.items():
            if body.startswith(pref):
                return q + esc(en) + q
        left.append(body)
        return m.group(0)
    return lit.sub(sub, src), left

def tr_combined(text):
    s = text.strip()
    if s in d:
        return text.replace(s, d[s].replace("'", "\\'"))
    out = B.tr(text)
    if out != text and AR.search(text):
        return out.replace("'", "\\'")
    return text


def pass_textnodes(src):
    # translate Arabic inside HTML fragments that live inside JS strings
    def sub(m):
        inner = m.group(1)
        if not AR.search(inner):
            return m.group(0)
        return '>' + tr_combined(inner) + '<'
    return re.sub(r'>([^<>]+)<', sub, src)

for name in ('country.js', 'app.js'):
    src = open(name, encoding='utf-8').read()
    out, left = pass_literals(src)
    def sub_attr(m):
        name, val = m.group(1), m.group(2)
        return f'{name}="{tr_combined(val)}"'
    out = re.sub(r'>([^<>]+)<', lambda m: '>' + tr_combined(m.group(1)) + '<', out)
    out = re.sub(r'\b(title|aria-label|placeholder)="([^"]*)"', sub_attr, out)
    open('en/' + name, 'w', encoding='utf-8').write(out)
    # last pass: fragment keys (leading or trailing space) that sit right after a
    # closing quote and before markup, which neither literal nor text pass can see
    for k in sorted([x for x in d if x != x.strip()], key=len, reverse=True):
        val_s = d[k].replace("'", "\\'")
        for q, val in (("'", val_s), ('"', d[k])):
            out = out.replace(q + k, q + val)
            out = out.replace(k + q, val + q)
    # the EN pages live in /en/, so the data files are one level up
    out = out.replace("'data/", "'../data/").replace('"data/', '"../data/')
    # two sentences in country.js were literal translations that started mid-sentence
    out = out.replace("we worked it out from your browser", "We worked it out from your browser")
    out = out.replace("change it from the list next to the search", "Change it from the list next to the search")
    # country.js names countries through a helper that prefers Arabic; in the EN tree it must prefer English
    out = out.replace("function ar(o) { return o && typeof o === 'object' ? (o.ar || o.en || '') : (o || ''); }",
                      "function ar(o) { return o && typeof o === 'object' ? (o.en || o.ar || '') : (o || ''); }")
    # pin the language: the EN tree is English only; the switch back to Arabic is a link
    out = re.sub(r"var lang = \(function \(\) \{.*?\}\)\(\);", "var lang = 'en';", out, flags=re.S)
    # the in-page language button navigates to the Arabic SPA instead of toggling a now-missing dictionary
    # the in-page language button navigates to the Arabic SPA instead of toggling a now-missing dictionary
    out, n_btn = re.subn(r"if \(el\.hasAttribute\('data-lang'\)\) \{.*?route\(\); return;\s*\}",
                         "if (el.hasAttribute('data-lang')) {\n    location.href = '../app.html?lang=ar'; return;\n  }",
                         out, count=1, flags=re.S)
    if name == 'app.js':
        assert n_btn == 1, 'lang button handler not rewritten'
    open('en/' + name, 'w', encoding='utf-8').write(out)
    rem = set(re.findall(r"'([^'\n]*[\u0600-\u06FF][^'\n]*)'", out)) | set(re.findall(r'"([^"\n]*[\u0600-\u06FF][^"\n]*)"', out))
    print(name, 'literals_left:', len(left), 'arabic_literals_after_textpass:', len(rem))
    for x in sorted(rem, key=len, reverse=True)[:6]:
        print('   |', x[:110])
