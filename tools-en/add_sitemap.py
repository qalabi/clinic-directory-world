import os, re
os.chdir('/tmp/cw')
s = open('sitemap.xml', encoding='utf-8').read()
BASE = 'https://qalabi.github.io/clinic-directory-world/'
pages = ['index.html', 'c-eg.html', 'c-de.html', 'c-gb.html', 'c-ca.html', 'c-ae.html',
         'c-sa.html', 'data-status.html', 'niches.html', 'requests.html']
add = []
for p in pages:
    loc = BASE + 'en/' + p
    if loc not in s:
        add.append(f'  <url><loc>{loc}</loc><changefreq>weekly</changefreq></url>')
if add:
    s = s.replace('</urlset>', '\n'.join(add) + '\n</urlset>')
    open('sitemap.xml', 'w', encoding='utf-8').write(s)
print('added', len(add), 'en urls; total locs:', s.count('<loc>'))
