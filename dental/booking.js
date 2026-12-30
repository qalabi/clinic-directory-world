/* Booking request on a facility page: service, day, hour, name, phone → one WhatsApp message.
   Nothing is stored. Every value that is not in the page's own data says so. */
(function () {
  var page = document.querySelector('.dwrap');
  if (!page) return;
  var L = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar' ? 'ar' : 'en';
  var T = {
    ar: {
      title: 'اطلب موعدًا',
      sub: 'الطلب يروح للمركز على واتساب برسالة فيها اختياراتك. لا نحفظ بياناتك.',
      service: 'الخدمة', day: 'اليوم', hour: 'الساعة', name: 'اسمك', phone: 'رقم واتساب',
      price: 'السعر', priceValue: 'يحدده المركز',
      send: 'أرسل الطلب على واتساب',
      hoursFrom: 'المواعيد المعروضة من ساعات عمل المنشأة كما هي في الصفحة.',
      hoursGeneric: 'المواعيد تُأكَّد مع المركز.',
      needName: 'اكتب اسمك.', needPhone: 'اكتب رقم واتساب.', needHour: 'اختر الساعة.',
      noWa: 'رقم واتساب غير متاح لهذه المنشأة — استخدم زر الاتصال.',
      general: 'كشف', consult: 'استشارة',
      msg: 'طلب موعد', msgService: 'الخدمة', msgDay: 'اليوم', msgHour: 'الساعة',
      msgName: 'الاسم', msgPhone: 'التليفون', msgFacility: 'المنشأة', msgAddr: 'العنوان'
    },
    en: {
      title: 'Request an appointment',
      sub: 'The request goes to the centre on WhatsApp with your choices. We store nothing.',
      service: 'Service', day: 'Day', hour: 'Time', name: 'Your name', phone: 'WhatsApp number',
      price: 'Price', priceValue: 'Set by the centre',
      send: 'Send the request on WhatsApp',
      hoursFrom: 'Times shown come from the opening hours on this page.',
      hoursGeneric: 'Times are confirmed with the centre.',
      needName: 'Enter your name.', needPhone: 'Enter your WhatsApp number.', needHour: 'Pick a time.',
      noWa: 'No WhatsApp number for this facility — use the call button.',
      general: 'Consultation visit', consult: 'Consultation',
      msg: 'Appointment request', msgService: 'Service', msgDay: 'Day', msgHour: 'Time',
      msgName: 'Name', msgPhone: 'Phone', msgFacility: 'Facility', msgAddr: 'Address'
    }
  }[L];

  function fact(label) {
    var out = '';
    var dts = page.querySelectorAll('.dfacts .f');
    for (var i = 0; i < dts.length; i++) {
      var dt = dts[i].querySelector('dt'), dd = dts[i].querySelector('dd');
      if (dt && dd && dt.textContent.trim().toLowerCase().indexOf(label.toLowerCase()) === 0) {
        out = dd.textContent.trim();
        break;
      }
    }
    return out;
  }

  var name = (page.querySelector('h1') || {}).textContent || '';
  name = name.trim();
  var hours = fact(L === 'ar' ? 'ساعات العمل' : 'Opening hours');
  var address = fact(L === 'ar' ? 'العنوان' : 'Address');

  var waHref = '';
  var wa = page.querySelector('.dactbar a.wa, a.dbtn.wa');
  if (wa) waHref = wa.getAttribute('href') || '';
  var digits = (waHref.split('wa.me/')[1] || '').split('?')[0].replace(/\D/g, '');

  var services = [];
  var sub = page.querySelector('.dsec ul.dsame');
  if (sub) {
    var bs = sub.querySelectorAll('li b');
    for (var j = 0; j < bs.length; j++) {
      var t = bs[j].textContent.trim();
      if (t && services.indexOf(t) === -1) services.push(t);
    }
  }
  services = [T.general, T.consult].concat(services);

  var slots = [];
  var m = hours.match(/(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/);
  if (m) {
    var from = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    var to = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
    if (to > from) for (var s = from; s < to; s += 60) {
      slots.push(('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2));
      if (slots.length >= 14) break;
    }
  }
  if (!slots.length) for (var h = 9; h <= 17; h++) slots.push(('0' + h).slice(-2) + ':00');

  var box = document.createElement('section');
  box.className = 'dsec dbook';
  var st = document.createElement('style');
  st.textContent = '.dbook{border:1px solid #d9e2ec;border-radius:14px;padding:16px;margin:18px 0}' +
    '.dbook h2{margin:0 0 4px}' +
    '.dbook .bsub{color:#5b6472;font-size:14px;margin:0 0 12px}' +
    '.dbook .brow{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 10px}' +
    '.dbook label{display:flex;flex-direction:column;gap:4px;font-size:14px;flex:1 1 150px;min-width:140px}' +
    '.dbook select,.dbook input{font:inherit;padding:10px;border:1px solid #c8d3e0;border-radius:10px;background:#fff;width:100%}' +
    '.dbook .bprice{font-size:14px;color:#33404f;margin:2px 0 10px}' +
    '.dbook .bnote{font-size:13px;color:#5b6472;margin:6px 0 0}' +
    '.dbook .bgo{display:inline-block;background:#0f7b6c;color:#fff;border:0;border-radius:10px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer}' +
    '.dbook .berr{color:#b3261e;font-size:14px;margin:6px 0 0}';
  document.head.appendChild(st);

  var svcOpts = services.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
  var dayOpts = '';
  var wd = new Intl.DateTimeFormat(L === 'ar' ? 'ar' : 'en-GB', { weekday: 'long' });
  var two = function (n) { return ('0' + n).slice(-2); };
  for (var d = 1; d <= 14; d++) {
    var dt = new Date(); dt.setDate(dt.getDate() + d);
    var lab = wd.format(dt) + ' ' + two(dt.getDate()) + '/' + two(dt.getMonth() + 1);
    dayOpts += '<option value="' + esc(lab) + '">' + esc(lab) + '</option>';
  }
  var hourOpts = slots.map(function (s) { return '<option>' + s + '</option>'; }).join('');

  box.innerHTML = '<h2>' + T.title + '</h2><p class="bsub">' + T.sub + '</p>' +
    '<div class="brow"><label>' + T.service + '<select class="bsvc">' + svcOpts + '</select></label>' +
    '<label>' + T.day + '<select class="bday">' + dayOpts + '</select></label>' +
    '<label>' + T.hour + '<select class="bhour">' + hourOpts + '</select></label></div>' +
    '<div class="brow"><label>' + T.name + '<input class="bname" type="text" autocomplete="name"></label>' +
    '<label>' + T.phone + '<input class="bphone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="+"></label></div>' +
    '<p class="bprice">' + T.price + ': <b>' + T.priceValue + '</b></p>' +
    '<button class="bgo" type="button">' + T.send + '</button>' +
    '<p class="bnote">' + (m ? T.hoursFrom : T.hoursGeneric) + '</p><p class="berr" hidden></p>';

  var bar = page.querySelector('.dactbar');
  if (bar && bar.parentNode) bar.parentNode.insertBefore(box, bar.nextSibling);
  else page.appendChild(box);

  box.querySelector('.bgo').addEventListener('click', function () {
    var nm = box.querySelector('.bname').value.trim();
    var ph = box.querySelector('.bphone').value.trim();
    var err = box.querySelector('.berr');
    if (!nm) { err.textContent = T.needName; err.hidden = false; return; }
    if (!ph) { err.textContent = T.needPhone; err.hidden = false; return; }
    if (!digits) { err.textContent = T.noWa; err.hidden = false; return; }
    err.hidden = true;
    var lines = [T.msg + ' — ' + name,
      T.msgService + ': ' + box.querySelector('.bsvc').value,
      T.msgDay + ': ' + box.querySelector('.bday').value,
      T.msgHour + ': ' + box.querySelector('.bhour').value,
      T.msgName + ': ' + nm,
      T.msgPhone + ': ' + ph,
      T.msgFacility + ': ' + name];
    if (address) lines.push(T.msgAddr + ': ' + address);
    window.open('https://wa.me/' + digits + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
})();
