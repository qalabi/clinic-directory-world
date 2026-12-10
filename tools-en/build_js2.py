import json, re, os, shutil
os.chdir('/tmp/cw')

# 1. build_en should not point the EN pages at the Arabic app.js / country.js
p = 'tools-en/build_en.py'
s = open(p).read()
s = s.replace("'counter.js', 'app.js', 'country.js',", "'counter.js',")
open(p, 'w').write(s)

# 2. translate country.js with the same literal pass and write en/country.js
d = json.load(open('tools-en/ui-js.json', encoding='utf-8'))
AR = re.compile(r'[\u0600-\u06FF]')
lit = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"")
LONG = {
 'دليل عالمي للمستشفيات في كل دولة فيها بيانات مفتوحة.': 'A world directory of hospitals in every country with open data. The data comes from Wikidata (CC0) and from the facilities\u2019 own official pages, and every page shows the source and the date. Some names, numbers or locations may be out of date, so call the facility before relying on them.',
 'دليل للمستشفيات والعيادات من بيانات مفتوحة': 'A directory of hospitals and clinics from open data (Wikidata CC0) and from the facilities\u2019 own official pages. Every facility shows its source and the date it was read. Some data may be out of date, so call the facility before you go.',
 'بيانات المنشآت العامة': 'Public facility data (name, location, phone) comes from Wikidata (CC0) or from the facilities\u2019 own official pages. A facility can ask for its data to be corrected or removed at any time.',
}

def translate(src):
    left = []
    def sub(m):
        q = m.group(0)[0]
        body = m.group(1) if m.group(1) is not None else m.group(2)
        if not AR.search(body):
            return m.group(0)
        if body in d:
            return q + d[body] + q
        for pref, en in LONG.items():
            if body.startswith(pref):
                return q + en + q
        left.append(body)
        return m.group(0)
    return lit.sub(sub, src), left

for name in ('country.js',):
    src = open(name, encoding='utf-8').read()
    out, left = translate(src)
    open('en/' + name, 'w', encoding='utf-8').write(out)
    print(name, 'left:', len(set(left)))
    for x in sorted(set(left), key=len, reverse=True)[:10]:
        print('   |', x[:120])
