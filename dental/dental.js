(function () {
  var L = window.L || {}, SP = window.SP || {};
  var $ = function (id) { return document.getElementById(id); };
  var st = { cc: '', city: '', specs: [], q: '', phone: false, hours: false, shown: 0 };
  var idx = null, rows = null, names = null, cur = [], PAGE = 48;

  function norm(s) {
    return (s == null ? '' : s).toString().toLowerCase()
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\u0629/g, '\u0647')
      .replace(/[\u064B-\u0652]/g, '').replace(/[^\w\u0600-\u06FF]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function load(u) {
    return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); });
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = (s == null ? '' : s); return d.innerHTML; }
  function ccName(cc) {
    if (!idx) return cc;
    for (var i = 0; i < idx.countries.length; i++) if (idx.countries[i].cc === cc) return idx.countries[i][L.lang] || idx.countries[i].en;
    return cc;
  }

  function syncUrl() {
    var p = [];
    if (st.cc) p.push('cc=' + st.cc);
    if (st.city) p.push('city=' + encodeURIComponent(st.city));
    if (st.specs.length) p.push('spec=' + st.specs.join(','));
    if (st.q) p.push('q=' + encodeURIComponent(st.q));
    if (st.phone) p.push('phone=1');
    if (st.hours) p.push('hours=1');
    try { history.replaceState(null, '', p.length ? '?' + p.join('&') : location.pathname); } catch (e) {}
  }

  function apply() {
    if (!rows) return;
    var q = norm(st.q);
    cur = rows.filter(function (r) {
      if (st.city && r[2] !== st.city) return false;
      if (st.phone && !r[3]) return false;
      if (st.hours && !r[6] && !r[5]) return false;
      if (st.specs.length) {
        var ok = false;
        for (var i = 0; i < st.specs.length; i++) if ((r[7] || []).indexOf(st.specs[i]) > -1) { ok = true; break; }
        if (!ok) return false;
      }
      if (q && norm(r[1]).indexOf(q) < 0 && norm(r[2]).indexOf(q) < 0) return false;
      return true;
    });
    st.shown = 0;
    $('grid').innerHTML = '';
    render();
    $('empty').hidden = cur.length > 0;
    updateCount();
  }

  function updateCount() {
    var t = (L.showing || '') + ' ' + Math.min(st.shown, cur.length) + ' ' + (L.of || '') + ' ' + cur.length;
    $('count').textContent = cur.length ? t : '';
  }

  function card(r) {
    var cc = r.cc || st.cc, slug = r[0], name = r[1], city = r[2], phone = r[3], web = r[4];
    var hours = (L.lang === 'ar') ? r[5] : r[6];
    var specs = r[7] || [], tier = r[10];
    var b = '';
    if (phone) b += '<i class="b ph">' + esc(L.badge_phone) + '</i>';
    if (hours) b += '<i class="b hr">' + esc(L.badge_hours) + '</i>';
    if (web) b += '<i class="b wb">' + esc(L.badge_web) + '</i>';
    var chips = specs.map(function (k) { return '<span class="sp">' + esc(SP[k] || k) + '</span>'; }).join('');
    var link = (tier === 'a') ? '<a class="go" href="' + L.dir + cc + '/' + slug + '.html">' + esc(L.open_page) + '</a>' : '';
    var tel = phone ? '<a class="tel" dir="ltr" href="tel:' + esc(phone.replace(/[^\d+]/g, '')) + '">' + esc(phone) + '</a>' : '';
    return '<article class="dcard dres"><h3>' + (tier === 'a' ? '<a href="' + L.dir + cc + '/' + slug + '.html">' + esc(name) + '</a>' : esc(name)) + '</h3>' +
      '<p class="dmeta">' + esc(city || '') + (city ? ' · ' : '') + esc(ccName(cc)) + '</p>' +
      (chips ? '<p class="dsp">' + chips + '</p>' : '') +
      (hours ? '<p class="dhrs">' + esc(L.hours) + ': ' + esc(hours) + '</p>' : '') +
      '<p class="dbadges2">' + b + '</p>' + (tel ? '<p class="dtel">' + tel + '</p>' : '') +
      '<p class="dacts2">' + link + '</p></article>';
  }

  function render() {
    var g = $('grid'), n = 0, html = '';
    while (st.shown < cur.length && n < PAGE) { html += card(cur[st.shown]); st.shown++; n++; }
    g.insertAdjacentHTML('beforeend', html);
    $('more').hidden = st.shown >= cur.length;
    updateCount();
  }

  function globalSearch() {
    var q = norm(st.q);
    if (q.length < 2) { cur = []; $('grid').innerHTML = ''; $('empty').hidden = true; $('count').textContent = ''; return; }
    var done = function () {
      cur = names.filter(function (n) { return norm(n[1]).indexOf(q) > -1 || norm(n[3]).indexOf(q) > -1; }).slice(0, 400)
        .map(function (n) { return [n[0], n[1], n[3], '', '', '', '', n[4], 0, 0, n[5], '', n[2]]; });
      cur.forEach(function (r) { r.cc = r[12]; });
      st.shown = 0; $('grid').innerHTML = ''; render();
      $('empty').hidden = cur.length > 0;
      $('count').textContent = cur.length ? (L.showing + ' ' + Math.min(st.shown, cur.length) + ' ' + L.of + ' ' + cur.length) : '';
    };
    if (names) return done();
    load('data/names.json').then(function (j) { names = j; done(); });
  }

  function pickCountry(cc) {
    st.cc = cc; st.city = ''; st.shown = 0;
    var cs = $('city');
    cs.innerHTML = '<option value="">' + esc(L.f_city) + '</option>';
    if (!cc) { cs.disabled = true; rows = null; $('grid').innerHTML = ''; $('count').textContent = ''; $('empty').hidden = true; $('more').hidden = true; if (st.q) globalSearch(); return; }
    load('data/' + cc + '.json').then(function (d) {
      rows = d.rows.map(function (r) { r.cc = cc; return r; });
      var info = null;
      for (var i = 0; i < idx.countries.length; i++) if (idx.countries[i].cc === cc) info = idx.countries[i];
      if (info) info.cities.forEach(function (c) { cs.insertAdjacentHTML('beforeend', '<option value="' + esc(c[0]) + '">' + esc(c[0]) + ' (' + c[1] + ')</option>'); });
      cs.disabled = false;
      apply();
    });
  }

  function chips() {
    var h = '';
    Object.keys(SP).forEach(function (k) {
      h += '<button type="button" class="chip" data-k="' + k + '">' + esc(SP[k]) + '</button>';
    });
    $('chips').innerHTML = h;
    $('chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      var k = b.getAttribute('data-k');
      var i = st.specs.indexOf(k);
      if (i > -1) st.specs.splice(i, 1); else st.specs.push(k);
      b.classList.toggle('on');
      syncUrl(); st.cc ? apply() : globalSearch();
    });
  }

  function init() {
    var p = new URLSearchParams(location.search);
    st.cc = (p.get('cc') || '').toUpperCase();
    st.city = p.get('city') || '';
    st.q = p.get('q') || '';
    st.specs = (p.get('spec') || '').split(',').filter(Boolean);
    st.phone = p.get('phone') === '1'; st.hours = p.get('hours') === '1';
    if (st.q) $('q').value = st.q;
    if (st.phone) $('fp').checked = true;
    if (st.hours) $('fh').checked = true;
    chips();
    load('data/index.json').then(function (j) {
      idx = j;
      var cs = $('cc');
      idx.countries.forEach(function (c) {
        cs.insertAdjacentHTML('beforeend', '<option value="' + c.cc + '">' + esc(c[L.lang] || c.en) + ' (' + c.n + ')</option>');
      });
      cs.value = st.cc;
      cs.addEventListener('change', function () { syncUrl(); pickCountry(cs.value); });
      $('city').addEventListener('change', function () { st.city = this.value; syncUrl(); apply(); });
      $('q').addEventListener('input', function () {
        st.q = this.value; syncUrl();
        if (st.cc) { clearTimeout(window._t); window._t = setTimeout(apply, 160); } else { clearTimeout(window._t); window._t = setTimeout(globalSearch, 220); }
      });
      $('fp').addEventListener('change', function () { st.phone = this.checked; syncUrl(); st.cc ? apply() : globalSearch(); });
      $('fh').addEventListener('change', function () { st.hours = this.checked; syncUrl(); st.cc ? apply() : globalSearch(); });
      $('more').addEventListener('click', render);
      document.querySelectorAll('[data-spec]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var k = a.getAttribute('data-spec');
          if (st.specs.indexOf(k) < 0) { st.specs.push(k); }
          var b = document.querySelector('.chip[data-k="' + k + '"]'); if (b) b.classList.add('on');
          document.getElementById('dir').scrollIntoView({ behavior: 'smooth' });
          syncUrl(); st.cc ? apply() : globalSearch();
        });
      });
      if (st.cc) pickCountry(st.cc);
      else if (st.q) globalSearch();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
