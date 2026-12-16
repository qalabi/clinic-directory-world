/* Country default + switcher for index.html.
 * No server and no third-party call for detection: the visitor's timezone (Intl) maps to a country,
 * the browser language region is the fallback, and a plain "choose your country" list shows when neither is confident.
 * The visitor's location or any personal data is never sent anywhere. No GPS prompt.
 * Data: data/countries.json and data/<cc>.json (same files the rest of the site uses). */
(function () {
  'use strict';
  var box = document.getElementById('q'), bar = box && box.closest('.searchbox');
  var h1row = document.querySelector('.h1row');
  if (!bar || !h1row) return;

  var TZ = {"Africa/Abidjan":"ci","Africa/Accra":"gh","Africa/Addis_Ababa":"et","Africa/Algiers":"dz","Africa/Asmara":"er","Africa/Asmera":"er","Africa/Bamako":"ml","Africa/Bangui":"cf","Africa/Banjul":"gm","Africa/Bissau":"gw","Africa/Blantyre":"mw","Africa/Brazzaville":"cg","Africa/Bujumbura":"bi","Africa/Cairo":"eg","Africa/Casablanca":"ma","Africa/Ceuta":"es","Africa/Conakry":"gn","Africa/Dakar":"sn","Africa/Dar_es_Salaam":"tz","Africa/Djibouti":"dj","Africa/Douala":"cm","Africa/El_Aaiun":"eh","Africa/Freetown":"sl","Africa/Gaborone":"bw","Africa/Harare":"zw","Africa/Johannesburg":"za","Africa/Juba":"ss","Africa/Kampala":"ug","Africa/Khartoum":"sd","Africa/Kigali":"rw","Africa/Kinshasa":"cd","Africa/Lagos":"ng","Africa/Libreville":"ga","Africa/Lome":"tg","Africa/Luanda":"ao","Africa/Lubumbashi":"cd","Africa/Lusaka":"zm","Africa/Malabo":"gq","Africa/Maputo":"mz","Africa/Maseru":"ls","Africa/Mbabane":"sz","Africa/Mogadishu":"so","Africa/Monrovia":"lr","Africa/Nairobi":"ke","Africa/Ndjamena":"td","Africa/Niamey":"ne","Africa/Nouakchott":"mr","Africa/Ouagadougou":"bf","Africa/Porto-Novo":"bj","Africa/Sao_Tome":"st","Africa/Timbuktu":"ml","Africa/Tripoli":"ly","Africa/Tunis":"tn","Africa/Windhoek":"na","America/Adak":"us","America/Anchorage":"us","America/Anguilla":"ai","America/Antigua":"ag","America/Araguaina":"br","America/Argentina/Buenos_Aires":"ar","America/Argentina/Catamarca":"ar","America/Argentina/ComodRivadavia":"ar","America/Argentina/Cordoba":"ar","America/Argentina/Jujuy":"ar","America/Argentina/La_Rioja":"ar","America/Argentina/Mendoza":"ar","America/Argentina/Rio_Gallegos":"ar","America/Argentina/Salta":"ar","America/Argentina/San_Juan":"ar","America/Argentina/San_Luis":"ar","America/Argentina/Tucuman":"ar","America/Argentina/Ushuaia":"ar","America/Aruba":"aw","America/Asuncion":"py","America/Atikokan":"ca","America/Atka":"us","America/Bahia":"br","America/Bahia_Banderas":"mx","America/Barbados":"bb","America/Belem":"br","America/Belize":"bz","America/Blanc-Sablon":"ca","America/Boa_Vista":"br","America/Bogota":"co","America/Boise":"us","America/Buenos_Aires":"ar","America/Cambridge_Bay":"ca","America/Campo_Grande":"br","America/Cancun":"mx","America/Caracas":"ve","America/Catamarca":"ar","America/Cayenne":"gf","America/Cayman":"ky","America/Chicago":"us","America/Chihuahua":"mx","America/Ciudad_Juarez":"mx","America/Coral_Harbour":"ca","America/Cordoba":"ar","America/Costa_Rica":"cr","America/Coyhaique":"cl","America/Creston":"ca","America/Cuiaba":"br","America/Curacao":"cw","America/Danmarkshavn":"gl","America/Dawson":"ca","America/Dawson_Creek":"ca","America/Denver":"us","America/Detroit":"us","America/Dominica":"dm","America/Edmonton":"ca","America/Eirunepe":"br","America/El_Salvador":"sv","America/Ensenada":"mx","America/Fort_Nelson":"ca","America/Fort_Wayne":"us","America/Fortaleza":"br","America/Glace_Bay":"ca","America/Godthab":"gl","America/Goose_Bay":"ca","America/Grand_Turk":"tc","America/Grenada":"gd","America/Guadeloupe":"gp","America/Guatemala":"gt","America/Guayaquil":"ec","America/Guyana":"gy","America/Halifax":"ca","America/Havana":"cu","America/Hermosillo":"mx","America/Indiana/Indianapolis":"us","America/Indiana/Knox":"us","America/Indiana/Marengo":"us","America/Indiana/Petersburg":"us","America/Indiana/Tell_City":"us","America/Indiana/Vevay":"us","America/Indiana/Vincennes":"us","America/Indiana/Winamac":"us","America/Indianapolis":"us","America/Inuvik":"ca","America/Iqaluit":"ca","America/Jamaica":"jm","America/Jujuy":"ar","America/Juneau":"us","America/Kentucky/Louisville":"us","America/Kentucky/Monticello":"us","America/Knox_IN":"us","America/Kralendijk":"bq","America/La_Paz":"bo","America/Lima":"pe","America/Los_Angeles":"us","America/Louisville":"us","America/Lower_Princes":"sx","America/Maceio":"br","America/Managua":"ni","America/Manaus":"br","America/Marigot":"mf","America/Martinique":"mq","America/Matamoros":"mx","America/Mazatlan":"mx","America/Mendoza":"ar","America/Menominee":"us","America/Merida":"mx","America/Metlakatla":"us","America/Mexico_City":"mx","America/Miquelon":"pm","America/Moncton":"ca","America/Monterrey":"mx","America/Montevideo":"uy","America/Montreal":"ca","America/Montserrat":"ms","America/Nassau":"bs","America/New_York":"us","America/Nipigon":"ca","America/Nome":"us","America/Noronha":"br","America/North_Dakota/Beulah":"us","America/North_Dakota/Center":"us","America/North_Dakota/New_Salem":"us","America/Nuuk":"gl","America/Ojinaga":"mx","America/Panama":"pa","America/Pangnirtung":"ca","America/Paramaribo":"sr","America/Phoenix":"us","America/Port-au-Prince":"ht","America/Port_of_Spain":"tt","America/Porto_Acre":"br","America/Porto_Velho":"br","America/Puerto_Rico":"pr","America/Punta_Arenas":"cl","America/Rainy_River":"ca","America/Rankin_Inlet":"ca","America/Recife":"br","America/Regina":"ca","America/Resolute":"ca","America/Rio_Branco":"br","America/Rosario":"ar","America/Santa_Isabel":"mx","America/Santarem":"br","America/Santiago":"cl","America/Santo_Domingo":"do","America/Sao_Paulo":"br","America/Scoresbysund":"gl","America/Shiprock":"us","America/Sitka":"us","America/St_Barthelemy":"bl","America/St_Johns":"ca","America/St_Kitts":"kn","America/St_Lucia":"lc","America/St_Thomas":"vi","America/St_Vincent":"vc","America/Swift_Current":"ca","America/Tegucigalpa":"hn","America/Thule":"gl","America/Thunder_Bay":"ca","America/Tijuana":"mx","America/Toronto":"ca","America/Tortola":"vg","America/Vancouver":"ca","America/Virgin":"vi","America/Whitehorse":"ca","America/Winnipeg":"ca","America/Yakutat":"us","America/Yellowknife":"ca","Antarctica/Casey":"aq","Antarctica/Davis":"aq","Antarctica/DumontDUrville":"aq","Antarctica/Macquarie":"au","Antarctica/Mawson":"aq","Antarctica/McMurdo":"aq","Antarctica/Palmer":"aq","Antarctica/Rothera":"aq","Antarctica/South_Pole":"aq","Antarctica/Syowa":"aq","Antarctica/Troll":"aq","Antarctica/Vostok":"aq","Arctic/Longyearbyen":"sj","Asia/Aden":"ye","Asia/Almaty":"kz","Asia/Amman":"jo","Asia/Anadyr":"ru","Asia/Aqtau":"kz","Asia/Aqtobe":"kz","Asia/Ashgabat":"tm","Asia/Ashkhabad":"tm","Asia/Atyrau":"kz","Asia/Baghdad":"iq","Asia/Bahrain":"bh","Asia/Baku":"az","Asia/Bangkok":"th","Asia/Barnaul":"ru","Asia/Beirut":"lb","Asia/Bishkek":"kg","Asia/Brunei":"bn","Asia/Calcutta":"in","Asia/Chita":"ru","Asia/Choibalsan":"mn","Asia/Chongqing":"cn","Asia/Chungking":"cn","Asia/Colombo":"lk","Asia/Dacca":"bd","Asia/Damascus":"sy","Asia/Dhaka":"bd","Asia/Dili":"tl","Asia/Dubai":"ae","Asia/Dushanbe":"tj","Asia/Famagusta":"cy","Asia/Gaza":"ps","Asia/Harbin":"cn","Asia/Hebron":"ps","Asia/Ho_Chi_Minh":"vn","Asia/Hong_Kong":"hk","Asia/Hovd":"mn","Asia/Irkutsk":"ru","Asia/Istanbul":"tr","Asia/Jakarta":"id","Asia/Jayapura":"id","Asia/Jerusalem":"il","Asia/Kabul":"af","Asia/Kamchatka":"ru","Asia/Karachi":"pk","Asia/Kashgar":"cn","Asia/Kathmandu":"np","Asia/Katmandu":"np","Asia/Khandyga":"ru","Asia/Kolkata":"in","Asia/Krasnoyarsk":"ru","Asia/Kuala_Lumpur":"my","Asia/Kuching":"my","Asia/Kuwait":"kw","Asia/Macao":"mo","Asia/Macau":"mo","Asia/Magadan":"ru","Asia/Makassar":"id","Asia/Manila":"ph","Asia/Muscat":"om","Asia/Nicosia":"cy","Asia/Novokuznetsk":"ru","Asia/Novosibirsk":"ru","Asia/Omsk":"ru","Asia/Oral":"kz","Asia/Phnom_Penh":"kh","Asia/Pontianak":"id","Asia/Pyongyang":"kp","Asia/Qatar":"qa","Asia/Qostanay":"kz","Asia/Qyzylorda":"kz","Asia/Rangoon":"mm","Asia/Riyadh":"sa","Asia/Saigon":"vn","Asia/Sakhalin":"ru","Asia/Samarkand":"uz","Asia/Seoul":"kr","Asia/Shanghai":"cn","Asia/Singapore":"sg","Asia/Srednekolymsk":"ru","Asia/Taipei":"tw","Asia/Tashkent":"uz","Asia/Tbilisi":"ge","Asia/Tehran":"ir","Asia/Tel_Aviv":"il","Asia/Thimbu":"bt","Asia/Thimphu":"bt","Asia/Tokyo":"jp","Asia/Tomsk":"ru","Asia/Ujung_Pandang":"id","Asia/Ulaanbaatar":"mn","Asia/Ulan_Bator":"mn","Asia/Urumqi":"cn","Asia/Ust-Nera":"ru","Asia/Vientiane":"la","Asia/Vladivostok":"ru","Asia/Yakutsk":"ru","Asia/Yangon":"mm","Asia/Yekaterinburg":"ru","Asia/Yerevan":"am","Atlantic/Azores":"pt","Atlantic/Bermuda":"bm","Atlantic/Canary":"es","Atlantic/Cape_Verde":"cv","Atlantic/Faeroe":"fo","Atlantic/Faroe":"fo","Atlantic/Jan_Mayen":"no","Atlantic/Madeira":"pt","Atlantic/Reykjavik":"is","Atlantic/South_Georgia":"gs","Atlantic/St_Helena":"sh","Atlantic/Stanley":"fk","Australia/ACT":"au","Australia/Adelaide":"au","Australia/Brisbane":"au","Australia/Broken_Hill":"au","Australia/Canberra":"au","Australia/Currie":"au","Australia/Darwin":"au","Australia/Eucla":"au","Australia/Hobart":"au","Australia/LHI":"au","Australia/Lindeman":"au","Australia/Lord_Howe":"au","Australia/Melbourne":"au","Australia/NSW":"au","Australia/North":"au","Australia/Perth":"au","Australia/Queensland":"au","Australia/South":"au","Australia/Sydney":"au","Australia/Tasmania":"au","Australia/Victoria":"au","Australia/West":"au","Australia/Yancowinna":"au","Brazil/Acre":"br","Brazil/DeNoronha":"br","Brazil/East":"br","Brazil/West":"br","Canada/Atlantic":"ca","Canada/Central":"ca","Canada/Eastern":"ca","Canada/Mountain":"ca","Canada/Newfoundland":"ca","Canada/Pacific":"ca","Canada/Saskatchewan":"ca","Canada/Yukon":"ca","Chile/Continental":"cl","Chile/EasterIsland":"cl","Cuba":"cu","Egypt":"eg","Eire":"ie","Europe/Amsterdam":"nl","Europe/Andorra":"ad","Europe/Astrakhan":"ru","Europe/Athens":"gr","Europe/Belfast":"gb","Europe/Belgrade":"rs","Europe/Berlin":"de","Europe/Bratislava":"sk","Europe/Brussels":"be","Europe/Bucharest":"ro","Europe/Budapest":"hu","Europe/Busingen":"de","Europe/Chisinau":"md","Europe/Copenhagen":"dk","Europe/Dublin":"ie","Europe/Gibraltar":"gi","Europe/Guernsey":"gg","Europe/Helsinki":"fi","Europe/Isle_of_Man":"im","Europe/Istanbul":"tr","Europe/Jersey":"je","Europe/Kaliningrad":"ru","Europe/Kiev":"ua","Europe/Kirov":"ru","Europe/Kyiv":"ua","Europe/Lisbon":"pt","Europe/Ljubljana":"si","Europe/London":"gb","Europe/Luxembourg":"lu","Europe/Madrid":"es","Europe/Malta":"mt","Europe/Mariehamn":"ax","Europe/Minsk":"by","Europe/Monaco":"mc","Europe/Moscow":"ru","Europe/Nicosia":"cy","Europe/Oslo":"no","Europe/Paris":"fr","Europe/Podgorica":"me","Europe/Prague":"cz","Europe/Riga":"lv","Europe/Rome":"it","Europe/Samara":"ru","Europe/San_Marino":"sm","Europe/Sarajevo":"ba","Europe/Saratov":"ru","Europe/Simferopol":"ua","Europe/Skopje":"mk","Europe/Sofia":"bg","Europe/Stockholm":"se","Europe/Tallinn":"ee","Europe/Tirane":"al","Europe/Tiraspol":"md","Europe/Ulyanovsk":"ru","Europe/Uzhgorod":"ua","Europe/Vaduz":"li","Europe/Vatican":"va","Europe/Vienna":"at","Europe/Vilnius":"lt","Europe/Volgograd":"ru","Europe/Warsaw":"pl","Europe/Zagreb":"hr","Europe/Zaporozhye":"ua","Europe/Zurich":"ch","GB":"gb","GB-Eire":"gb","Hongkong":"hk","Iceland":"is","Indian/Antananarivo":"mg","Indian/Chagos":"io","Indian/Christmas":"cx","Indian/Cocos":"cc","Indian/Comoro":"km","Indian/Kerguelen":"tf","Indian/Mahe":"sc","Indian/Maldives":"mv","Indian/Mauritius":"mu","Indian/Mayotte":"yt","Indian/Reunion":"re","Iran":"ir","Israel":"il","Jamaica":"jm","Japan":"jp","Kwajalein":"mh","Libya":"ly","Mexico/BajaNorte":"mx","Mexico/BajaSur":"mx","Mexico/General":"mx","NZ":"nz","NZ-CHAT":"nz","Navajo":"us","PRC":"cn","Pacific/Apia":"ws","Pacific/Auckland":"nz","Pacific/Bougainville":"pg","Pacific/Chatham":"nz","Pacific/Chuuk":"fm","Pacific/Easter":"cl","Pacific/Efate":"vu","Pacific/Enderbury":"ki","Pacific/Fakaofo":"tk","Pacific/Fiji":"fj","Pacific/Funafuti":"tv","Pacific/Galapagos":"ec","Pacific/Gambier":"pf","Pacific/Guadalcanal":"sb","Pacific/Guam":"gu","Pacific/Honolulu":"us","Pacific/Johnston":"us","Pacific/Kanton":"ki","Pacific/Kiritimati":"ki","Pacific/Kosrae":"fm","Pacific/Kwajalein":"mh","Pacific/Majuro":"mh","Pacific/Marquesas":"pf","Pacific/Midway":"um","Pacific/Nauru":"nr","Pacific/Niue":"nu","Pacific/Norfolk":"nf","Pacific/Noumea":"nc","Pacific/Pago_Pago":"as","Pacific/Palau":"pw","Pacific/Pitcairn":"pn","Pacific/Pohnpei":"fm","Pacific/Ponape":"fm","Pacific/Port_Moresby":"pg","Pacific/Rarotonga":"ck","Pacific/Saipan":"mp","Pacific/Samoa":"as","Pacific/Tahiti":"pf","Pacific/Tarawa":"ki","Pacific/Tongatapu":"to","Pacific/Truk":"fm","Pacific/Wake":"um","Pacific/Wallis":"wf","Pacific/Yap":"fm","Poland":"pl","Portugal":"pt","ROC":"tw","ROK":"kr","Singapore":"sg","Turkey":"tr","US/Alaska":"us","US/Aleutian":"us","US/Arizona":"us","US/Central":"us","US/East-Indiana":"us","US/Eastern":"us","US/Hawaii":"us","US/Indiana-Starke":"us","US/Michigan":"us","US/Mountain":"us","US/Pacific":"us","US/Samoa":"as","W-SU":"ru"};
  var SPEC = [
    ['pedo', 'Paediatrics', /child|pediatr|paediatr|kinder|pédiatr|أطفال|طفل/i],
    ['psych', 'Mental health', /psychiat|mental|psych|نفس|عقلي/i],
    ['onco', 'Oncology', /cancer|oncolog|tumou?r|أورام|سرطان/i],
    ['eye', 'Ophthalmology', /\beye\b|ophthalm|ocular|عيون|رمد|بصر/i],
    ['cardio', 'Cardiology', /cardi|heart|قلب/i],
    ['maternity', 'Obstetrics and gynaecology', /matern|obstet|gyn|women|woman|birth|نساء|ولادة|توليد/i],
    ['dental', 'Dentistry', /dental|dentist|أسنان|اسنان/i],
    ['ortho', 'Orthopaedics', /ortho|bone|عظام/i],
    ['chest', 'Chest', /chest|thorac|pulmon|lung|tubercul|صدر|رئة/i],
    ['neuro', 'Neurology', /neuro|brain|أعصاب|مخ/i],
    ['uro', 'Urology and nephrology', /urolog|kidney|renal|nephro|كلى|مسالك/i],
    ['derma', 'Dermatology', /derma|skin|جلد/i],
    ['gi', 'Gastroenterology', /gastro|digest|liver|hepat|هضم|كبد/i]
  ];
  var KIND = { hospital: 'Hospital', clinic: 'Clinic', lab: 'Laboratory' };
  var LSKEY = 'clinic-world-country';
  var ARAB = ["dz", "bh", "km", "dj", "eg", "iq", "jo", "kw", "lb", "ly", "mr", "ma", "om", "ps", "qa", "sa", "so", "sd", "sy", "tn", "ae", "ye"]; /* the 22 Arab League countries, listed first in the switcher */

  var countries = null, byCode = {}, cache = {}, cur = null, st = { kind: 'all', city: '', spec: '' }, map = null, layer = null, LFl = null;

  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function ar(o) { return o && typeof o === 'object' ? (o.en || o.ar || '') : (o || ''); }
  function kindOf(c) {
    var t = String((c.type && c.type.en) || '').toLowerCase();
    return /lab/.test(t) ? 'lab' : /clinic/.test(t) ? 'clinic' : 'hospital';
  }
  function specOf(c) {
    var s = ((c.name && c.name.en) || '') + ' ' + ((c.name && c.name.ar) || '');
    for (var i = 0; i < SPEC.length; i++) if (SPEC[i][2].test(s)) return SPEC[i][0];
    return 'general';
  }
  function get(url) {
    if (!cache[url]) cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); });
    return cache[url];
  }

  function detect() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var cc = TZ[tz];
    if (cc && byCode[cc]) return { cc: cc, by: 'tz' };
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < ls.length; i++) {
      var m = /[-_]([A-Za-z]{2})$/.exec(String(ls[i]).replace(/-u-.*$/, ''));
      if (m && byCode[m[1].toLowerCase()]) return { cc: m[1].toLowerCase(), by: 'lang' };
    }
    return null;
  }
  function saved() { try { return localStorage.getItem(LSKEY); } catch (e) { return null; } }
  function save(cc) { try { localStorage.setItem(LSKEY, cc); } catch (e) {} }
  function fromUrl() { var m = /[?&]c=([a-zA-Z]{2})(&|$)/.exec(location.search); return m ? m[1].toLowerCase() : null; }

  /* ---------- UI shell ---------- */
  var wrap = document.createElement('label');
  wrap.className = 'cxsel';
  wrap.innerHTML = '<span>Country</span><select id="cx-sel" aria-label="Country"></select>';
  bar.parentNode.insertBefore(wrap, bar.nextSibling);
  var sel = wrap.querySelector('select');

  var cx = document.createElement('section');
  cx.id = 'cx';
  cx.setAttribute('aria-live', 'polite');
  h1row.parentNode.insertBefore(cx, h1row.nextSibling);

  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../country.css'; document.head.appendChild(css);

  function outside(sel) {
    var l = document.querySelectorAll(sel);
    for (var i = 0; i < l.length; i++) if (!cx.contains(l[i])) return l[i];
    return null;
  }
  function hideStatic(on) {
    var tb = outside('table.dt'), tp = tb && tb.closest('.panel');
    [outside('.kpis'), outside('.s-note.cov'), outside('.fbar'), tp, outside('.cards3')].forEach(function (e) { if (e) e.hidden = on; });
  }

  function fillSelect(chosen) {
    var live = [], none = [];
    var arabs = [];
    countries.forEach(function (c) { if (ARAB.indexOf(c.code.toLowerCase()) > -1) arabs.push(c); else (c.real > 0 ? live : none).push(c); });
    var s = function (a, b) { return ar(a.name).localeCompare(ar(b.name), 'ar'); };
    live.sort(s); none.sort(s); arabs.sort(s);
    var o = function (c) { return '<option value="' + c.code.toLowerCase() + '"' + (c.code.toLowerCase() === chosen ? ' selected' : '') + '>' + esc(ar(c.name)) + (c.real ? ' (' + fmt(c.real) + ')' : '') + '</option>'; };
    sel.innerHTML = '<option value="all"' + (chosen === 'all' ? ' selected' : '') + '>All countries</option>' +
      '<optgroup label="Arab countries">' + arabs.map(o).join('') + '</optgroup>' +
      '<optgroup label="Rest of the world, with data">' + live.map(o).join('') + '</optgroup>' +
      '<optgroup label="Rest of the world, no data yet">' + none.map(o).join('') + '</optgroup>';
  }


  /* Neutral default: the worldwide view, with no country chosen for the visitor. */
  function neutral() {
    cur = null; st = { kind: 'all', city: '', spec: '' };
    fillSelect('all'); sel.value = 'all';
    cx.innerHTML = '';
    hideStatic(false);
  }

  function prompt() {
    hideStatic(true);
    fillSelect('all');
    var live = countries.filter(function (c) { return c.real > 0; }).sort(function (a, b) { var x = ARAB.indexOf(a.code.toLowerCase()) > -1 ? 0 : 1, y = ARAB.indexOf(b.code.toLowerCase()) > -1 ? 0 : 1; return x - y || b.real - a.real; });
    cx.innerHTML = '<div class="s-note cx-ask"><b>Choose your country</b>We could not tell your country from the browser settings, so pick it from the list next to the search or here. We will show you its facilities straight away.</div>' +
      '<div class="panel"><div class="panel-h">Countries <span class="m">' + fmt(live.length) + ' countries</span></div><div style="padding:12px"><div class="s-cgrid">' +
      live.map(function (c) { return '<a class="s-cc" href="?c=' + c.code.toLowerCase() + '" data-cc="' + c.code.toLowerCase() + '"><span>' + esc(ar(c.name)) + '</span><b>' + fmt(c.real) + ' facilities</b></a>'; }).join('') +
      '</div></div></div>';
  }

  function note(txt) { return '<div class="s-note"><b>' + txt[0] + '</b>' + txt[1] + '</div>'; }

  function show(cc, by) {
    var c = byCode[cc];
    if (!c) return;
    sel.value = cc; fillSelect(cc);
    cx.innerHTML = '<div class="cx-load" role="status" aria-busy="true" aria-label="' + esc(ar(c.name)) + '">'
      + '<div style="height:22px;width:34%;background:currentColor;opacity:.13;border-radius:6px;margin:0 0 12px"></div>'
      + '<div style="height:70px;background:currentColor;opacity:.09;border-radius:12px;margin:0 0 12px"></div>'
      + '<div style="height:240px;background:currentColor;opacity:.06;border-radius:12px"></div>'
      + '</div>';
    hideStatic(true);
    var done = function (d) { cur = { cc: cc, d: d, by: by, c: c }; st = { kind: 'all', city: '', spec: '' }; render(); };
    get('../data/' + cc + '.json').then(function (d) { return { d: d }; }, function () { return null; }).then(function (res) {
      if (res) { done(res.d); return; }
      /* data file could not be loaded: fall back to the country's own page */
      var known = { ae: 1, ca: 1, de: 1, eg: 1, gb: 1, sa: 1 };
      location.href = known[cc] ? 'c-' + cc + '.html' : 'app.html#/c/' + cc;
    });
  }

  function how(by) {
    return by === 'tz' ? 'We worked it out from your browser\'s time zone, without sending anything anywhere.'
      : by === 'lang' ? 'We worked it out from your browser\'s language, without sending anything anywhere.'
      : 'you picked it.';
  }

  function render() {
    var d = cur.d, name = ar(cur.c.name), rows = d.real || [];
    var counts = { hospital: 0, clinic: 0, lab: 0 }, ph = 0, off = 0, hrs = 0, cities = {}, specs = {};
    var allOff = !(d.sources && d.sources.length);
    rows.forEach(function (r) {
      if (allOff) r.official = true;
      r._k = kindOf(r); r._s = specOf(r); r._c = ar(r.city);
      counts[r._k]++; if (r.phone) ph++; if (r.official) off++; if (r.hours) hrs++;
      cities[r._c] = (cities[r._c] || 0) + 1; specs[r._s] = (specs[r._s] || 0) + 1;
      r._t = (ar(r.name) + ' ' + (r.name && r.name.en || '') + ' ' + r._c + ' ' + (r.address || '')).toLowerCase();
    });
    var n = rows.length, tot = d.total || n;

    /* sidebar numbers follow the country too */
    var mini = { 'facilities': fmt(n), 'verified': fmt(off), 'with published hours': fmt(hrs), 'laboratories': fmt(counts.lab) };
    [].forEach.call(document.querySelectorAll('.side .mini div'), function (div) {
      var l = div.querySelector('span'), b = div.querySelector('b'); if (!l || !b) return;
      var k = l.textContent.trim();
      if (k === 'countries' || k === 'Country') { l.textContent = 'Country'; b.textContent = name; } else if (mini[k] != null) b.textContent = mini[k];
    });
    var nav = document.querySelector('.side nav a[aria-current] span'); if (nav) nav.textContent = fmt(n);

    var html = '<div class="cx-head"><h2>' + esc(name) + '</h2><p>' + how(cur.by) + ' Change it from the list next to the search.</p></div>';
    if (!n) {
      html += note(['No open data for ' + esc(name) + ' yet', 'There are no hospitals, clinics or laboratories for this country in our open sources, and we will not add facilities of our own. The map shows the country only.']);
      html += '<div class="panel"><div class="panel-h">Map <span class="m">' + esc(name) + '</span></div><div id="cx-map" dir="ltr"></div></div>';
      html += '<p class="fhint"><a href="requests.html">Add a facility from here</a></p>';
      cx.innerHTML = html; paintMap([]); return;
    }
    html += '<div class="kpis">' +
      '<div class="kpi"><b>' + fmt(n) + '</b><span>facilities in ' + esc(name) + (tot > n ? ' (of ' + fmt(tot) + ' at the source)' : '') + '</span></div>' +
      '<div class="kpi"><b>' + fmt(counts.hospital) + '</b><span>Hospital</span></div>' +
      '<div class="kpi"><b>' + fmt(counts.clinic) + '</b><span>Clinic</span></div>' +
      '<div class="kpi"><b>' + fmt(counts.lab) + '</b><span>Laboratory</span></div>' +
      '<div class="kpi"><b>' + fmt(ph) + '</b><span>with a phone number</span></div>' +
      '<div class="kpi"><b>' + fmt(off) + '</b><span>its source is the facility page</span></div>' +
      '<div class="kpi"><b>' + fmt(hrs) + '</b><span>with published opening hours</span></div></div>';
    var empt = [];
    if (!counts.lab) empt.push('Laboratories: there are no laboratories in the data for ' + esc(name) + ' at the moment');
    if (!counts.clinic) empt.push('Clinics: there are no clinics in the data for ' + esc(name) + ' at the moment');
    if (empt.length) html += note(['categories with no data', empt.join(', ') + '. The category stays in the filter and we will not add facilities before checking their page.']);

    var cityOpts = Object.keys(cities).sort(function (a, b) { return cities[b] - cities[a] || a.localeCompare(b, 'ar'); });
    var specOpts = SPEC.map(function (s) { return [s[0], s[1]]; }); specOpts.unshift(['general', 'General']);
    html += '<div class="fbar"><div class="chips" id="cx-chips">' +
      [['all', 'All', n], ['hospital', 'Hospital', counts.hospital], ['clinic', 'Clinic', counts.clinic], ['lab', 'Laboratory', counts.lab]].map(function (k, i) {
        return '<button class="chip' + (i ? '' : ' on') + '" type="button" data-k="' + k[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + k[1] + ' <b>' + fmt(k[2]) + '</b></button>';
      }).join('') + '</div><div class="fsel"><label>City<select id="cx-city"><option value="">All cities</option>' +
      cityOpts.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x || '—') + ' (' + cities[x] + ')</option>'; }).join('') + '</select></label>' +
      '<label>Specialty<select id="cx-spec"><option value="">All specialties</option>' +
      specOpts.filter(function (s) { return specs[s[0]]; }).map(function (s) { return '<option value="' + s[0] + '">' + s[1] + ' (' + specs[s[0]] + ')</option>'; }).join('') +
      '</select></label><span class="fcount"><b id="cx-n">' + fmt(n) + '</b> row</span></div>' +
      '<p class="fhint">Filtering runs in the browser. The category comes from the facility type at the source, and the specialty is inferred from its name, not an official classification.</p></div>';

    html += '<div class="panel"><div class="panel-h">Map <span class="m" id="cx-mapn"></span></div><div id="cx-map" dir="ltr"></div></div>';

    html += '<div class="panel"><div class="panel-h">Facilities in ' + esc(name) + '<span class="m">' + fmt(n) + ' rows</span></div><div class="tblwrap"><table class="dt" id="cx-tbl"><colgroup><col style="width:30%"><col style="width:7%"><col style="width:10%"><col style="width:15%"><col style="width:15%"><col style="width:11%"><col style="width:12%"></colgroup><thead><tr><th>Facility</th><th>Type</th><th>City</th><th>Phone</th><th>Opening hours</th><th>Source</th><th>Actions</th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        var g = r.geo, tel = String(r.phone || '').replace(/[^0-9+]/g, '');
        return '<tr data-i="' + i + '"><td class="nm"><a href="app.html#/c/' + cur.cc + '/' + esc(r.slug) + '">' + esc(ar(r.name)) + '</a><div class="dim">' + esc((r.address ? r.address + ' · ' : '') + name) + '</div></td>' +
          '<td class="dim">' + esc(ar(r.type) || KIND[r._k]) + '</td><td class="dim">' + esc(r._c) + '</td>' +
          '<td class="num">' + (tel ? '<a href="tel:' + esc(tel) + '"><bdi dir="ltr">' + esc(r.phone) + '</bdi></a>' : '<span class="st none">Not published</span>') + '</td>' +
          '<td>' + (r.hours ? esc(r.hours) : '<span class="st none">Not published</span>') + '</td>' +
          '<td class="src">' + (r.source ? '<a href="' + esc(r.source) + '" rel="noopener" target="_blank">' + (r.official ? '✓' : 'Open') + '<span class="dim">' + esc(r.verified || '') + '</span></a>' : '') + '</td>' +
          '<td class="acts">' + (g ? '<a href="https://www.openstreetmap.org/?mlat=' + g.lat + '&amp;mlon=' + g.lon + '#map=17/' + g.lat + '/' + g.lon + '" rel="noopener" target="_blank">Map</a>' : '') +
          '<a href="requests.html?type=claim&amp;f=' + cur.cc + '/' + esc(r.slug) + '&amp;n=' + encodeURIComponent(r.name && r.name.en || ar(r.name)) + '">Request</a></td></tr>';
      }).join('') + '</tbody></table></div></div>';

    var owner = ''; [].forEach.call(document.querySelectorAll('.cards3 .sidecard'), function (e) { if (!cx.contains(e) && /المسؤول/.test(e.textContent)) owner = e.outerHTML; });
    var srcs = (d.sources || []).map(function (s) {
      return s.kind === 'official' ? '<li>' + fmt(s.count) + ' from the facilities\' own official pages.</li>'
        : '<li>' + fmt(s.count) + ' of <a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.name) + '</a> (' + esc(s.license) + '), fetched on <bdi>' + esc(s.date) + '</bdi>.</li>';
    }).join('');
    html += '<div class="cards3"><div class="sidecard"><h3>Where the data for ' + esc(name) + '</h3><ul>' + srcs +
      (tot > n ? '<li>Showing ' + fmt(n) + ' of ' + fmt(tot) + ' at the source.</li>' : '') + '<li>Every row has the source link and the date it was last reviewed.</li></ul><p style="margin:10px 0 0"><a href="data-status.html">The full method and the numbers</a></p></div>' +
      '<div class="sidecard"><h3>Before you rely on any row</h3><ul><li>Call the facility and confirm the address and times.</li><li>In many rows the pins are at city level.</li><li>There is no confirmed booking and no published rating, and the directory is no substitute for medical advice.</li></ul></div>' + owner + '</div>';

    cx.innerHTML = html;
    apply();
  }

  /* ---------- filters, map ---------- */
  function apply() {
    if (!cur || !cur.d.real) return;
    var q = (box.value || '').trim().toLowerCase(), rows = cur.d.real, vis = [], tb = document.getElementById('cx-tbl');
    if (!tb) return;
    [].forEach.call(tb.tBodies[0].rows, function (tr) {
      var r = rows[+tr.getAttribute('data-i')];
      var ok = (st.kind === 'all' || r._k === st.kind) && (!st.city || r._c === st.city) && (!st.spec || r._s === st.spec) && (!q || r._t.indexOf(q) >= 0);
      tr.hidden = !ok; if (ok) vis.push(r);
    });
    var nn = document.getElementById('cx-n'); if (nn) nn.textContent = fmt(vis.length);
    var lab = document.getElementById('cx-empty');
    if (lab) lab.remove();
    if (!vis.length) {
      var p = document.createElement('p'); p.id = 'cx-empty'; p.className = 'fhint';
      p.textContent = st.kind === 'lab' && !(box.value || '').trim() && !st.city && !st.spec ? 'There are no laboratories in the data for ' + ar(cur.c.name) + ' at the moment.' : st.kind === 'clinic' && !(box.value || '').trim() && !st.city && !st.spec ? 'There are no clinics in the data for ' + ar(cur.c.name) + ' at the moment.' : 'No results with these filters.';
      tb.closest('.tblwrap').appendChild(p);
    }
    paintMap(vis);
  }

  function loadLeaflet(cb) {
    if (window.L) { cb(); return; }
    if (!document.getElementById('cx-lcss')) { var l = document.createElement('link'); l.id = 'cx-lcss'; l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; document.head.appendChild(l); }
    var s = document.getElementById('cx-ljs');
    if (!s) { s = document.createElement('script'); s.id = 'cx-ljs'; s.src = 'vendor/leaflet.js'; document.head.appendChild(s); }
    s.addEventListener('load', cb);
  }
  function paintMap(vis) {
    var el = document.getElementById('cx-map'); if (!el) return;
    var cc = cur.cc, c = cur.c;
    loadLeaflet(function () {
      var el2 = document.getElementById('cx-map'); if (!el2 || cur.cc !== cc) return;
      LFl = window.L;
      if (map && map._container !== el2) { map.remove(); map = null; }
      if (!map) {
        map = LFl.map(el2, { scrollWheelZoom: false }).setView([c.lat || 20, c.lon || 0], 5);
        LFl.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
        layer = LFl.layerGroup().addTo(map);
      }
      layer.clearLayers();
      var pts = [], col = (getComputedStyle(document.documentElement).getPropertyValue('--blue') || '').trim() || '#0b6b4d';
      vis.forEach(function (r) {
        if (!r.geo) return;
        var ll = [r.geo.lat, r.geo.lon]; pts.push(ll);
        LFl.circleMarker(ll, { radius: 6, color: col, weight: 2, fillColor: col, fillOpacity: .55 })
          .bindPopup('<a href="app.html#/c/' + cc + '/' + esc(r.slug) + '">' + esc(ar(r.name)) + '</a><br>' + esc(r._c || '')).addTo(layer);
      });
      var nn = document.getElementById('cx-mapn'); if (nn) nn.textContent = fmt(pts.length) + ' site';
      map.invalidateSize();
      if (pts.length > 1) map.fitBounds(LFl.latLngBounds(pts).pad(.15), { maxZoom: 11 });
      else if (pts.length === 1) map.setView(pts[0], 10);
      else map.setView([c.lat || 20, c.lon || 0], 5);
    });
  }

  /* ---------- events ---------- */
  function choose(cc, by) {
    save(cc);
    try { history.replaceState(null, '', '?c=' + cc); } catch (e) {}
    show(cc, by || 'user');
  }
  sel.addEventListener('change', function () {
    if (sel.value === 'all') { try { localStorage.removeItem(LSKEY); } catch (e) {} try { history.replaceState(null, '', location.pathname); } catch (e) {} neutral(); return; }
    if (sel.value) choose(sel.value, 'user');
  });
  cx.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cc]'); if (a) { e.preventDefault(); choose(a.getAttribute('data-cc'), 'user'); return; }
    var k = e.target.closest('#cx-chips [data-k]');
    if (k) {
      st.kind = k.getAttribute('data-k');
      [].forEach.call(k.parentNode.querySelectorAll('[data-k]'), function (x) { x.classList.toggle('on', x === k); x.setAttribute('aria-pressed', x === k); });
      apply();
    }
  });
  cx.addEventListener('change', function (e) {
    if (e.target.id === 'cx-city') { st.city = e.target.value; apply(); }
    if (e.target.id === 'cx-spec') { st.spec = e.target.value; apply(); }
  });
  box.addEventListener('input', apply);

  /* ---------- start ---------- */
  get('../data/countries.json').then(function (idx) {
    countries = idx; idx.forEach(function (c) { byCode[c.code.toLowerCase()] = c; });
    var u = fromUrl(), s = saved();
    if (u && byCode[u]) show(u, 'user');
    else if (s && byCode[s]) show(s, 'user');
    else neutral();
  }).catch(function () { /* leave the static page as it is */ });
})();
