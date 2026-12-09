/* Fairbanks Family Dentistry (Dr. Brian E. Yamamoto) demo — vanilla JS */
(function () {
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function parse(v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function akNow() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Anchorage' })); }
  function lbl(t) { var h = Math.floor(t / 60), m = t % 60; return (h % 12 || 12) + ':' + pad(m) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  /* Office hours: Monday – Thursday, 8:00 AM – 5:00 PM. Occasional Fridays by appointment (8–5). */
  var HOURS = { 1: [480, 1020], 2: [480, 1020], 3: [480, 1020], 4: [480, 1020], 5: [480, 1020] };
  function isFri(dt) { return dt.getDay() === 5; }
  function slotsFor(dt) { var h = HOURS[dt.getDay()]; if (!h) return []; var out = [], now = akNow(), today = iso(dt) === iso(now), nm = now.getHours() * 60 + now.getMinutes() + 60;
    for (var t = h[0]; t <= h[1] - 60; t += 30) { if (today && t <= nm) continue; out.push(t); } return out; }
  function today0() { var t = akNow(); t.setHours(0, 0, 0, 0); return t; }
  function bookable(dt) { var t = today0(), mx = new Date(t); mx.setDate(mx.getDate() + 90); return dt >= t && dt <= mx && slotsFor(dt).length > 0; }
  function nice(dt, y) { return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: y ? 'numeric' : undefined }); }

  /* Header / menu / back-to-top */
  var hdr = $('#hdr'), top = $('#totop');
  function onScroll() { if (hdr) hdr.classList.toggle('is-solid', scrollY > 40); if (top) top.classList.toggle('is-on', scrollY > 700); var p = $('#progress'); if (p) p.style.transform = 'scaleX(' + (scrollY / Math.max(1, root.scrollHeight - innerHeight)) + ')'; }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (top) top.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  var menu = $('#menu');
  $$('[data-menu]').forEach(function (b) { b.addEventListener('click', function () { var o = !menu.classList.contains('is-open'); menu.classList.toggle('is-open', o); $$('[data-menu]').forEach(function (x) { x.setAttribute('aria-expanded', o); }); d.body.style.overflow = o ? 'hidden' : ''; }); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('is-open'); d.body.style.overflow = ''; }); });

  /* Reveal + counters */
  function count(el) { var to = parseFloat(el.getAttribute('data-count')), t0 = performance.now(); if (reduce) { el.textContent = to; return; }
    (function tick(t) { var k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); if (e.target.hasAttribute('data-count')) count(e.target); }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('[data-reveal],[data-count]').forEach(function (el) { io ? io.observe(el) : (el.classList.add('in'), el.hasAttribute('data-count') && count(el)); });

  /* Open status */
  function status() { var n = akNow(), w = n.getDay(), m = n.getHours() * 60 + n.getMinutes(), h = HOURS[w], open = h && m >= h[0] && m < h[1], txt;
    if (w === 5) { open = false; txt = 'Fridays by appointment · opens Monday 8 AM'; }
    else if (open) txt = 'Open now · until 5:00 PM'; else if (h && m < h[0]) txt = 'Opens today at 8:00 AM'; else txt = 'Closed · opens ' + (w === 4 || w === 6 ? 'Monday' : w === 0 ? 'tomorrow' : 'tomorrow') + ' at 8:00 AM';
    $$('[data-open]').forEach(function (el) { $('[data-open-text]', el).textContent = txt; el.classList.toggle('is-open', !!open); });
    $$('[data-day-row]').forEach(function (r) { r.classList.toggle('is-today', +r.getAttribute('data-day-row') === w); }); }
  status(); setInterval(status, 30000);

  /* Sliders (hero + testimonials) */
  $$('[data-slider]').forEach(function (s) {
    var slides = $$('[data-slide]', s), dots = $$('[data-sdot]', s), i = 0, timer, ms = +s.getAttribute('data-slider') || 6000;
    function go(n) { i = (n + slides.length) % slides.length; slides.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-hidden', k !== i); }); dots.forEach(function (x, k) { x.setAttribute('aria-current', k === i); }); }
    function play() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, ms); }
    dots.forEach(function (x, k) { x.addEventListener('click', function () { go(k); play(); }); });
    var p = $('[data-sprev]', s), n = $('[data-snext]', s); if (p) p.addEventListener('click', function () { go(i - 1); play(); }); if (n) n.addEventListener('click', function () { go(i + 1); play(); });
    s.addEventListener('mouseenter', function () { clearInterval(timer); }); s.addEventListener('mouseleave', play);
    go(0); play();
  });

  /* FAQ */
  $$('[data-faq]').forEach(function (g) { $$('details', g).forEach(function (dt) { dt.addEventListener('toggle', function () { if (dt.open) $$('details', g).forEach(function (o) { if (o !== dt) o.open = false; }); }); }); });

  /* Appointment forms: date (chips and/or date input) + time (select) */
  $$('form[data-appt]').forEach(function (form) {
    var date = $('input[name="date"]', form), time = $('select[name="time"]', form), chips = $('[data-chips]', form), hint = $('[data-hint]', form), errBox = $('[data-err]', form);
    var t0 = today0(), mx = new Date(t0); mx.setDate(mx.getDate() + 90); date.min = iso(t0); date.max = iso(mx);
    var last = null;
    function fillTimes() {
      var key = date.value || 'none'; if (key === last) return; last = key; var keep = time.value;
      time.innerHTML = '';
      if (!date.value || !bookable(parse(date.value))) { time.innerHTML = '<option value="">Pick a day first</option>'; time.disabled = true; return; }
      time.disabled = false; time.insertAdjacentHTML('beforeend', '<option value="">Select a time</option>');
      var s = slotsFor(parse(date.value));
      [['Morning', s.filter(function (t) { return t < 720; })], ['Afternoon', s.filter(function (t) { return t >= 720; })]].forEach(function (g) {
        if (!g[1].length) return; var og = d.createElement('optgroup'); og.label = g[0];
        g[1].forEach(function (t) { var o = d.createElement('option'); o.value = o.textContent = lbl(t); og.appendChild(o); }); time.appendChild(og); });
      if (keep) time.value = keep; if (time.selectedIndex < 0) time.selectedIndex = 0;
    }
    function check() {
      if (!date.value) { date.setCustomValidity(''); if (hint) { hint.textContent = 'Monday – Thursday · 8:00 AM – 5:00 PM · occasional Fridays by appointment'; hint.classList.remove('is-error'); } fillTimes(); syncChips(); return; }
      var ok = bookable(parse(date.value));
      date.setCustomValidity(ok ? '' : 'Closed that day — we are open Monday to Thursday, with occasional Fridays.');
      if (hint) { hint.textContent = !ok ? 'Closed on weekends. Please choose Monday – Thursday (or request a Friday).' : (isFri(parse(date.value)) ? nice(parse(date.value)) + ' · Fridays are occasional, by appointment — we will confirm availability.' : nice(parse(date.value)) + ' · 8:00 AM – 5:00 PM'); hint.classList.toggle('is-error', !ok); hint.classList.toggle('is-warn', ok && isFri(parse(date.value))); }
      fillTimes(); syncChips();
    }
    function syncChips() { if (chips) $$('.dchip', chips).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-date') === date.value); }); }
    if (chips) { var c = new Date(t0), n = 0; for (var i = 0; i < 40 && n < (+chips.getAttribute('data-chips') || 8); i++) { if (bookable(c)) { var k = iso(c), b = d.createElement('button'); b.type = 'button'; b.className = 'dchip'; b.setAttribute('data-date', k);
        b.innerHTML = '<span class="block text-[10px] font-bold uppercase tracking-widest opacity-70">' + c.toLocaleDateString('en-US', { weekday: 'short' }) + '</span><span class="block font-head text-2xl font-bold leading-tight">' + c.getDate() + '</span><span class="block text-[10px] opacity-70">' + (isFri(c) ? 'by appt' : c.toLocaleDateString('en-US', { month: 'short' })) + '</span>'; if (isFri(c)) b.classList.add('is-fri');
        b.addEventListener('click', (function (kk) { return function () { date.value = kk; check(); err(''); }; })(k)); chips.appendChild(b); n++; } c.setDate(c.getDate() + 1); } }
    date.addEventListener('change', function () { check(); err(''); }); date.addEventListener('input', check);
    time.addEventListener('change', function () { err(''); });
    function err(t) { if (!errBox) return; errBox.textContent = t; errBox.hidden = !t; }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); check();
      if (!date.value) { err('Please choose a day.'); date.focus(); return; }
      if (!date.checkValidity()) { err(date.validationMessage); date.focus(); return; }
      if (!time.value) { err('Please choose a time.'); time.focus(); return; }
      if (!form.reportValidity()) return; err('');
      if (form.hasAttribute('data-handoff')) { location.href = 'contact.html?date=' + date.value + '&time=' + encodeURIComponent(time.value) + '#book'; return; }
      var note = $('[data-done]', form); $('[data-done-when]', note).textContent = nice(parse(date.value), true) + ' at ' + time.value + (isFri(parse(date.value)) ? ' (Friday — subject to availability)' : ''); note.hidden = false; note.focus();
    });
    var q = new URLSearchParams(location.search); if (q.get('date')) { date.value = q.get('date'); check(); if (q.get('time')) { time.value = q.get('time'); } } else check();
    if (q.get('service')) { var s = $('select[name="service"]', form); if (s) $$('option', s).forEach(function (o) { if (o.getAttribute('data-key') === q.get('service')) o.selected = true; }); }
  });
  /* Star field for aurora sections */
  $$('[data-stars]').forEach(function (box) { var n = +box.getAttribute('data-stars') || 60, h = '';
    for (var i = 0; i < n; i++) { var sz = Math.random() < .85 ? 1 : 2; h += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:-' + (Math.random() * 4).toFixed(2) + 's;animation-duration:' + (2.5 + Math.random() * 3).toFixed(2) + 's"></i>'; }
    box.innerHTML = h; });
  /* Pointer-follow glow */
  $$('[data-glow]').forEach(function (el) { el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
