/* QFORM — نقطة استقبال طلبات المواقع.
   كل طلب بيتحفظ في شيت عند صاحب المواقع، وبيوصله بريد من حسابه هو نفسه.
   مفيش وسيط بريد تالت طرف، فمفيش سبام. */
var QFORM = (function () {
  var URL = 'https://script.google.com/macros/s/AKfycbw3fU9VHVd9YzD7nPCxQSh5SZqvLqXXOEkNzSjlmUiDmdhr5C62ba9LsJzamLESYcUy/exec';
  var T = 'qf-2026-9c41d7b2';
  function send(site, form, fields) {
    var f = {}, k;
    fields = fields || {};
    for (k in fields) {
      if (!Object.prototype.hasOwnProperty.call(fields, k)) continue;
      if (k === 'access_key' || k === 'from_name' || k === 'subject') continue;
      f[k] = fields[k];
    }
    var name = form || fields.subject || 'طلب جديد';
    return fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ t: T, site: site, form: name, fields: f })
    }).then(function (r) {
      if (!r.ok) return bad(r.status);
      return r.json().then(function (j) {
        var ok = !!(j && j.ok);
        return { ok: ok, status: r.status, json: function () { return Promise.resolve({ success: ok }); } };
      }, function () {
        return { ok: true, status: r.status, json: function () { return Promise.resolve({ success: true }); } };
      });
    }).catch(function () { return bad(0); });
  }
  function bad(status) {
    return { ok: false, status: status, json: function () { return Promise.resolve({ success: false }); } };
  }
  return { send: send };
})();

/* Clinic directory, world. Static site, no build step.
 * World version. Data: data/countries.json (index), data/all.json (compact search/map index), data/<cc>.json per country (Wikidata CC0 + official pages).
 * Routes: #/  |  #/c/<cc>  |  #/c/<cc>/<slug>  |  #/join
 * d.real  = facilities taken from the facility's own official contact page (source URL stored).
 * Never add an entry without a source URL read from an official page.
 * Join form posts to Web3Forms; the access key is public by design and the
 * destination email lives in the Web3Forms account, not in this file. */

var FORM_KEY = '8169150d-bd31-4844-a226-1fa0f63580bf';

var T = {
  ar: {
    title: 'دليل العيادات', pick: 'اختر دولتك',
    lede: 'دليل عالمي للمستشفيات في كل دولة فيها بيانات مفتوحة. البيانات من ويكي بيانات (CC0) ومن صفحات المنشآت الرسمية، ويظهر المصدر والتاريخ في كل صفحة. قد تكون بعض الأسماء أو الأرقام أو المواقع قديمة، فاتصل بالمنشأة قبل الذهاب.',
    warnT: 'مصدر البيانات', warn: 'بيانات المنشآت العامة (الاسم والموقع والهاتف) من ويكي بيانات (CC0) أو من صفحات المنشآت الرسمية. للمنشأة أن تطلب تصحيح بياناتها أو إزالتها في أي وقت.',
    back2: 'رجوع', done: 'تم', segList: 'قائمة', segMap: 'الخريطة', segSample: 'تجريبي', countriesH: 'الدول', allCountries: 'كل الدول',
    expand: 'افتح الخريطة', close: 'إغلاق', useLoc: 'استخدم موقعي', allT: 'كل المنشآت، الأقرب أولًا', zoomHint: 'قرّب الخريطة لترى التفاصيل.', phoneL: 'الهاتف',
    searchPh: 'ابحث عن دولة أو مدينة أو منشأة', mapNote: 'المواقع من ويكي بيانات وخرائط OpenStreetMap، وقد تحتاج تدقيقًا.', locating: 'جارٍ تحديد موقعك...',
    following: 'الخريطة تتبع موقعك.', denied: 'لم يتم تحديد موقعك، فالخريطة تعرض كل الدول. يمكنك البحث بالاسم.', recenter: 'ارجع لموقعي', nearT: 'الأقرب إليك',
    cityT: 'منشآت في', approxKm: 'تقريبًا', noMatch: 'لا نتائج', kCountry: 'دولة', kCity: 'مدينة', kFac: 'منشأة', facHere: 'منشأة هنا',
    sourceL: 'المصدر الرسمي', checked: 'تم الاطلاع', real: 'منشآت', realH: 'المنشآت', sampleH: 'عيادات تجريبية (وهمية)',
    sampleWarn: 'هذه العيادات نماذج وهمية للعرض فقط وليست حقيقية.', corr: 'طلب تصحيح أو إزالة', nfac: function (n) { return n + ' منشأة'; },
    catAll: 'الكل',
    catHospital: 'المستشفيات',
    catClinic: 'العيادات',
    catLab: 'المعامل والتحاليل',
    catPharm: 'الصيدليات',
    catEmpty: 'لسه مفيش بيانات للفئة دي. سجّل منشأتك وهيظهر هنا بعد المراجعة.',
    hoursNa: 'ساعات العمل: مش موجودة في المصدر',
    priceNa: 'سعر الكشف: مش موجود في المصدر',
    bookHow: 'الحجز: اتصل بالمنشأة أو ابعت طلب من هنا',
    fSpec: 'التخصص (مثال: أسنان، باطنية، أطفال)',
    fHours: 'ساعات العمل (مثال: يوميًا ١٠ص–٨م، الجمعة مغلق)',
    bookHowHint: 'اتصل بالمنشأة أو ابعت طلب من هنا',
    joinT: 'سجّل عيادتك', joinLede: 'املأ بيانات عيادتك وستصلنا مباشرة. لا تظهر قبل أن نراجعها ونتأكد منها معك.',
    fName: 'اسم العيادة', fType: 'النوع', fCountry: 'الدولة', fCity: 'المدينة', fHood: 'الحي والمنطقة (مثال: الخرطوم، أركويت، مربع 63)', fServ: 'الخدمات (افصل بينها بفاصلة)', fRegion: 'المنطقة', regGov: 'المحافظات', regArea: 'المناطق الحضرية', regPick: 'اختر المنطقة', regionL: 'المنطقة', fAddr: 'العنوان', fPhone: 'الهاتف', fEmail: 'البريد الإلكتروني',
    fWeb: 'الموقع الرسمي (إن وجد)', fPrices: 'الأسعار، سطر لكل خدمة', fConsent: 'أوافق على إدراج هذه العيادة بالبيانات أعلاه في الدليل، ويمكنني طلب إزالتها في أي وقت.',
    send: 'أرسل', sending: 'جارٍ الإرسال...', sentOk: 'تم الإرسال. سنراجع بياناتك ونتواصل معك.', sentFail: 'لم يُرسل الطلب. حاول مرة أخرى بعد قليل.', missing: 'أكمل: الاسم، الدولة، العنوان، وسيلة تواصل، والموافقة.',
    coming: 'قريبًا', demo: 'بيانات تجريبية', live: 'متاح', n0: 'لا توجد عيادات بعد',
    comingBody: 'لا توجد منشآت موثّقة لهذه الدولة بعد. لن نعرض أي منشأة قبل التحقق من بياناتها من مصدر رسمي.',
    back: '\u2192 كل الدول', backC: '\u2192 العيادات', area: 'منطقتك', km: 'كم من', sample: 'نموذج تجريبي',
    addr: 'العنوان', phone: 'الهاتف', email: 'البريد الإلكتروني', prices: 'قائمة الأسعار',
    priceNote: 'أسعار تجريبية. في الدليل الحقيقي تؤكدها العيادة بنفسها.', bkSent: 'فُتح واتساب برسالة جاهزة. الطلب لا يصل للعيادة إلا بعد أن ترسله أنت، ويبقى طلبًا حتى ترد العيادة.', mapOnly: 'خريطة فقط', mapOnlyH: 'دول بلا بيانات مفتوحة بعد', mapOnlyNote: 'لا توجد لهذه الدول سجلات مستشفيات مفتوحة نستطيع عرضها. لن نضيف منشآت من عندنا.', showAll: 'اعرضها', ofTotal: function (n) { return '(من أصل ' + n + ' في المصدر)'; }, srcH: 'مصدر البيانات', srcOff: function (n) { return n + ' من الصفحات الرسمية للمنشآت نفسها.'; }, srcWd: function (n) { return n + ' من'; }, srcDate: 'تاريخ الجلب', srcCap: function (a, b) { return 'نعرض ' + a + ' من ' + b + ' (الأكثر اكتمالًا بياناتهم أولًا).'; }, srcWarn: 'ويكي بيانات يحرّره متطوعون وقد تكون بعض الأسماء أو الأرقام أو المواقع قديمة. تحقّق بالاتصال بالمنشأة.', noOpen: 'لا توجد بيانات مفتوحة لمستشفيات هذه الدولة. أضف عيادتك من الزر أدناه.', openMap: 'افتح الموقع على الخريطة', wdWarn: 'بيانات هذه المنشأة من ويكي بيانات وقد تكون قديمة. للمنشأة أن تطلب تصحيحها أو إزالتها.', web: 'الموقع', bkName: 'اسمك', bkPhone: 'رقم هاتفك', bkH: 'طلب حجز', bkReq: 'هذا طلب وليس حجزًا مؤكدًا', bkNote: 'العيادة ستؤكد الموعد أو ترفضه بنفسها. لا نملك جدول مواعيدها ولا نحفظ بياناتك.', bkDay: 'اليوم', bkTime: 'الوقت', bkSend: 'أرسل طلب الحجز', bkMissing: 'اختر اليوم والوقت واكتب اسمك ورقمك.', bkFoot: 'يفتح واتساب برسالة جاهزة تعدّلها وترسلها بنفسك من هاتفك. إن لم يكن هذا الرقم على واتساب فاتصل بالعيادة.', bkCallOnly: 'هذا الرقم محلي ولا يعمل على واتساب من خارج البلد. اتصل بالعيادة لطلب الموعد.', cSearch: 'ابحث عن منشأة أو مدينة', located: 'تم تحديد موقعك (النقطة الزرقاء).', call: 'اتصال', wa: 'واتساب', mail: 'بريد إلكتروني',
    own: 'هل تملك عيادة؟', ownBody: 'الإدراج مجاني ولا يظهر شيء قبل التحقق منه معك.',
    foot: 'لا يُحجز شيء من هذه الصفحة.', other: 'English', otherCode: 'en',
    count: function (n) { return n + ' عيادات تجريبية'; }
  },
  en: {
    title: 'Clinic Directory', pick: 'Choose your country',
    lede: 'A worldwide directory of hospitals in every country that has open data. Listings come from Wikidata (CC0) and from facilities\' own official pages, with the source and date on every page. Some names, numbers or locations may be out of date, so call the facility before you go.',
    warnT: 'Where the data comes from', warn: 'Public details (name, address, phone) come from each facility\'s own official contact page at the time of collection. A facility can ask for its details to be corrected or removed at any time. Countries marked "coming soon" have no data yet.',
    back2: 'Back', done: 'Done', segList: 'List', segMap: 'Map', segSample: 'Sample', countriesH: 'Countries', allCountries: 'All countries',
    expand: 'Open map', close: 'Close', useLoc: 'Use my location', allT: 'All facilities, nearest first', zoomHint: 'Zoom in to see details.', phoneL: 'Phone',
    searchPh: 'Search a country, city or facility', mapNote: 'Locations come from Wikidata and OpenStreetMap maps and may need checking.', locating: 'Finding your location...',
    following: 'The map follows your location.', denied: 'Your location is not available, so the map shows all countries. You can search by name.', recenter: 'Back to my location', nearT: 'Closest to you',
    cityT: 'Facilities in', approxKm: 'approx.', noMatch: 'No matches', kCountry: 'Country', kCity: 'City', kFac: 'Facility', facHere: 'facilities here',
    sourceL: 'Official source', checked: 'Checked', real: 'facilities', realH: 'Facilities', sampleH: 'Sample clinics (invented)',
    sampleWarn: 'These clinics are invented samples for demonstration. They are not real.', corr: 'Request a correction or removal', nfac: function (n) { return n + (n === 1 ? ' facility' : ' facilities'); },
    catAll: 'All',
    catHospital: 'Hospitals',
    catClinic: 'Clinics',
    catLab: 'Labs & diagnostics',
    catPharm: 'Pharmacies',
    catEmpty: 'No data for this category yet. List your facility and it appears here after review.',
    hoursNa: 'Opening hours: not in the source',
    priceNa: 'Consultation price: not in the source',
    bookHow: 'Booking: call the facility or send a request from here',
    fSpec: 'Specialty (e.g. dental, internal, pediatrics)',
    fHours: 'Opening hours (e.g. daily 10–20, closed Friday)',
    bookHowHint: 'Call the facility or send a request from here',
    joinT: 'List your clinic for free', joinLede: 'Fill in your clinic details and they reach us directly. Nothing is shown before we review it and confirm with you.',
    fName: 'Clinic name', fType: 'Type', fCountry: 'Country', fCity: 'City', fHood: 'Area and neighbourhood (e.g. Khartoum, Arkoit, square 63)', fServ: 'Services (separate with commas)', fRegion: 'Region', regGov: 'Governorates', regArea: 'Metro areas', regPick: 'Choose a region', regionL: 'Region', fAddr: 'Address', fPhone: 'Phone', fEmail: 'Email',
    fWeb: 'Official website (if any)', fPrices: 'Prices (one service per line)', fConsent: 'I agree to list this clinic with the details above in the directory, and I can ask for removal at any time.',
    send: 'Send', sending: 'Sending...', sentOk: 'Sent. We will review your details and get back to you.', sentFail: 'The request was not sent. Please try again shortly.', missing: 'Please complete: name, country, address, a contact, and consent.',
    coming: 'Coming soon', demo: 'Sample data', live: 'Live', n0: 'No clinics yet',
    comingBody: 'There are no verified facilities for this country yet. Nothing is shown until its details are checked against an official source.',
    back: '\u2190 All countries', backC: '\u2190 Clinics', area: 'Your area', km: 'km from', sample: 'Sample',
    addr: 'Address', phone: 'Phone', email: 'Email', prices: 'Price list',
    priceNote: 'Sample prices. In the real directory each clinic confirms its own.', bkSent: 'WhatsApp opened with a ready message. The clinic only gets it once you press send, and it stays a request until the clinic replies.', mapOnly: 'Map only', mapOnlyH: 'Countries with no open data yet', mapOnlyNote: 'No open hospital records exist for these countries that we can show. We will not add facilities ourselves.', showAll: 'Show them', ofTotal: function (n) { return '(of ' + n + ' in the source)'; }, srcH: 'Data source', srcOff: function (n) { return n + ' from the facilities\' own official pages.'; }, srcWd: function (n) { return n + ' from'; }, srcDate: 'fetched', srcCap: function (a, b) { return 'Showing ' + a + ' of ' + b + ' (the most complete records first).'; }, srcWarn: 'Wikidata is edited by volunteers. Some names, numbers or locations may be out of date. Check by calling the facility.', noOpen: 'There is no open data for hospitals in this country. Add your clinic with the button below.', openMap: 'Open location on the map', wdWarn: 'This facility\'s details come from Wikidata and may be out of date. A facility can ask for correction or removal.', web: 'Website', bkName: 'Your name', bkPhone: 'Your phone', bkH: 'Request an appointment', bkReq: 'This is a request, not a confirmed booking', bkNote: 'The clinic itself will confirm or decline the time. We do not have its calendar and we do not store your details.', bkDay: 'Day', bkTime: 'Time', bkSend: 'Send booking request', bkMissing: 'Pick a day and time and enter your name and number.', bkFoot: 'This opens WhatsApp with a ready message that you edit and send yourself. If the number is not on WhatsApp, call the clinic.', bkCallOnly: 'This is a local number without a country code, so WhatsApp cannot open it. Call the clinic to ask for a time.', cSearch: 'Search a facility or city', located: 'Your location is the blue dot.', call: 'Call', wa: 'WhatsApp', mail: 'Email',
    own: 'Own a clinic?', ownBody: 'Listing is free and nothing appears before it is verified with you.',
    foot: 'Nothing is booked from this page.', other: 'العربية', otherCode: 'ar',
    count: function (n) { return n + ' sample clinics'; }
  }
};

var lang = (function () {
  var q = /[?&]lang=(ar|en)/.exec(location.search);
  var s = null; try { s = localStorage.getItem('lang'); } catch (e) {}
  return q ? q[1] : (s === 'en' || s === 'ar') ? s : 'ar';
})();
var state = { area: 0, seg: 'list' };
var cache = {};
var countries = null;

function t(k) { return T[lang][k]; }
function loc(o) { return o && typeof o === 'object' ? o[lang] : o; }
function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function telNum(v) { return String(v).replace(/[^0-9+]/g, ''); }
function callout(title, body) { return '<div class="note"><strong>' + esc(title) + '</strong><p>' + esc(body) + '</p></div>'; }
function statusLabel(s) { return s === 'demo' ? t('demo') : s === 'live' ? t('live') : t('coming'); }
function langBar() { return '<div class="langbar"><button type="button" class="lang-btn" data-lang="' + t('otherCode') + '">' + t('other') + '</button></div>'; }

function load(url) {
  if (!cache[url]) cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); });
  return cache[url];
}


/* ---------- iOS-style views ---------- */

var navDepth = 0;
var sheetOpen = false;

function navbar(opts) {
  var back = opts.back ? '<button type="button" class="nav-back" data-back="' + esc(opts.back) + '"><span class="chev back"></span>' + esc(opts.backLabel || t('back2')) + '</button>' : '<span></span>';
  return '<header class="navbar" id="navbar">' + back + '<span class="nav-title" id="nav-title">' + esc(opts.title) + '</span>' +
    '<button type="button" class="nav-act" data-lang="' + t('otherCode') + '">' + t('other') + '</button></header>' +
    '<h1 class="large-title" id="large-title">' + esc(opts.title) + '</h1>';
}

function sortedCountries(list) {
  return list.slice().sort(function (a, b) { return loc(a.name).localeCompare(loc(b.name), lang); });
}
function cardHtml(c) {
  var live = c.real > 0;
  return '<a class="pkg' + (live ? '' : ' dim') + '" href="#/c/' + c.code.toLowerCase() + '"><span class="cover"><span class="word" aria-hidden="true">' + esc(c.code) + '</span></span>' +
    '<span class="pbody"><span class="ptitle">' + esc(loc(c.name)) + '</span><span class="badge ' + (live ? 'live' : 'soon') + '">' + (live ? t('nfac')(c.real) : t('mapOnly')) + '</span></span></a>';
}
function homeView() {
  var live = sortedCountries(countries.filter(function (c) { return c.real > 0; })), rest = sortedCountries(countries.filter(function (c) { return !c.real; }));
  return navbar({ title: t('title') }) + '<p class="lede">' + t('lede') + '</p>' +
    '<div class="search"><span class="search-ico"></span><input type="search" id="q" placeholder="' + esc(t('searchPh')) + '" autocomplete="off" autocorrect="off" aria-label="' + esc(t('searchPh')) + '"><ul id="sugg" class="sugg" hidden></ul></div>' +
    '<div class="mapwrap" id="mapwrap"><div id="map" class="map" dir="ltr"></div><button type="button" class="map-tap" id="map-tap" aria-label="' + esc(t('expand')) + '"><span>' + t('expand') + '</span></button><button type="button" class="map-close" id="map-close" hidden>' + t('done') + '</button></div>' +
    '<p class="foot"><span id="map-status"></span> <button type="button" class="pill" id="use-loc">' + t('useLoc') + '</button><br>' + t('mapNote') + '</p>' +
    '<div id="nearby"></div>' +
    '<h2 class="sect">' + t('countriesH') + ' (' + live.length + ')</h2><div class="cgrid">' + live.map(cardHtml).join('') + '</div>' +
    '<h2 class="sect">' + t('mapOnlyH') + ' (' + rest.length + ')</h2><p class="foot">' + t('mapOnlyNote') + '</p>' +
    '<p class="foot"><button type="button" class="pill" id="show-rest">' + t('showAll') + '</button></p><div class="cgrid" id="rest-grid" hidden>' + rest.map(cardHtml).join('') + '</div>' +
    '<p class="foot">' + t('warn') + '</p>' +
    '<div class="group"><a class="row-link accent" href="#/join"><span class="row-main"><span class="row-title">' + t('joinT') + '</span></span><span class="chev"></span></a></div>' +
    '<p class="foot">' + t('foot') + '</p>';
}

function sourceBox(d) {
  var rows = (d.sources || []).map(function (s) {
    if (s.kind === 'official') return '<li>' + t('srcOff')(s.count) + '</li>';
    return '<li>' + t('srcWd')(s.count) + ' <a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.name) + '</a> (' + esc(s.license) + '), ' + t('srcDate') + ' <bdi>' + esc(s.date) + '</bdi></li>';
  }).join('');
  var more = d.total > d.shown ? '<li>' + t('srcCap')(d.shown, d.total) + '</li>' : '';
  return '<div class="note"><strong>' + t('srcH') + '</strong><ul class="srcl">' + rows + more + '</ul><p>' + t('srcWarn') + '</p></div>';
}
function countryView(d) {
  var real = d.real || [];
  var head = navbar({ title: loc(d.name), back: '#/', backLabel: t('allCountries') });
  var body;
  if (!real.length) {
    body = '<div class="mapwrap"><div id="map" class="map tall" dir="ltr"></div></div>' + callout(t('mapOnly'), t('noOpen')) +
      '<div class="group"><a class="row-link accent" href="#/join"><span class="row-main"><span class="row-title">' + t('joinT') + '</span></span><span class="chev"></span></a></div>';
    return head + '<p class="fact">' + t('mapOnly') + '</p>' + body + '<p class="foot">' + t('foot') + '</p>';
  }
  body = '<div class="mapwrap"><div id="map" class="map tall" dir="ltr"></div></div><p class="foot">' + t('mapNote') + '</p>' +
    '<div class="search"><span class="search-ico"></span><input type="search" id="cq" placeholder="' + esc(t('cSearch')) + '" autocomplete="off" aria-label="' + esc(t('cSearch')) + '"></div>' +
    '<div class="catbar" id="catbar">' + [
      ['all', t('catAll'), real.length],
      ['hospital', t('catHospital'), real.filter(function(c){return /hospital|مستشفى|مستشفي/i.test((c.type&&(c.type.en||c.type.ar))||'');}).length],
      ['clinic', t('catClinic'), real.filter(function(c){return /clinic|عيادة|مصحة/i.test((c.type&&(c.type.en||c.type.ar))||'');}).length],
      ['lab', t('catLab'), 0],
      ['pharm', t('catPharm'), 0]
    ].map(function(x){ return '<button type="button" class="cat-chip' + (x[0]==='all'?' on':'') + (x[2]? '':' dim') + '" data-cat="' + x[0] + '">' + esc(x[1]) + ' <b>' + x[2] + '</b></button>'; }).join('') + '</div>' +
    '<div id="cat-empty" class="callout" hidden></div>' +
    '<h2 class="sect">' + t('realH') + '</h2><div class="group" id="clist">' + real.map(function (c) {
      var ct = ((c.type && (c.type.en || c.type.ar)) || '').toLowerCase();
      var ck = /hospital|مستشفى|مستشفي/.test(ct) ? 'hospital' : (/clinic|عيادة|مصحة/.test(ct) ? 'clinic' : 'other');
      return '<a class="row-link" data-t="' + ck + '" data-s="' + esc(norm(c.name.ar + ' ' + c.name.en + ' ' + (c.city.ar || '') + ' ' + (c.city.en || '') + ' ' + (c.address || ''))) + '" href="#/c/' + d.code.toLowerCase() + '/' + esc(c.slug) + '"><span class="row-main"><span class="row-title">' + esc(loc(c.name)) + '</span><span class="row-sub">' +
        esc(loc(c.type)) + (loc(c.city) ? ' \u00b7 ' + esc(loc(c.city)) : '') + '</span></span><span class="chev"></span></a>'; }).join('') + '</div>';
  return head + '<p class="fact">' + t('nfac')(real.length) + (d.total > real.length ? ' ' + t('ofTotal')(d.total) : '') + '</p>' + body + sourceBox(d) +
    '<div class="group"><a class="row-link accent" href="#/join"><span class="row-main"><span class="row-title">' + t('joinT') + '</span></span><span class="chev"></span></a></div><p class="foot">' + t('foot') + '</p>';
}

function kv(rows) {
  return '<div class="group">' + rows.map(function (r) { return '<div class="kv"><span class="k">' + esc(r[0]) + '</span><span class="v">' + r[1] + '</span></div>'; }).join('') + '</div>';
}

function firstPhone(p) {
  var seg = String(p || '').split(/[\/;(]|,|\bor\b/)[0].trim();
  var plus = /^\+/.test(seg), digits = seg.replace(/\D/g, '');
  if (digits.length < 7) return null;
  return { tel: (plus ? '+' : '') + digits, intl: plus, digits: digits };
}
function actionBtns(name, p) {
  var ph = firstPhone(p);
  if (!ph) return '';
  var msg = 'السلام عليكم، أود الاستفسار عن مواعيد وخدمات ' + loc(name) + ' (من دليل العيادات).';
  return '<div class="actions"><a class="btn act-call" href="tel:' + esc(ph.tel) + '">' + t('call') + '</a>' +
    (ph.intl ? '<a class="btn act-wa" target="_blank" rel="noopener" href="https://wa.me/' + ph.digits + '?text=' + encodeURIComponent(msg) + '">' + t('wa') + '</a>' : '') + '</div>';
}

function bookingBox(c) {
  var ph = firstPhone(c.phone);
  if (!ph) return '';
  var head = '<h2 class="sect">' + t('bkH') + '</h2>';
  var note = '<div class="note"><strong>' + t('bkReq') + '</strong><p>' + t('bkNote') + '</p></div>';
  if (!ph.intl) return head + note + '<div class="actions"><a class="btn act-call" href="tel:' + esc(ph.tel) + '">' + t('call') + '</a></div><p class="foot">' + t('bkCallOnly') + '</p>';
  var today = new Date(), iso = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
  return head + note + '<form id="bk-form" novalidate data-wa="' + ph.digits + '" data-clinic="' + esc(c.name.ar || c.name.en) + '"><div class="group">' +
    irow(t('bkDay'), '<input name="day" type="date" min="' + iso + '">') + irow(t('bkTime'), '<input name="time" type="time">') +
    irow(t('bkName'), inp('pname')) + irow(t('bkPhone'), inp('pphone', 'tel')) + '</div>' +
    '<div id="bk-msg" class="note" role="status" hidden></div>' +
    '<a class="btn act-wa" id="bk-send" target="_blank" rel="noopener" href="#">' + t('bkSend') + '</a></form><p class="foot">' + t('bkFoot') + '</p>';
}
function realSheet(d, c) {
  var src = c.official ? '<a href="' + esc(c.source) + '" rel="noopener" target="_blank"><bdi>' + esc(c.source.replace(/^https?:\/\//, '')) + '</bdi></a>'
    : '<a href="' + esc(c.source) + '" rel="noopener" target="_blank"><bdi>Wikidata ' + esc(c.slug.toUpperCase()) + '</bdi></a>';
  var rows = [];
  if (c.region) rows.push([t('regionL'), esc(loc(c.region) + (c.district ? ' \u00b7 ' + loc(c.district) : ''))]);
  if (c.address) rows.push([t('addr'), '<bdi>' + esc(c.address) + '</bdi>']);
  if (c.phone) rows.push([t('phone'), '<bdi>' + esc(c.phone) + '</bdi>']);
  if (c.website) rows.push([t('web'), '<a href="' + esc(c.website) + '" rel="noopener" target="_blank"><bdi>' + esc(c.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</bdi></a>']);
  if (c.hours) rows.push([t('fHours') || 'ساعات العمل', esc(c.hours)]); else rows.push([t('hoursNa'), '<span class="dim">—</span>']);
  rows.push([t('priceNa'), '<span class="dim">—</span>']);
  rows.push([t('bookHow'), esc(t('bookHowHint') || '')]);
  rows.push([t('sourceL'), src]); rows.push([t('checked'), '<bdi>' + esc(c.verified) + '</bdi>']);
  var geo = c.geo ? '<a class="btn tinted" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' + c.geo.lat + '&mlon=' + c.geo.lon + '#map=17/' + c.geo.lat + '/' + c.geo.lon + '">' + t('openMap') + '</a>' : '';
  return { title: loc(c.name), html: '<p class="fact">' + esc(loc(c.type)) + (loc(c.city) ? ' \u00b7 ' + esc(loc(c.city)) : '') + ', ' + esc(loc(d.name)) + '</p>' +
    actionBtns(c.name, c.phone) + kv(rows) + bookingBox(c) + geo +
    '<a class="btn tinted" href="#/join">' + t('corr') + '</a><p class="foot">' + t('wdWarn') + '</p>' };
}

function irow(label, input) { return '<label class="irow"><span class="ilabel">' + esc(label) + '</span>' + input + '</label>'; }
function inp(name, type) { return '<input name="' + name + '" type="' + (type || 'text') + '" autocomplete="off">'; }

function joinSheet() {
  return { title: t('joinT'), html: '<p class="lede">' + t('joinLede') + '</p><form id="join-form" novalidate><div class="group">' +
    irow(t('fName'), inp('name')) + irow(t('fType'), inp('type')) +
    irow(t('fCountry'), '<select name="country">' + sortedCountries(countries).map(function (c) { return '<option value="' + esc(c.name.en) + '">' + esc(loc(c.name)) + '</option>'; }).join('') + '</select>') +
    irow(t('fCity'), inp('city')) + irow(t('fSpec'), inp('specialty')) + irow(t('fHours'), inp('hours')) + irow(t('fAddr'), inp('address')) + irow(t('fHood'), inp('neighborhood')) + irow(t('fServ'), inp('services')) + irow(t('fPhone'), inp('phone', 'tel')) + irow(t('fEmail'), inp('email', 'email')) + irow(t('fWeb'), inp('website', 'url')) +
    '</div><h2 class="sect">' + t('fPrices') + '</h2><div class="group"><textarea name="prices" rows="3" class="ta"></textarea></div>' +
    '<input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">' +
    '<div class="group"><label class="irow switchrow"><span class="ilabel wrap">' + t('fConsent') + '</span><input type="checkbox" name="consent" class="switch"></label></div>' +
    '<div id="join-msg" class="note" role="status" hidden></div>' +
    '<button type="submit" class="btn" id="join-send">' + t('send') + '</button></form>' };
}

function closeSheet() {
  sheetOpen = false;
  var s = document.getElementById('sheet'); if (s) s.remove();
  document.body.classList.remove('sheet-open');
}
function openSheet(content, baseHash) {
  var existing = document.getElementById('sheet');
  var fresh = !existing;
  if (existing) existing.remove();
  var s = document.createElement('div'); s.id = 'sheet'; s.className = 'sheet' + (fresh ? ' enter' : '');
  s.setAttribute('data-base', baseHash);
  s.innerHTML = '<div class="sheet-backdrop" data-close="1"></div><div class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-head" id="sheet-head"><span class="grabber"></span>' +
    '<span class="sheet-title">' + esc(content.title) + '</span><button type="button" class="nav-act" data-close="1">' + t('done') + '</button></div><div class="sheet-body">' + content.html + '</div></div>';
  document.body.appendChild(s);
  document.body.classList.add('sheet-open');
  sheetOpen = true;
}
function dismissSheet() {
  var s = document.getElementById('sheet'); if (!s) return;
  var base = s.getAttribute('data-base') || '#/';
  if (navDepth > 0) history.back(); else location.hash = base;
}

function route() {
  var app = document.getElementById('app');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title') + ' | ' + (lang === 'ar' ? 'العالم' : 'World');
  stopMap();
  var h = location.hash || '';
  var m = /^#\/c\/([a-z]{2})(?:\/([\w-]+))?$/.exec(h);
  load('data/countries.json').then(function (idx) {
    countries = idx;
    if (h === '#/join') { app.innerHTML = homeView(); initMap(); watchScroll(); openSheet(joinSheet(), '#/'); return; }
    if (!m) { closeSheet(); app.innerHTML = homeView(); initMap(); watchScroll(); return; }
    return load('data/' + m[1] + '.json').then(function (d) {
      var r = m[2] && (d.real || []).filter(function (x) { return x.slug === m[2]; })[0];
      app.innerHTML = countryView(d);
      initMap({ cc: m[1], empty: !(d.real || []).length });
      watchScroll();
      var base = '#/c/' + m[1];
      if (r) openSheet(realSheet(d, r), base); else closeSheet();
    });
  }).catch(function () { app.innerHTML = '<p class="foot">' + (lang === 'ar' ? 'تعذر تحميل البيانات.' : 'Could not load the data.') + '</p>'; });
}

function watchScroll() {
  var nb = document.getElementById('navbar'), lt = document.getElementById('large-title');
  if (!nb || !lt) return;
  var fn = function () { nb.classList.toggle('scrolled', lt.getBoundingClientRect().bottom < 56); };
  window.onscroll = fn; fn();
}


/* ---------- map, location, search ---------- */

var LF = window.L;
var mapState = { map: null, watch: null, follow: true, user: null, acc: null, pins: [], all: null };

function norm(x) {
  return String(x || '').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064A').replace(/[\u0300-\u036f]/g, '').trim();
}
function haversine(a, b, c, d) {
  var r = Math.PI / 180, dl = (c - a) * r, dn = (d - b) * r;
  var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
  return 12742 * Math.asin(Math.sqrt(h));
}
function loadAll() {
  if (mapState.all) return Promise.resolve(mapState.all);
  return load('data/all.json').then(function (rows) {
    var byC = {}; countries.forEach(function (c) { byC[c.code] = c; });
    var items = rows.map(function (r) {
      return { d: { code: r[0], name: byC[r[0]] ? byC[r[0]].name : { ar: r[0], en: r[0] } },
        c: { slug: r[1], name: { en: r[2], ar: r[3] }, city: { en: r[4], ar: r[5] }, geo: { lat: r[6], lon: r[7] }, phone: r[8], official: !!r[9], type: { en: 'Hospital', ar: 'مستشفى' } } };
    });
    mapState.all = { items: items };
    return mapState.all;
  });
}
function facLink(x) { return '#/c/' + x.d.code.toLowerCase() + '/' + x.c.slug; }
function facRow(x, km) {
  return '<a class="row-link" href="' + esc(facLink(x)) + '"><span class="row-main"><span class="row-title">' + esc(loc(x.c.name)) + '</span>' +
    '<span class="row-sub">' + esc(loc(x.c.type)) + ' \u00b7 ' + esc(loc(x.c.city)) + ', ' + esc(loc(x.d.name)) + '</span></span>' +
    (km != null ? '<span class="row-detail">' + Math.round(km) + ' ' + (lang === 'ar' ? 'كم' : 'km') + '</span>' : '') + '<span class="chev"></span></a>';
}
function stopMap() {
  if (mapState.watch != null && navigator.geolocation) navigator.geolocation.clearWatch(mapState.watch);
  mapState.watch = null;
  if (mapState.map) { mapState.map.remove(); mapState.map = null; }
  mapState.user = null; mapState.acc = null; mapState.pins = []; mapState.follow = true; mapState.layer = null; document.body.classList.remove('map-open');
}
function setStatus(txt) { var e = document.getElementById('map-status'); if (e) e.textContent = txt; }
function showNearby(items, title) {
  var e = document.getElementById('nearby'); if (!e) return;
  if (!items.length) { e.innerHTML = ''; return; }
  e.innerHTML = '<h2 class="sect">' + esc(title) + '</h2><div class="group">' + items.map(function (x) { return facRow(x, x.km); }).join('') + '</div>';
}
function showAll() {
  var m = mapState.map; if (!m) return;
  if (!mapState.cc) { m.fitBounds([[-50, -170], [72, 175]], { padding: [2, 2] }); return; }
  var pts = mapState.pts || [];
  if (pts.length > 1) m.fitBounds(LF.latLngBounds(pts.map(function (p) { return p.ll; })).pad(0.2), { maxZoom: 12 });
  else if (pts.length === 1) m.setView(pts[0].ll, 13);
  else { var c = countries.filter(function (x) { return x.code.toLowerCase() === mapState.cc; })[0]; m.setView(c ? [c.lat, c.lon] : [20, 0], 5); }
}
function initMap(opts) {
  opts = opts || {};
  mapState.cc = opts.cc || null;
  var el = document.getElementById('map');
  if (!el) return;
  if (!LF) { el.style.display = 'none'; return; }
  var m = mapState.map = LF.map(el, { zoomControl: false, worldCopyJump: true, tap: true, zoomSnap: 0.25 });
  LF.control.zoom({ position: 'bottomright' }).addTo(m);
  LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
  mapState.layer = LF.layerGroup().addTo(m);
  mapState.pts = [];
  if (!opts.cc) { setFull(false); showAll(); renderPins(); m.on('zoomend moveend', renderPins); }
  else {
    showAll();
    loadAll().then(function (all) {
      if (mapState.map !== m) return;
      mapState.pts = all.items.filter(function (x) { return x.d.code.toLowerCase() === opts.cc && x.c.geo; }).map(function (x) { return { ll: [x.c.geo.lat, x.c.geo.lon], x: x }; });
      showAll(); renderPins(); m.on('zoomend', renderPins);
    });
  }
  m.on('dragstart', function () { if (mapState.user) { mapState.follow = false; addRecenter(); } });
  if (!opts.cc) startLocate(); else setStatus('');
}
function countIcon(n, cls) { return LF.divIcon({ className: 'pin-wrap', html: '<span class="pin-count ' + cls + '">' + n + '</span>', iconSize: [38, 38], iconAnchor: [19, 19] }); }
function renderPins() {
  var m = mapState.map, layer = mapState.layer; if (!m || !layer) return;
  layer.clearLayers();
  var z = m.getZoom();
  if (!mapState.cc) {
    var bounds = m.getBounds().pad(0.1);
    if (z < 3.6) {
      countries.forEach(function (c) {
        if (!bounds.contains([c.lat, c.lon])) return;
        var live = c.real > 0;
        LF.marker([c.lat, c.lon], { icon: LF.divIcon({ className: 'pin-wrap', html: '<span class="cdot ' + (live ? 'live' : 'map') + '"></span>', iconSize: [14, 14], iconAnchor: [7, 7] }), title: loc(c.name) }).addTo(layer)
          .on('click', function () { m.setView([c.lat, c.lon], 5); });
      });
    } else {
      var placed = [], cw = 84, ch = 24;
      countries.slice().sort(function (a, b) { return b.real - a.real || b.lat - a.lat; }).forEach(function (c) {
        if (!bounds.contains([c.lat, c.lon])) return;
        var p = m.latLngToLayerPoint([c.lat, c.lon]), tries = 0;
        var clash = function () { return placed.some(function (q) { return Math.abs(q.x - p.x) < cw && Math.abs(q.y - p.y) < ch; }); };
        while (clash() && tries < 8) { p = LF.point(p.x, p.y + ch); tries++; }
        if (tries >= 8) return;
        placed.push(p);
        var html = '<span class="ccard' + (c.real ? '' : ' soon') + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' + esc(loc(c.name)) + (c.real ? ' <b>' + c.real + '</b>' : '') + '</span>';
        LF.marker(m.layerPointToLatLng(p), { icon: LF.divIcon({ className: 'pin-wrap', html: html, iconSize: [0, 0] }), title: loc(c.name), keyboard: true }).addTo(layer)
          .on('click', function () { location.hash = '#/c/' + c.code.toLowerCase(); });
      });
    }
    return;
  }
  var pts = mapState.pts || [], grid = z >= 15 ? 0 : 52, cl = {};
  pts.forEach(function (p, i) {
    var pp = m.project(p.ll, z), k = grid ? Math.floor(pp.x / grid) + ':' + Math.floor(pp.y / grid) : String(i);
    var o = cl[k] = cl[k] || { n: 0, la: 0, lo: 0, first: p };
    o.n++; o.la += p.ll[0]; o.lo += p.ll[1];
  });
  Object.keys(cl).forEach(function (k) {
    var o = cl[k], ll = [o.la / o.n, o.lo / o.n];
    if (o.n === 1) {
      var x = o.first.x;
      LF.marker(ll, { icon: LF.divIcon({ className: 'pin-wrap', html: '<span class="fpin' + (x.c.official ? ' off' : '') + '"></span>', iconSize: [18, 18], iconAnchor: [9, 9] }), title: loc(x.c.name) }).addTo(layer)
        .bindTooltip(loc(x.c.name)).on('click', function () { location.hash = facLink(x); });
    } else {
      LF.marker(ll, { icon: countIcon(o.n, 'c2') }).addTo(layer).on('click', function () { m.setView(ll, Math.min(m.getZoom() + 2.5, 17)); });
    }
  });
}
function setFull(on) {
  var w = document.getElementById('mapwrap'); if (!w) return;
  var tap = document.getElementById('map-tap'); if (!tap) return;
  w.classList.toggle('is-full', on);
  document.body.classList.toggle('map-open', on);
  document.getElementById('map-tap').hidden = on;
  document.getElementById('map-close').hidden = !on;
  var m = mapState.map; if (!m) return;
  if (on) { m.dragging.enable(); m.touchZoom.enable(); m.doubleClickZoom.enable(); m.scrollWheelZoom.enable(); m.boxZoom.enable(); m.keyboard.enable(); }
  else { m.dragging.disable(); m.touchZoom.disable(); m.doubleClickZoom.disable(); m.scrollWheelZoom.disable(); m.boxZoom.disable(); m.keyboard.disable(); }
  setTimeout(function () { m.invalidateSize(); renderPins(); if (!on && mapState.user && mapState.follow) m.setView(mapState.user.getLatLng(), m.getZoom()); }, 50);
}
function addRecenter() {
  if (document.getElementById('recenter')) return;
  var st = document.getElementById('map-status'); if (!st) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'recenter'; b.className = 'pill'; b.textContent = t('recenter');
  b.onclick = function () { mapState.follow = true; if (mapState.user) mapState.map.setView(mapState.user.getLatLng(), Math.max(mapState.map.getZoom(), 11)); b.remove(); };
  st.parentNode.insertBefore(b, st.nextSibling);
}
function startLocate() {
  if (!navigator.geolocation) { setStatus(t('denied')); return; }
  setStatus(t('locating'));
  var first = true;
  mapState.watch = navigator.geolocation.watchPosition(function (pos) {
    var m = mapState.map; if (!m) return;
    var ll = [pos.coords.latitude, pos.coords.longitude];
    if (!mapState.user) {
      mapState.user = LF.circleMarker(ll, { radius: 8, color: '#ffffff', weight: 3, fillColor: '#1b6ca8', fillOpacity: 1 }).addTo(m);
      mapState.acc = LF.circle(ll, { radius: pos.coords.accuracy || 50, color: '#1b6ca8', weight: 1, fillOpacity: 0.1 }).addTo(m);
    } else { mapState.user.setLatLng(ll); mapState.acc.setLatLng(ll).setRadius(pos.coords.accuracy || 50); }
    if (first) { first = false; mapState.follow = false; setStatus(t('located')); addRecenter(); }
    else if (mapState.follow) m.panTo(ll);
    loadAll().then(function (all) {
      var list = all.items.filter(function (x) { return x.c.geo; }).map(function (x) { x.km = haversine(ll[0], ll[1], x.c.geo.lat, x.c.geo.lon); return x; })
        .sort(function (a, b) { return a.km - b.km; }).slice(0, 10);
      if (!document.getElementById('q') || document.getElementById('q').value === '') showNearby(list, t('nearT'));
    });
  }, function () {
    mapState.watch = null; setStatus(t('denied')); showAll();
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
}

function suggest(q) {
  var n = norm(q), box = document.getElementById('sugg');
  if (!box) return;
  if (!n) { box.hidden = true; box.innerHTML = ''; return; }
  loadAll().then(function (all) {
    var out = [], seen = {};
    countries.forEach(function (c) {
      if (norm(c.name.ar).indexOf(n) > -1 || norm(c.name.en).indexOf(n) > -1) out.push({ k: 'c', label: loc(c.name), sub: t('kCountry'), go: '#/c/' + c.code.toLowerCase() });
    });
    all.items.forEach(function (x) {
      var ck = x.d.code + x.c.city.en;
      if (!seen[ck] && x.c.city.en && (norm(x.c.city.ar).indexOf(n) > -1 || norm(x.c.city.en).indexOf(n) > -1)) {
        seen[ck] = 1; out.push({ k: 'city', label: loc(x.c.city) + ', ' + loc(x.d.name), sub: t('kCity'), city: x.c.city.en, cc: x.d.code, geo: x.c.geo });
      }
    });
    all.items.forEach(function (x) {
      if (norm(x.c.name.ar).indexOf(n) > -1 || norm(x.c.name.en).indexOf(n) > -1) out.push({ k: 'f', label: loc(x.c.name), sub: t('kFac') + ' \u00b7 ' + loc(x.c.city), go: facLink(x) });
    });
    out = out.slice(0, 8);
    box.hidden = false;
    box._items = out;
    box.innerHTML = out.length ? out.map(function (o, i) { return '<li><button type="button" data-sugg="' + i + '"><span>' + esc(o.label) + '</span><small>' + esc(o.sub) + '</small></button></li>'; }).join('')
      : '<li class="none">' + t('noMatch') + '</li>';
  });
}
function pickSuggestion(i) {
  var box = document.getElementById('sugg'), o = box && box._items && box._items[i];
  if (!o) return;
  box.hidden = true;
  if (o.go) { location.hash = o.go; return; }
  var q = document.getElementById('q'); if (q) q.value = o.label;
  loadAll().then(function (all) {
    var list = all.items.filter(function (x) { return x.d.code === o.cc && x.c.city.en === o.city; });
    showNearby(list, t('cityT') + ' ' + o.label);
    if (mapState.map && o.geo) { mapState.follow = false; if (mapState.user) addRecenter(); mapState.map.setView([o.geo.lat, o.geo.lon], 11); }
  });
}
document.addEventListener('input', function (e) { if (e.target.id === 'q') suggest(e.target.value); });
document.addEventListener('keydown', function (e) {
  if (e.target.id === 'q' && e.key === 'Enter') { e.preventDefault(); pickSuggestion(0); }
});
document.addEventListener('click', function (e) {
  if (e.target.closest('#show-rest')) { var g = document.getElementById('rest-grid'); g.hidden = !g.hidden; return; }
  if (e.target.closest('#map-tap')) { setFull(true); return; }
  if (e.target.closest('#map-close')) { setFull(false); return; }
  if (e.target.closest('#use-loc')) { if (mapState.watch == null) { startLocate(); } else if (mapState.user) { mapState.follow = true; mapState.map.setView(mapState.user.getLatLng(), Math.max(mapState.map.getZoom(), 11)); } return; }
  var b = e.target.closest('[data-sugg]');
  if (b) { pickSuggestion(+b.getAttribute('data-sugg')); return; }
  if (!e.target.closest('.searchbox')) { var s = document.getElementById('sugg'); if (s) s.hidden = true; }
});

document.addEventListener('submit', function (e) {
  if (e.target.id !== 'join-form') return;
  e.preventDefault();
  var f = e.target, msg = document.getElementById('join-msg'), btn = document.getElementById('join-send');
  var v = function (n) { return (f.elements[n].value || '').trim(); };
    if (!v('name') || !v('address') || !(v('phone') || v('email')) || !f.elements.consent.checked) { msg.hidden = false; msg.textContent = t('missing'); return; }
  btn.disabled = true; msg.hidden = false; msg.textContent = t('sending');
  var body = { access_key: FORM_KEY, subject: 'New clinic listing request: ' + v('name'), from_name: 'Clinic directory',
    name: v('name'), type: v('type'), country: v('country'), city: v('city'), address: v('address'), neighborhood: v('neighborhood'), services: v('services'), phone: v('phone'), email: v('email'),
    website: v('website'), specialty: v('specialty'), hours: v('hours'), prices: v('prices'), consent: 'yes', page_language: lang, botcheck: f.elements.botcheck.checked ? 'on' : '' };
  QFORM.send('clinic-directory-world', null, body)
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (j && j.success) { f.reset(); msg.textContent = t('sentOk'); }
      else { msg.textContent = t('sentFail'); }
    })
    .catch(function () { msg.textContent = t('sentFail'); })
    .then(function () { btn.disabled = false; });
});


/* فئات المنشآت: تفلتر القائمة المحمّلة لنفس الدولة. الفئات اللي مالهاش بيانات
   بتقول كده صريح وبتودّي على فورم التسجيل، مش بتعرض صفحات فاضية. */
document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-cat]') : null;
  if (!b) return;
  var cat = b.getAttribute('data-cat');
  var bar = document.getElementById('catbar');
  if (!bar) return;
  [].forEach.call(bar.querySelectorAll('.cat-chip'), function (x) { x.classList.toggle('on', x === b); });
  var empty = document.getElementById('cat-empty');
  var shown = 0;
  [].forEach.call(document.querySelectorAll('#clist a'), function (a) {
    var ok = cat === 'all' || a.getAttribute('data-t') === cat;
    a.hidden = !ok; if (ok) shown++;
  });
  if (empty) {
    var none = shown === 0;
    empty.hidden = !none;
    if (none) empty.innerHTML = esc(t('catEmpty')) + ' <a href="#/join">' + esc(t('joinT')) + '</a>';
  }
});

document.addEventListener('input', function (e) {
  if (e.target.id !== 'cq') return;
  var n = norm(e.target.value);
  [].forEach.call(document.querySelectorAll('#clist .row-link'), function (a) { a.hidden = !!n && a.getAttribute('data-s').indexOf(n) < 0; });
});
function bkUpdate(f) {
  var v = function (n) { return (f.elements[n].value || '').trim(); };
  var ok = v('day') && v('time') && v('pname') && v('pphone');
  var msg = 'السلام عليكم، أرغب في طلب موعد في ' + f.getAttribute('data-clinic') + ' يوم ' + v('day') + ' الساعة ' + v('time') + '. الاسم: ' + v('pname') + '. هاتفي: ' + v('pphone') + '. هل يناسبكم هذا الموعد؟ شكرًا. (طلب من دليل العيادات، وليس حجزًا مؤكدًا)';
  var a = document.getElementById('bk-send');
  a.href = ok ? 'https://wa.me/' + f.getAttribute('data-wa') + '?text=' + encodeURIComponent(msg) : '#';
  return ok;
}
document.addEventListener('input', function (e) { if (e.target.form && e.target.form.id === 'bk-form') bkUpdate(e.target.form); });
document.addEventListener('change', function (e) { if (e.target.form && e.target.form.id === 'bk-form') bkUpdate(e.target.form); });
document.addEventListener('click', function (e) {
  var a = e.target.closest('#bk-send'); if (!a) return;
  var f = document.getElementById('bk-form'), m = document.getElementById('bk-msg');
  if (!bkUpdate(f)) { e.preventDefault(); m.hidden = false; m.textContent = t('bkMissing'); } else { m.hidden = false; m.textContent = t('bkSent'); }
});
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-lang], [data-area], [data-seg], [data-back], [data-close]');
  if (!el) return;
  if (el.hasAttribute('data-lang')) {
    lang = el.getAttribute('data-lang');
    try { localStorage.setItem('lang', lang); } catch (x) {}
    route(); return;
  }
  if (el.hasAttribute('data-area')) { state.area = +el.getAttribute('data-area'); route(); return; }
  if (el.hasAttribute('data-seg')) { state.seg = el.getAttribute('data-seg'); route(); return; }
  if (el.hasAttribute('data-close')) { dismissSheet(); return; }
  if (el.hasAttribute('data-back')) { var b = el.getAttribute('data-back'); if (navDepth > 0) history.back(); else location.hash = b; }
});
window.addEventListener('hashchange', function () { navDepth += 1; route(); window.scrollTo(0, 0); });

/* swipe down on the sheet header to dismiss */
(function () {
  var y0 = null, panel = null;
  document.addEventListener('touchstart', function (e) {
    var head = e.target.closest('.sheet-head'); if (!head) return;
    panel = head.parentNode; y0 = e.touches[0].clientY; panel.style.transition = 'none';
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (y0 == null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) panel.style.transform = 'translateY(' + dy + 'px)';
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (y0 == null) return; var dy = (e.changedTouches[0].clientY - y0);
    panel.style.transition = ''; panel.style.transform = ''; y0 = null;
    if (dy > 110) dismissSheet();
  });
})();

/* ---------- Play-store style home (v2): rows + grids, no countries in the UI ---------- */
var P = {
  ar: { official: 'من صفحاتها الرسمية', officialSub: 'منشآت أخذنا بياناتها من موقعها الرسمي', phone: 'يوجد رقم هاتف', phoneSub: 'اتصل بالمنشأة مباشرة', all: 'كل المنشآت', hospitalsIn: 'مستشفيات في ', seeAll: 'الكل',
    near: 'الأقرب إليك', nearAsk: 'اعرض الأقرب إليّ', nearWait: 'جارٍ تحديد موقعك...', nearDeny: 'لم نتمكن من تحديد موقعك.', nearSub: 'حسب موقعك الحالي', more: 'عرض المزيد', badgeOff: 'رسمي', badgePh: 'هاتف', count: function (n) { return n.toLocaleString('ar') + ' منشأة'; }, hospital: 'مستشفى', sp: 'ابحث عن مستشفى أو مدينة', back: 'رجوع', km: 'كم', empty: 'لا توجد نتائج.', catHosp: 'المستشفيات', ctryLbl: 'الدولة', allCtry: 'كل الدول', catClinic: 'العيادات', catLab: 'المعامل والتحاليل', catPharm: 'الصيدليات', catEmpty: 'لسه مفيش بيانات للفئة دي. سجّل منشأتك وهيظهر هنا بعد المراجعة.', catEmptyBtn: 'سجّل منشأتك' },
  en: { official: 'From official pages', officialSub: 'Details taken from the facility\u2019s own website', phone: 'Has a phone number', phoneSub: 'Call the facility directly', all: 'All facilities', hospitalsIn: 'Hospitals in ', seeAll: 'See all',
    near: 'Near you', nearAsk: 'Show facilities near me', nearWait: 'Finding your location...', nearDeny: 'Could not get your location.', nearSub: 'Based on your current location', more: 'Show more', badgeOff: 'Official', badgePh: 'Phone', count: function (n) { return n.toLocaleString('en') + ' facilities'; }, hospital: 'Hospital', sp: 'Search a hospital or city', back: 'Back', km: 'km', empty: 'No results.', catHosp: 'Hospitals', ctryLbl: 'Country', allCtry: 'All countries', catClinic: 'Clinics', catLab: 'Labs & diagnostics', catPharm: 'Pharmacies', catEmpty: 'No data for this category yet. List your facility and it appears here after review.', catEmptyBtn: 'List your facility' }
};
function p(k) { return P[lang][k]; }
var HUES = [['#4a1d6b', '#8e44ad'], ['#6a1b5f', '#c2569f'], ['#3d2a7a', '#7e6bd6'], ['#7b2147', '#d0638f'], ['#552a86', '#a77ae0'], ['#5b1f4e', '#b4509a'], ['#43307f', '#8f7fe0'], ['#702a6a', '#c77ac0']];
function hueOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return HUES[h % HUES.length]; }
var CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#fff"/></svg>';
function nm(r) { return lang === 'ar' ? (r[3] || r[2]) : (r[2] || r[3]); }
function cty(r) { return lang === 'ar' ? (r[5] || r[4]) : (r[4] || r[5]); }
function fLink(r) { return '#/c/' + r[0].toLowerCase() + '/' + r[1]; }
function icon(r) { var h = hueOf(r[0] + r[1]); return '<span class="ficon" style="background:linear-gradient(145deg,' + h[0] + ',' + h[1] + ')">' + CROSS + '</span>'; }
function tile(r, km) {
  return '<a class="ftile" href="' + esc(fLink(r)) + '">' + icon(r) + '<span class="fname">' + esc(nm(r)) + '</span><span class="fsub">' + esc(cty(r) || p('hospital')) + (km != null ? ' \u00b7 ' + Math.round(km) + ' ' + p('km') : '') + '</span>' +
    '<span class="fbadges">' + (r[9] ? '<i class="bd off">' + p('badgeOff') + '</i>' : '') + (r[8] ? '<i class="bd ph">' + p('badgePh') + '</i>' : '') + '</span></a>';
}
var ROWS = null;
function buildRows(all) {
  if (ROWS) return ROWS;
  var byCity = {};
  all.forEach(function (r) { if (!r[4] && !r[5]) return; var k = r[0] + '|' + (r[4] || r[5]); (byCity[k] = byCity[k] || []).push(r); });
  var cities = Object.keys(byCity).map(function (k) { return { k: k, n: byCity[k].length, rows: byCity[k] }; }).filter(function (c) { return c.n >= 8; })
    .sort(function (a, b) { return b.n - a.n; });
  var seenName = {}, top = [];
  cities.forEach(function (c) { var nme = c.k.split('|')[1]; if (!seenName[nme] && top.length < 14) { seenName[nme] = 1; top.push(c); } });
  var phone = all.filter(function (r) { return r[8] && !r[9]; });
  phone = phone.slice().sort(function (a, b) { return (hueOf(a[1] + 'x')[0] + a[1]) < (hueOf(b[1] + 'x')[0] + b[1]) ? -1 : 1; });
  ROWS = { all: all, official: all.filter(function (r) { return r[9]; }), phone: phone, cities: top, byCity: byCity };
  return ROWS;
}
function rowSection(title, sub, key, rows, km) {
  if (!rows.length) return '';
  return '<section class="prow"><div class="prow-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div><a class="seeall" href="#/l/' + encodeURIComponent(key) + '">' + p('seeAll') + '</a></div>' +
    '<div class="hscroll">' + rows.slice(0, 16).map(function (r) { return tile(r, r.km); }).join('') + '</div></section>';
}
function homeView() {
  /* الصف الأول: الدولة + البحث + الفئات، كلهم في سطر واحد عشان الزائر
     يختار فئة من أول لحظة بدل ما ينزل يدوّر عليها. الفئات بتتعبّى بأعدادها
     بعد وصول البيانات (fillHome)، والمكان محجوز من الأول فمفيش قفزة. */
  return '<header class="topbar"><span class="brand">' + esc(t('title')) + '</span><button type="button" class="nav-act" data-lang="' + t('otherCode') + '">' + t('other') + '</button></header>' +
    '<div class="homerow">' +
      '<select id="home-country" class="ctry-sel" aria-label="' + esc(p('ctryLbl')) + '"><option value="">' + esc(p('allCtry')) + '</option></select>' +
      '<div class="search big"><span class="search-ico"></span><input type="search" id="q" placeholder="' + esc(p('sp')) + '" autocomplete="off" autocorrect="off" aria-label="' + esc(p('sp')) + '"><ul id="sugg" class="sugg" hidden></ul></div>' +
      '<nav class="catbar" id="home-catbar" aria-label="' + esc(p('catHosp')) + '"></nav>' +
    '</div>' +
    '<div id="nearsec"><button type="button" class="nearbtn" id="near-btn">' + p('nearAsk') + '</button></div><div id="rows"><div class="skel"></div></div>';
}
function fillHome(R) {
  var h = rowSection(p('official'), p('officialSub'), 'official', R.official) + rowSection(p('phone'), p('phoneSub'), 'phone', R.phone);
  R.cities.forEach(function (c) { var f = c.rows[0]; h += rowSection(p('hospitalsIn') + cty(f), '', 'city:' + c.k, c.rows); });
  h += '<section class="prow"><div class="prow-head"><div><h2>' + p('all') + '</h2><p>' + p('count')(R.all.length) + '</p></div></div><div class="vgrid" id="vg"></div><button type="button" class="morebtn" id="vmore">' + p('more') + '</button></section>';
  h += '<p class="foot">' + t('warn') + '</p><div class="group"><a class="row-link accent" href="#/join"><span class="row-main"><span class="row-title">' + t('joinT') + '</span></span><span class="chev"></span></a></div><p class="foot">' + t('foot') + '</p>';
  document.getElementById('rows').innerHTML = h;
  fillGrid(R.all, 'vg', 'vmore');
  /* صف الفئات: الأعداد من البيانات نفسها. الفئة اللي مالهاش بيانات بتظهر
     باهتة وبصفر — مش بنخترع أرقام ولا بنخفي الفئة. */
  var cb = document.getElementById('home-catbar');
  if (cb) {
    var cats = [['all', p('catHosp'), R.all.length], ['cat:clinic', p('catClinic'), 0], ['cat:lab', p('catLab'), 0], ['cat:pharm', p('catPharm'), 0]];
    cb.innerHTML = cats.map(function (c) {
      return '<a class="cat-chip' + (c[0] === 'all' ? ' on' : '') + (c[2] ? '' : ' dim') + '" href="#/l/' + encodeURIComponent(c[0]) + '">' + esc(c[1]) + ' <b>' + num(c[2]) + '</b></a>';
    }).join('');
  }
  var cs = document.getElementById('home-country');
  if (cs && !cs.getAttribute('data-filled')) {
    cs.setAttribute('data-filled', '1');
    cs.insertAdjacentHTML('beforeend', sortedCountries(countries.filter(function (c) { return c.real > 0; })).map(function (c) {
      return '<option value="' + esc(c.code) + '">' + esc(loc(c.name)) + '</option>';
    }).join(''));
  }
}
var gridState = {};
function fillGrid(rows, gid, bid) {
  var g = document.getElementById(gid), b = document.getElementById(bid); if (!g) return;
  var st = gridState[gid] = { rows: rows, n: 0 };
  var step = function () { var next = st.rows.slice(st.n, st.n + 48); g.insertAdjacentHTML('beforeend', next.map(function (r) { return tile(r, r.km); }).join('')); st.n += next.length; if (b) b.hidden = st.n >= st.rows.length; };
  step(); if (b) b.onclick = step;
}
function listRows(key, R) {
  /* الفئات اللي مالهاش بيانات في المصدر: صفحة فاضية صريحة بتودّي على التسجيل، مش نتايج مزيفة. */
  if (key.indexOf('cat:') === 0) { var nm = key.slice(4); var lbl = nm === 'clinic' ? p('catClinic') : nm === 'lab' ? p('catLab') : p('catPharm'); return { title: lbl, rows: [], empty: p('catEmpty') }; }
  if (key === 'official') return { title: p('official'), rows: R.official };
  if (key === 'phone') return { title: p('phone'), rows: R.phone };
  if (key === 'near') return { title: p('near'), rows: nearRows || [] };
  if (key.indexOf('city:') === 0) { var rs = R.byCity[key.slice(5)] || []; return { title: p('hospitalsIn') + (rs[0] ? cty(rs[0]) : ''), rows: rs }; }
  return { title: p('all'), rows: R.all };
}
function listView(key, R) {
  var l = listRows(key, R);
  return '<header class="topbar"><button type="button" class="nav-back" data-back="#/"><span class="chev back"></span>' + p('back') + '</button><span class="brand small">' + esc(l.title) + '</span><button type="button" class="nav-act" data-lang="' + t('otherCode') + '">' + t('other') + '</button></header>' +
    '<h1 class="ltitle">' + esc(l.title) + '</h1><p class="fact">' + p('count')(l.rows.length) + '</p>' + (l.rows.length ? '<div class="vgrid" id="lg"></div><button type="button" class="morebtn" id="lmore">' + p('more') + '</button>' : '<p class="foot">' + p('empty') + '</p>');
}
var nearRows = null;
function nearBtn() {
  var box = document.getElementById('nearsec'); if (!box) return;
  if (!navigator.geolocation) { box.innerHTML = '<p class="foot">' + p('nearDeny') + '</p>'; return; }
  box.innerHTML = '<p class="foot">' + p('nearWait') + '</p>';
  navigator.geolocation.getCurrentPosition(function (pos) {
    var la = pos.coords.latitude, lo = pos.coords.longitude;
    load('data/all.json').then(function (all) {
      nearRows = all.filter(function (r) { return r[6] || r[7]; }).map(function (r) { var c = r.slice(); c.km = haversine(la, lo, r[6], r[7]); return c; }).sort(function (a, b) { return a.km - b.km; }).slice(0, 60);
      box.innerHTML = rowSection(p('near'), p('nearSub'), 'near', nearRows);
    });
  }, function () { box.innerHTML = '<p class="foot">' + p('nearDeny') + '</p>'; }, { enableHighAccuracy: false, maximumAge: 60000, timeout: 20000 });
}
document.addEventListener('click', function (e) { if (e.target.closest('#near-btn')) nearBtn(); });
document.addEventListener('change', function (e) { if (e.target && e.target.id === 'home-country' && e.target.value) location.hash = '#/c/' + String(e.target.value).toLowerCase(); });

function realSheet(d, c) {
  var src = c.official ? '<a href="' + esc(c.source) + '" rel="noopener" target="_blank"><bdi>' + esc(c.source.replace(/^https?:\/\//, '')) + '</bdi></a>'
    : '<a href="' + esc(c.source) + '" rel="noopener" target="_blank"><bdi>Wikidata ' + esc(c.slug.toUpperCase()) + '</bdi></a>';
  var rows = [];
  if (c.region) rows.push([t('regionL'), esc(loc(c.region) + (c.district ? ' \u00b7 ' + loc(c.district) : ''))]);
  if (c.address) rows.push([t('addr'), '<bdi>' + esc(c.address) + '</bdi>']);
  if (c.phone) rows.push([t('phone'), '<bdi>' + esc(c.phone) + '</bdi>']);
  if (c.website) rows.push([t('web'), '<a href="' + esc(c.website) + '" rel="noopener" target="_blank"><bdi>' + esc(c.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</bdi></a>']);
  rows.push([t('sourceL'), src]); rows.push([t('checked'), '<bdi>' + esc(c.verified) + '</bdi>']);
  var geo = c.geo ? '<a class="btn tinted" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' + c.geo.lat + '&mlon=' + c.geo.lon + '#map=17/' + c.geo.lat + '/' + c.geo.lon + '">' + t('openMap') + '</a>' : '';
  return { title: loc(c.name), html: '<p class="fact">' + esc(loc(c.type)) + (loc(c.city) ? ' \u00b7 ' + esc(loc(c.city)) : '') + '</p>' +
    actionBtns(c.name, c.phone) + kv(rows) + bookingBox(c) + geo +
    '<a class="btn tinted" href="#/join">' + t('corr') + '</a><p class="foot">' + t('wdWarn') + '</p>' };
}

function suggest(q) {
  var n = norm(q), box = document.getElementById('sugg');
  if (!box) return;
  if (!n) { box.hidden = true; box.innerHTML = ''; return; }
  load('data/all.json').then(function (all) {
    var out = [], seen = {};
    all.forEach(function (r) {
      var k = r[0] + '|' + (r[4] || r[5]);
      if (!seen[k] && (r[4] || r[5]) && (norm(r[4]).indexOf(n) > -1 || norm(r[5]).indexOf(n) > -1)) { seen[k] = 1; out.push({ label: cty(r), sub: t('kCity'), go: '#/l/' + encodeURIComponent('city:' + k) }); }
    });
    out = out.slice(0, 3);
    var fac = 0;
    for (var i = 0; i < all.length && fac < 6; i++) { var r = all[i]; if (norm(r[2]).indexOf(n) > -1 || norm(r[3]).indexOf(n) > -1) { fac++; out.push({ label: nm(r), sub: t('kFac') + (cty(r) ? ' \u00b7 ' + cty(r) : ''), go: fLink(r) }); } }
    box.hidden = false; box._items = out;
    box.innerHTML = out.length ? out.map(function (o, i) { return '<li><button type="button" data-sugg="' + i + '"><span>' + esc(o.label) + '</span><small>' + esc(o.sub) + '</small></button></li>'; }).join('') : '<li class="none">' + t('noMatch') + '</li>';
  });
}
function pickSuggestion(i) {
  var box = document.getElementById('sugg'), o = box && box._items && box._items[i];
  if (!o) return; box.hidden = true; location.hash = o.go;
}

function route() {
  var app = document.getElementById('app');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title') + ' | ' + (lang === 'ar' ? 'العالم' : 'World');
  stopMap();
  var h = location.hash || '';
  var fm = /^#\/c\/([a-z]{2})\/([\w-]+)$/.exec(h), lm = /^#\/l\/(.+)$/.exec(h);
  load('data/countries.json').then(function (idx) {
    countries = idx;
    if (detectedCountry === null) detectedCountry = detectCountryCode(idx) || '';
    var fab = document.getElementById('fab-guide');
    if (fab) fab.style.display = h ? '' : 'none';   /* في الهوم الشريط موجود، فالزر العائم زيادة */
    return load('data/all.json').then(function (all) {
      var R = buildRows(all);
      var view = lm ? 'l:' + lm[1] + ':' + lang : 'home:' + lang;
      if (h === '#/join' || fm || !lm) {
        if (app.getAttribute('data-view') !== 'home:' + lang) { app.innerHTML = homeView(); app.setAttribute('data-view', 'home:' + lang); fillHome(R); }
      }
      if (lm) { closeSheet(); app.innerHTML = listView(decodeURIComponent(lm[1]), R); app.setAttribute('data-view', view); var gl = listRows(decodeURIComponent(lm[1]), R); fillGrid(gl.rows, 'lg', 'lmore'); return; }
      if (h === '#/join') { openSheet(joinSheet(), '#/'); return; }
      if (fm) {
        return load('data/' + fm[1] + '.json').then(function (d) {
          var r = (d.real || []).filter(function (x) { return x.slug === fm[2]; })[0];
          if (r) openSheet(realSheet(d, r), '#/'); else closeSheet();
        });
      }
      closeSheet();
    });
  }).catch(function () { app.innerHTML = '<p class="foot">' + (lang === 'ar' ? 'تعذر تحميل البيانات.' : 'Could not load the data.') + '</p>'; });
}


/* ---------- v3: qalabi-style wide layout (top bar, tab strip, two-column hero, 4-across cards) ---------- */
Object.assign(P.ar, { kicker: 'بيانات مفتوحة ومصادر معلنة', h1: 'مستشفيات وعيادات في مكان واحد.', h1d: 'ابحث بالاسم أو بالمدينة.',
  lede: 'دليل للمستشفيات والعيادات من بيانات مفتوحة (ويكي بيانات CC0) ومن صفحات المنشآت الرسمية. يظهر المصدر وتاريخ الاطلاع في كل منشأة. قد تكون بعض البيانات قديمة، فاتصل بالمنشأة قبل الذهاب.',
  chip: 'كل منشأة بمصدرها', sFac: 'منشأة في الدليل', sOff: 'من صفحاتها الرسمية', sPh: 'عليها رقم هاتف', tag: 'مصادر مفتوحة', join: 'سجّل عيادتك', nearTab: 'الأقرب إليك' });
Object.assign(P.en, { kicker: 'Open data, named sources', h1: 'Hospitals and clinics in one place.', h1d: 'Search by name or city.',
  lede: 'A directory of hospitals and clinics from open data (Wikidata CC0) and the facilities\u2019 own official pages. Each facility shows its source and the date we checked it. Some details may be out of date, so call before you go.',
  chip: 'Every facility has its source', sFac: 'facilities listed', sOff: 'from official pages', sPh: 'with a phone number', tag: 'Open sources', join: 'List your clinic', nearTab: 'Near you' });
var MARK = '<svg class="logo-mark" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="#6b2a8f"/><path d="M10.5 5h5v5.5H21v5h-5.5V21h-5v-5.5H5v-5h5.5z" fill="#fff"/></svg>';
function num(n) { return n.toLocaleString(lang === 'ar' ? 'ar' : 'en'); }
function topBar(extra) {
  return '<header class="top"><div class="wrap"><a class="brand" href="#/">' + MARK + '<span class="mark">' + esc(t('title')) + '</span><span class="tag">' + p('tag') + '</span></a>' +
    '<nav>' + (extra || '') + '<a href="#/join">' + p('join') + '</a><button type="button" class="langbtn" data-lang="' + t('otherCode') + '">' + t('other') + '</button></nav></header>'.replace('</header>', '</div></header>');
}
function homeView() {
  return topBar('') + '<div class="tabs" id="tabs"><div class="wrap tabs-in" id="tabs-in"></div></div>' +
    '<main class="wrap"><div id="hero"></div><div id="nearsec"></div><div id="rows"><div class="skel"></div></div></main>';
}
function sectionBlock(id, title, sub, key, rows, extraCls) {
  if (!rows.length) return '';
  return '<section class="prow" id="' + id + '"><div class="sec-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div><a class="seeall" href="#/l/' + encodeURIComponent(key) + '">' + p('seeAll') + '</a></div>' +
    '<div class="cards">' + rows.slice(0, 8).map(function (r) { return tile(r, r.km); }).join('') + '</div></section>';
}
function rowSection(title, sub, key, rows) { return sectionBlock('sec-' + key.replace(/\W/g, '_'), title, sub, key, rows); }
function fillHome(R) {
  var nPh = R.all.filter(function (r) { return r[8]; }).length;
  document.getElementById('hero').innerHTML = '<div class="hero"><div class="hero-text"><span class="kicker">' + p('kicker') + '</span><h1>' + p('h1') + ' <span class="dim">' + p('h1d') + '</span></h1><p class="lede">' + p('lede') + '</p>' +
    '<div class="search big"><span class="search-ico"></span><input type="search" id="q" placeholder="' + esc(p('sp')) + '" autocomplete="off" autocorrect="off" aria-label="' + esc(p('sp')) + '"><ul id="sugg" class="sugg" hidden></ul></div>' +
    '<p class="ctyline"><label class="cty-lbl" for="cty-pick">' + esc(p('ctyPick')) + '</label>' +
      '<select id="cty-pick" class="cty-pick"><option value="">' + esc(p('ctyAll')) + '</option>' +
      countries.filter(function(c){ return c.real > 0; }).sort(function(a,b){ return loc(a.name).localeCompare(loc(b.name)); }).map(function(c){
        return '<option value="' + esc(c.code) + '"' + (detectedCountry === c.code ? ' selected' : '') + '>' + esc(loc(c.name)) + '</option>';
      }).join('') + '</select></p>' +
      '<p class="nearline"><button type="button" class="nearbtn" id="near-btn">' + p('nearAsk') + '</button></p></div>' +
    '<div class="banner"><img src="directory-hero.jpg" alt="" loading="eager"><div class="banner-over"><div class="bstat"><b>' + num(R.all.length) + '</b><span>' + p('sFac') + '</span></div><div class="bstat"><b>' + num(R.official.length) + '</b><span>' + p('sOff') + '</span></div><div class="bstat"><b>' + num(nPh) + '</b><span>' + p('sPh') + '</span></div></div><span class="bchip">' + p('chip') + '</span></div></div>' +
    '<nav class="catbar" id="catbar" aria-label="' + esc(p('catHosp')) + '">' +'<a class="cat-chip on" href="#/l/all">' + esc(p('catHosp')) + ' <b>' + num(R.all.length) + '</b></a>' +'<a class="cat-chip dim" href="#/l/' + encodeURIComponent('cat:clinic') + '">' + esc(p('catClinic')) + ' <b>0</b></a>' +'<a class="cat-chip dim" href="#/l/' + encodeURIComponent('cat:lab') + '">' + esc(p('catLab')) + ' <b>0</b></a>' +'<a class="cat-chip dim" href="#/l/' + encodeURIComponent('cat:pharm') + '">' + esc(p('catPharm')) + ' <b>0</b></a>' +'</nav>' +'<div class="tiles"><a class="tile" href="#/l/all"><div><div class="t-label">' + p('all') + '</div><div class="t-sub">' + p('count')(R.all.length) + '</div></div><span class="t-count">' + num(R.all.length) + '</span></a>' +
    '<a class="tile" href="#/l/official"><div><div class="t-label">' + p('official') + '</div><div class="t-sub">' + p('officialSub') + '</div></div><span class="t-count">' + num(R.official.length) + '</span></a>' +
    '<a class="tile" href="#/l/phone"><div><div class="t-label">' + p('phone') + '</div><div class="t-sub">' + p('phoneSub') + '</div></div><span class="t-count">' + num(nPh) + '</span></a></div>';
  var h = sectionBlock('sec-official', p('official'), p('officialSub'), 'official', R.official) + sectionBlock('sec-phone', p('phone'), p('phoneSub'), 'phone', R.phone);
  var tabs = [['sec-official', p('official')], ['sec-phone', p('phone')]];
  R.cities.forEach(function (c, i) { var f = c.rows[0], id = 'sec-c' + i; h += sectionBlock(id, p('hospitalsIn') + cty(f), '', 'city:' + c.k, c.rows); if (i < 4) tabs.push([id, cty(f)]); });
  h += '<section class="prow" id="sec-all"><div class="sec-head"><div><h2>' + p('all') + '</h2><p>' + p('count')(R.all.length) + '</p></div></div><div class="cards" id="vg"></div><button type="button" class="morebtn" id="vmore">' + p('more') + '</button></section>';
  tabs.push(['sec-all', p('all')]);
  h += '<p class="foot">' + t('warn') + '</p><p class="foot">' + t('foot') + '</p>';
  document.getElementById('rows').innerHTML = h;
  document.getElementById('tabs-in').innerHTML = tabs.map(function (x) { return '<button type="button" class="tab" data-go="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '<a class="tab" href="#/join">' + p('join') + '</a>';
  fillGrid(R.all, 'vg', 'vmore');
}
/* الدولة: القائمة هي أداة التحكم وبتشتغل دايمًا. الكشف من لغة المتصفح بيحدد القيمة
   الابتدائية بس — مفيش تحويل ولا routing عند التحميل، ولو مش معروف بتفضل «كل الدول». */
var detectedCountry = null;
function detectCountryCode(idx, tag) {
  var codes = {};
  (idx || []).forEach(function (c) { if (c.real > 0) codes[c.code] = 1; });
  var t = tag || ((navigator.languages && navigator.languages[0]) || navigator.language || '');
  var m = /[-_]([A-Za-z]{2})$/.exec(t);
  if (m && codes[m[1].toUpperCase()]) return m[1].toUpperCase();
  return null;
}
document.addEventListener('change', function (e) {
  if (e.target.id !== 'cty-pick') return;
  var cc = e.target.value;
  location.hash = cc ? '#/l/' + encodeURIComponent('country:' + cc.toLowerCase()) : '#/';
});

document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-go]'); if (!b) return;
  var el = document.getElementById(b.getAttribute('data-go')); if (!el) return;
  var y = el.getBoundingClientRect().top + window.pageYOffset - 70; window.scrollTo({ top: y, behavior: 'smooth' });
});
function nearBtn() {
  var box = document.getElementById('nearsec'); if (!box) return;
  if (!navigator.geolocation) { box.innerHTML = '<p class="foot">' + p('nearDeny') + '</p>'; return; }
  box.innerHTML = '<p class="foot">' + p('nearWait') + '</p>';
  navigator.geolocation.getCurrentPosition(function (pos) {
    var la = pos.coords.latitude, lo = pos.coords.longitude;
    load('data/all.json').then(function (all) {
      nearRows = all.filter(function (r) { return r[6] || r[7]; }).map(function (r) { var c = r.slice(); c.km = haversine(la, lo, r[6], r[7]); return c; }).sort(function (a, b) { return a.km - b.km; }).slice(0, 60);
      box.innerHTML = sectionBlock('sec-near', p('near'), p('nearSub'), 'near', nearRows);
      var el = document.getElementById('sec-near'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, function () { box.innerHTML = '<p class="foot">' + p('nearDeny') + '</p>'; }, { enableHighAccuracy: false, maximumAge: 60000, timeout: 20000 });
}
function listView(key, R) {
  var l = listRows(key, R);
  return topBar('<a href="#/">' + p('back') + '</a>') + '<main class="wrap"><h1 class="ltitle">' + esc(l.title) + '</h1><p class="fact">' + p('count')(l.rows.length) + '</p>' +
    (l.rows.length ? '<div class="cards" id="lg"></div><button type="button" class="morebtn" id="lmore">' + p('more') + '</button>' : (l.empty ? '<div class="callout">' + esc(l.empty) + ' <a class="btn tinted" href="#/join">' + esc(p('catEmptyBtn')) + '</a></div>' : '<p class="foot">' + p('empty') + '</p>')) + '</main>';
}


/* ---------- v3b: countries only on the map and in search results ---------- */
Object.assign(P.ar, { mapT: 'الخريطة', mapSub: 'اضغط لفتح الخريطة، وابحث فيها عن دولة أو مدينة.', kCountry: 'دولة' });
Object.assign(P.en, { mapT: 'Map', mapSub: 'Tap to open the map, and search it for a country or city.', kCountry: 'Country' });
function startLocate() { setStatus(''); }
var _fillHome = fillHome;
fillHome = function (R) {
  _fillHome(R);
  var tl = document.querySelector('#rows');
  var mapHtml = '<section class="prow" id="sec-map"><div class="sec-head"><div><h2>' + p('mapT') + '</h2><p>' + p('mapSub') + '</p></div></div>' +
    '<div class="mapwrap" id="mapwrap"><div id="map" class="map" dir="ltr"></div><button type="button" class="map-tap" id="map-tap" aria-label="' + esc(t('expand')) + '"><span>' + t('expand') + '</span></button><button type="button" class="map-close" id="map-close" hidden>' + t('done') + '</button></div>' +
    '<p class="foot"><span id="map-status"></span> ' + t('mapNote') + '</p></section>';
  var all = document.getElementById('sec-all'); if (all) all.insertAdjacentHTML('beforebegin', mapHtml);
  var tabs = document.getElementById('tabs-in'); var last = tabs.querySelector('[data-go="sec-all"]');
  if (last) last.insertAdjacentHTML('beforebegin', '<button type="button" class="tab" data-go="sec-map">' + p('mapT') + '</button>');
  initMap();
};
var _listRows = listRows;
listRows = function (key, R) {
  if (key.indexOf('country:') === 0) {
    var cc = key.slice(8).toUpperCase(), c = countries.filter(function (x) { return x.code === cc; })[0];
    return { title: c ? loc(c.name) : cc, rows: R.all.filter(function (r) { return r[0] === cc; }) };
  }
  return _listRows(key, R);
};
var _suggest = suggest;
suggest = function (q) {
  var n = norm(q), box = document.getElementById('sugg'); if (!box) return;
  _suggest(q);
  if (!n) return;
  load('data/all.json').then(function () {
    setTimeout(function () {
      var extra = [];
      countries.forEach(function (c) { if (c.total > 0 && (norm(c.name.ar).indexOf(n) > -1 || norm(c.name.en).indexOf(n) > -1)) extra.push({ label: loc(c.name), sub: p('kCountry'), go: '#/l/' + encodeURIComponent('country:' + c.code.toLowerCase()) }); });
      if (!extra.length || !box._items) return;
      var out = extra.slice(0, 3).concat(box._items).slice(0, 8); box._items = out; box.hidden = false;
      box.innerHTML = out.map(function (o, i) { return '<li><button type="button" data-sugg="' + i + '"><span>' + esc(o.label) + '</span><small>' + esc(o.sub) + '</small></button></li>'; }).join('');
    }, 30);
  });
};
var _route = route;
route = function () {
  var h = location.hash || '', cm = /^#\/c\/([a-z]{2})$/.exec(h);
  if (cm) { history.replaceState(null, '', '#/l/' + encodeURIComponent('country:' + cm[1])); }
  _route();
};

route();
