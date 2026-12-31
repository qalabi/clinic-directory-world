/* العيادات — أدوات الدليل: حالة الفلتر في الرابط، وتنزيل CSV للصفوف الظاهرة.
   لا بيانات مخترعة: التصدير بياخد اللي على الشاشة بالحرف، مع المصدر وتاريخ المراجعة. */
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0 || location.pathname.indexOf('/en/') === 0;
  var T = EN ? {
    csv: 'Download CSV', rows: 'rows shown', note: 'Exports exactly the rows on screen now, with source and review date.',
    file: 'clinics', cleared: 'Clear filters', copied: 'Filtered link copied'
  } : {
    csv: 'نزّل CSV', rows: 'صف ظاهر', note: 'ينزّل الصفوف التي على الشاشة الآن بالحرف، مع المصدر وتاريخ المراجعة.',
    file: 'العيادات', cleared: 'مسح الفلاتر', copied: 'اتنسخ رابط الفلتر'
  };

  var INIT = null;
  try { INIT = new URLSearchParams(location.search); } catch (e) { INIT = null; }
  function $(id) { return document.getElementById(id); }
  function table() { return document.querySelector('table.dt'); }
  function rows() {
    var tb = table() && table().querySelector('tbody');
    if (!tb) return [];
    return [].filter.call(tb.querySelectorAll('tr'), function (r) { return r.style.display !== 'none' && !r.hidden; });
  }
  function kind() {
    var b = document.querySelector('[data-k].on');
    return b ? b.getAttribute('data-k') : '';
  }

  /* ---------- حالة الفلتر في الرابط ---------- */
  var writing = false, restoring = false;
  function syncUrl() {
    if (writing || restoring) return;
    var p = [];
    var q = $('q'), c = $('f-city'), s = $('f-spec'), k = kind();
    if (q && q.value.trim()) p.push('q=' + encodeURIComponent(q.value.trim()));
    if (c && c.value) p.push('city=' + encodeURIComponent(c.value));
    if (s && s.value) p.push('spec=' + encodeURIComponent(s.value));
    if (k && k !== 'all') p.push('kind=' + encodeURIComponent(k));
    var url = location.pathname + (p.length ? '?' + p.join('&') : '') + location.hash;
    try { history.replaceState(null, '', url); } catch (e) { }
    var box = document.getElementById('dirNote');
    if (box) box.textContent = rows().length + ' ' + T.rows;
  }

  function readUrl() {
    var p = INIT;
    if (!p) return false;
    var any = false, q = $('q'), c = $('f-city'), s = $('f-spec');
    if (p.get('q') && q) { q.value = p.get('q'); any = true; }
    /* القوائم بتتملى بعد التحميل، فإن لم تكن جاهزة بعد ننتظر ونحاول مرة أخرى */
    if (p.get('city') && c) {
      if (c.options.length < 2) return false;
      c.value = p.get('city');
      if (!c.value) return false;
      any = true;
    }
    if (p.get('spec') && s) {
      if (s.options.length < 2) return false;
      s.value = p.get('spec');
      if (!s.value) return false;
      any = true;
    }
    if (p.get('kind')) {
      var b = document.querySelector('[data-k="' + p.get('kind').replace(/"/g, '') + '"]');
      if (b) { b.click(); any = true; if (kind() !== p.get('kind')) return false; }
    }
    if (any) {
      if (q && p.get('q')) q.dispatchEvent(new Event('input', { bubbles: true }));
      if (c && p.get('city')) c.dispatchEvent(new Event('change', { bubbles: true }));
      if (s && p.get('spec')) s.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return any;
  }

  /* ---------- تنزيل CSV ---------- */
  function cellText(tr, i) {
    var td = tr.children[i];
    if (!td) return '';
    var a = td.querySelector('a[href]');
    var txt = td.textContent.replace(/\s+/g, ' ').trim();
    return a ? txt + ' ' + a.getAttribute('href') : txt;
  }
  function csv() {
    var trs = rows();
    if (!trs.length) return;
    var head = EN
      ? ['Facility', 'Type', 'City', 'Phone', 'Hours', 'Source and review', 'Latitude', 'Longitude']
      : ['المنشأة', 'النوع', 'المدينة', 'الهاتف', 'ساعات العمل', 'المصدر وتاريخ المراجعة', 'خط العرض', 'خط الطول'];
    var out = [head];
    trs.forEach(function (tr) {
      out.push([
        cellText(tr, 0), cellText(tr, 1), cellText(tr, 2), cellText(tr, 3), cellText(tr, 4), cellText(tr, 5),
        tr.getAttribute('data-lat') || '', tr.getAttribute('data-lon') || ''
      ]);
    });
    var body = out.map(function (r) {
      return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' });
    var d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = T.file + '-' + stamp + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- تصنيف النوع من اسم المنشأة (لا تخمين: من الكلمات التي في الاسم) ---------- */
  var PAT = {
    lab: /\blab\b|laborator|patholog|مختبر|معمل|تحاليل/i,
    hosp: /hospital|infirmary|medical complex|medical city|مستشفى|مستشفي|مستشفيات|مجمع طب|klinikum|krankenhaus|hospitalier/i,
    clin: /clinic|polyclinic|medical cent(er|re)|health cent(er|re)|dispensar|dental|dentist|doctor|physician|عياد|مركز طب|مركز طبي|مستوصف|أسنان|اسنان|طبيب|مركز صح/i
  };
  function nameOf(tr) {
    var td = tr.querySelector('td.nm');
    if (!td) return '';
    var a = td.querySelector('a');
    return (a ? a.textContent : td.textContent).replace(/\s+/g, ' ').trim();
  }
  function kindOf(n) {
    if (PAT.lab.test(n)) return 'lab';
    if (PAT.hosp.test(n)) return 'hospital';
    if (PAT.clin.test(n)) return 'clinic';
    return 'unknown';
  }
  function fixKinds() {
    var tb = document.querySelector('table.dt tbody');
    if (!tb) return false;
    var any = false;
    [].forEach.call(tb.rows, function (tr) {
      if (tr.getAttribute('data-kx') === '1') return;
      tr.setAttribute('data-kind', kindOf(nameOf(tr)));
      tr.setAttribute('data-kx', '1');
      any = true;
    });
    return any;
  }
  function refilterNow() {
    var q = $('q'), c = $('f-city');
    if (q && q.value) q.dispatchEvent(new Event('input', { bubbles: true }));
    else if (c && c.value) c.dispatchEvent(new Event('change', { bubbles: true }));
    else {
      var b = document.querySelector('[data-k].on');
      if (b) b.click();
    }
  }

  function ui() {
    var tbl = table();
    if (!tbl || document.getElementById('dirTools')) return;
    var host = document.createElement('div');
    host.id = 'dirTools';
    host.className = 'dir-tools';
    host.innerHTML =
      '<button type="button" id="dirCsv" class="dir-btn">⬇ ' + T.csv + '</button>' +
      '<span id="dirNote" class="dir-note"></span>' +
      '<span class="dir-hint">' + T.note + '</span>';
    var anchor = tbl.parentNode;
    anchor.insertBefore(host, tbl);
    document.getElementById('dirCsv').addEventListener('click', csv);
    var st = document.createElement('style');
    st.textContent = [
      '.dir-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0 6px}',
      '.dir-btn{font:inherit;font-size:13px;font-weight:700;border:1px solid var(--line,#d9dbe3);background:var(--card,#fff);color:inherit;border-radius:999px;padding:8px 14px;cursor:pointer}',
      '.dir-btn:hover{border-color:var(--accent,#1f4fff)}',
      '.dir-note{font-size:12.5px;font-weight:700;color:var(--accent,#1f4fff)}',
      '.dir-hint{font-size:11.5px;color:var(--ink-3,#777);line-height:1.5}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function hook() {
    ['q', 'f-city', 'f-spec'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener(id === 'q' ? 'input' : 'change', function () { setTimeout(syncUrl, 60); });
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-k]') : null;
      if (b) setTimeout(syncUrl, 60);
      var more = e.target.closest ? e.target.closest('#moreRows, #more') : null;
      if (more) setTimeout(syncUrl, 800);
    }, true);
  }

  function restore(n) {
    restoring = true;
    if (readUrl()) { restoring = false; setTimeout(syncUrl, 700); return; }
    if (n < 24) { setTimeout(function () { restore(n + 1); }, 500); return; }
    restoring = false;
  }
  function boot() {
    if (!table()) { setTimeout(boot, 400); return; }
    ui();
    hook();
    fixKinds();
    var tb = document.querySelector('table.dt tbody');
    if (tb && window.MutationObserver) {
      new MutationObserver(function () {
        if (fixKinds()) { clearTimeout(boot._t); boot._t = setTimeout(refilterNow, 120); }
      }).observe(tb, { childList: true });
    }
    restore(0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
