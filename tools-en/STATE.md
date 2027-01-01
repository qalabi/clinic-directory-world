# العيادات EN build — state

## What is built and working
- `tools-en/build_en.py` — generates the EN pages into `en/` from the Arabic pages plus the dictionaries.
- `tools-en/build_js3.py` — generates `en/app.js` (0 Arabic literals left) and `en/country.js`.
- `tools-en/ui.json` — page dictionary (203 entries + pattern rules: counts, "Hospital · city", "Specialty (n)", country-page titles, opening hours).
- `tools-en/ui-js.json` — JS dictionary (150 entries, all app.js literals translated).
- `tools-en/country-ar-en.json` (197 countries), `tools-en/city-ar-en.json` (5,101 cities) — taken from `data/`.
- `en/` holds: index.html, c-ae/ca/de/eg/gb/sa.html, data-status.html, niches.html, requests.html, app.html, 404.html, home-rows-1..4.json, app.js, country.js.
- Verified: EN home renders lang=en dir=ltr, English title/h1/nav, 120 inline rows (same as Arabic), deferred rows 500+500+500+466 = 1,966 (same as Arabic).

## Left to do (in order)
1. `country.js`: ~70 Arabic literals left, mostly HTML fragments whose strings are not yet in `ui.json`
   ("كل التخصصات", "اختر دولتك", "ما قدرناش نحدد دولتك…", the empty-country message, "الفلتر شغّال في المصفح…").
   Add them to `ui.json`, rerun `build_js3.py`, expect 0 left.
2. Add the language switch to the **Arabic** pages (link to `/en/<page>`), the mirror of `lang-switch-en`.
3. hreflang pairs on both sides + `en/` entries in `sitemap.xml`.
4. Parity check: row counts equal on both sides, no Arabic left except facility names and addresses.
5. Visual pass at 390 and 1440 on /en/ and one EN country page.
6. Report to the parent; the publisher pushes. Do not push directly.

## Notes
- Facility names, addresses, phones and coordinates are data and stay untouched. Arabic facility names stay Arabic on the EN page on purpose.
- Serve locally to test: `python3 -m http.server 8099` in the repo root, then `http://127.0.0.1:8099/en/`.

## الرفع

**الرفع مسؤولية مالك الريبو (مفيش ناشر للريبو ده).** القاعدة القديمة «الناشر يرفع» كانت بتشاور على دور مش موجود، ووقفت شغل. اللي بيعدّل هو اللي بيرفع، بعد تحقق حيّ.
