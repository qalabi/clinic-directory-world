import json, re, os
os.chdir('/tmp/cw')
d = json.load(open('tools-en/ui-js.json', encoding='utf-8'))
# whole-literal matching only, so fragment keys are safe as long as they are exact literals
LONG = {
 'دليل عالمي للمستشفيات في كل دولة فيها بيانات مفتوحة.': 'A world directory of hospitals in every country with open data. The data comes from Wikidata (CC0) and from the facilities\u2019 own official pages, and every page shows the source and the date. Some names, numbers or locations may be out of date, so call the facility before relying on them.',
 'دليل للمستشفيات والعيادات من بيانات مفتوحة': 'A directory of hospitals and clinics from open data (Wikidata CC0) and from the facilities\u2019 own official pages. Every facility shows its source and the date it was read. Some data may be out of date, so call the facility before you go.',
 'بيانات المنشآت العامة': 'Public facility data (name, location, phone) comes from Wikidata (CC0) or from the facilities\u2019 own official pages. A facility can ask for its data to be corrected or removed at any time.',
}
js = open('app.js', encoding='utf-8').read()

AR = re.compile(r'[\u0600-\u06FF]')
lit = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"")

replaced = set()
left = []

def sub(m):
    q = m.group(0)[0]
    body = m.group(1) if m.group(1) is not None else m.group(2)
    if not AR.search(body):
        return m.group(0)
    if body in d:
        replaced.add(body)
        return q + d[body] + q
    for pref, en in LONG.items():
        if body.startswith(pref):
            replaced.add(pref)
            return q + en + q
    left.append(body)
    return m.group(0)

js = lit.sub(sub, js)
os.makedirs('en', exist_ok=True)
open('en/app.js', 'w', encoding='utf-8').write(js)
print('literals replaced:', len(replaced), 'left:', len(set(left)))
for x in sorted(set(left), key=len, reverse=True):
    print('  |', x[:180].replace('\n', ' '))
