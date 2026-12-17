// PointOtter homepage: scroll effects, the savings calculator, the How it works demo and the waitlist form.
(function () {
  'use strict';

  var ACCENT = '#F0E54A';
  var INK = '#111111';
  var cfg = window.POINTOTTER_CONFIG || {};
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(id) { return document.getElementById(id); }
  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function setPill(btn, on) {
    btn.style.background = on ? INK : '#FFFFFF';
    btn.style.color = on ? ACCENT : INK;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function replay(el, show) {
    // Hiding then showing an element restarts its pop-in animation.
    el.hidden = true;
    if (show) setTimeout(function () { el.hidden = false; }, 40);
  }

  // ---------- Support email (footer "Contact us") ----------
  var email = String(cfg.supportEmail || '').trim();
  document.querySelectorAll('[data-support-link]').forEach(function (a) {
    if (email) { a.href = 'mailto:' + email; a.hidden = false; }
  });

  // ---------- Hero: the otter's card changes every few seconds ----------
  var HERO = [
    { store: 'FreshBasket', card: 'Grocery Card', rate: '6%', color: '#4FAF8E' },
    { store: 'Noodle Nook', card: 'Dining Card', rate: '4%', color: '#F28B66' },
    { store: 'SkyHop Air', card: 'Travel Card', rate: '3x', color: '#C9B8F5' },
    { store: 'Threadline', card: 'Everyday Card', rate: '2%', color: '#7FB8E6' }
  ];
  var heroIdx = 0;
  if (!reduceMotion) {
    setInterval(function () {
      heroIdx = (heroIdx + 1) % HERO.length;
      var h = HERO[heroIdx];
      $('po-hcard').setAttribute('fill', h.color);
      $('po-hrate1').textContent = h.rate;
      $('po-hrate2').textContent = h.rate;
      $('po-hstore').textContent = h.store;
      $('po-hcardname').textContent = h.card;
    }, 2800);
  }

  // ---------- Scroll: progress line, swimming otter, cash bills, hero water ----------
  var root = $('po-root');
  var wave = $('po-wave');
  var prog = $('po-prog');
  var swimmer = $('po-swimmer');
  var SECTIONS = ['money', 'demo', 'privacy', 'compare', 'faq', 'get'];
  var bills = [];
  var billKey = '';
  var collected = 0;
  var ticking = false;

  function placeBills(points) {
    var key = points.map(function (p) { return p.toFixed(4); }).join(',');
    if (key === billKey) return;
    billKey = key;
    bills.forEach(function (b) { b.el.remove(); });
    bills = points.map(function (p) {
      var el = document.createElement('span');
      var q = p * 100;
      el.textContent = '$';
      el.style.cssText = 'position:absolute;top:-6px;left:calc(' + q.toFixed(2) + '% - ' + (q * 0.44).toFixed(1) + 'px + 22px);' +
        'width:18px;height:11px;box-sizing:border-box;border-radius:2px;background:#D9CD35;border:1px solid #11111140;' +
        'display:grid;place-items:center;font-family:Nunito,sans-serif;font-size:8px;font-weight:700;line-height:1;color:#6B6318';
      wave.insertBefore(el, swimmer);
      return { el: el, p: p };
    });
  }

  function measure() {
    ticking = false;
    var vh = window.innerHeight || 800;
    var rr = root.getBoundingClientRect();
    var room = Math.max(1, rr.height - vh);
    var points = SECTIONS.map(function (id) {
      var el = $(id);
      if (!el) return null;
      var off = el.getBoundingClientRect().top - rr.top;
      return Math.max(0.02, Math.min(1, (off - 80) / room));
    }).filter(function (x) { return x !== null; });
    placeBills(points);

    var y = Math.max(0, -rr.top);
    var p = Math.min(1, y / room);
    var pct = p * 100;
    prog.setAttribute('width', pct.toFixed(2) + '%');
    swimmer.style.left = 'calc(' + pct.toFixed(2) + '% - ' + (pct * 0.44).toFixed(1) + 'px)';

    var got = 0;
    bills.forEach(function (b) {
      var isGot = p >= b.p - 0.001;
      if (isGot) got++;
      b.el.classList.toggle('got', isGot);
    });
    if (got > collected) {
      swimmer.classList.remove('hop');
      void swimmer.getBoundingClientRect();
      swimmer.classList.add('hop');
    }
    collected = got;

    var py = Math.min(y, 1000);
    $('po-wback').style.transform = 'translateX(' + (-py * 0.12).toFixed(1) + 'px)';
    $('po-wfront').style.transform = 'translateX(' + (py * 0.2).toFixed(1) + 'px)';
    $('po-lift').style.transform = 'translateY(' + (py * 0.07).toFixed(1) + 'px)';
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(measure); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
  measure();

  // ---------- Savings calculator ----------
  var CATS = [
    { lower: 'groceries', rate: 6, card: 'A 6% grocery card' },
    { lower: 'dining', rate: 4, card: 'A 4% dining card' },
    { lower: 'gas', rate: 3, card: 'A 3% gas card' }
  ];
  var catIdx = 0;
  var range = $('po-spend');
  var catBtns = document.querySelectorAll('[data-cat]');
  function calc() {
    var c = CATS[catIdx];
    var spend = Number(range.value) || 0;
    var yr = spend * 12;
    var base = yr * 0.01;
    var best = yr * c.rate / 100;
    document.querySelectorAll('.po-catlower').forEach(function (el) { el.textContent = c.lower; });
    $('po-spendfmt').textContent = fmt(spend);
    $('po-base').textContent = fmt(base);
    $('po-best').textContent = fmt(best);
    $('po-extra').textContent = fmt(best - base);
    $('po-catcard').textContent = c.card;
    $('po-basebar').style.width = (best > 0 ? (100 * base / best) : 0).toFixed(1) + '%';
    catBtns.forEach(function (b) { setPill(b, Number(b.getAttribute('data-cat')) === catIdx); });
  }
  catBtns.forEach(function (b) {
    b.addEventListener('click', function () { catIdx = Number(b.getAttribute('data-cat')); calc(); });
  });
  range.addEventListener('input', calc);
  calc();

  // ---------- How it works demo ----------
  var STORES = [
    { url: 'freshbasket.com/checkout', store: 'freshbasket', badge: '6%', pop: true, color: '#4FAF8E', head: 'Earn 6% cash back with Grocery Card', cents: '6¢ per $1', note: '6% on up to $6,000 a year ·', act: 'Reached it?', total: '$84.20' },
    { url: 'megamart.com/cart', store: 'MEGAMART', badge: '2%', pop: true, color: '#7FB8E6', head: 'Earn 2% cash back with Everyday Card', cents: '2¢ per $1', note: 'MegaMart counts as a superstore, not a grocery store, so your Grocery Card earns 1% here.', act: '', total: '$126.45' },
    { url: 'noodlenook.com/order', store: 'Noodle Nook', badge: '4%', pop: true, color: '#F28B66', head: 'Earn 4% cash back with Dining Card', cents: '4¢ per $1', note: 'Your Quarterly Card earns 5% here once activated.', act: 'Activate →', total: '$38.70' },
    { url: 'threadline.com/checkout', store: 'threadline', badge: '2%', pop: false, color: '#7FB8E6', head: '', cents: '', note: '', act: '', total: '$59.00' }
  ];
  var step = 0;
  var storeIdx = 0;
  var stepBtns = document.querySelectorAll('[data-step]');
  var storeBtns = document.querySelectorAll('[data-store]');
  function demo() {
    var s = STORES[storeIdx];
    var isCards = step === 0, isShop = step === 1, isPay = step === 2;
    stepBtns.forEach(function (b) { setPill(b, Number(b.getAttribute('data-step')) === step); });
    storeBtns.forEach(function (b) { setPill(b, isPay && Number(b.getAttribute('data-store')) === storeIdx); });
    $('po-url').textContent = isCards ? 'PointOtter: My cards' : (isShop ? 'freshbasket.com/fruit' : s.url);
    var badge = $('po-badge');
    badge.hidden = isCards;
    badge.textContent = isShop ? '6%' : s.badge;
    $('po-page').style.background = isCards ? '#FFFDF2' : '#F6F4EC';
    replay($('po-v0'), isCards);
    replay($('po-v1'), isShop);
    $('po-v2').hidden = !isPay;
    $('po-chips').hidden = !isPay;
    $('po-st-store').textContent = s.store;
    $('po-st-total').textContent = s.total;
    $('po-st-color').style.background = s.color;
    $('po-st-head').textContent = s.head;
    $('po-st-cents').textContent = s.cents;
    $('po-st-badge').textContent = s.badge;
    $('po-st-note').textContent = s.note;
    var act = $('po-st-act');
    act.textContent = s.act;
    act.hidden = !s.act;
    replay($('po-pop'), isPay && s.pop);
    replay($('po-quiet'), isPay && !s.pop);
  }
  stepBtns.forEach(function (b) {
    b.addEventListener('click', function () { step = Number(b.getAttribute('data-step')); demo(); });
  });
  storeBtns.forEach(function (b) {
    b.addEventListener('click', function () { storeIdx = Number(b.getAttribute('data-store')); step = 2; demo(); });
  });
  demo();

  // ---------- Waitlist ----------
  var form = $('po-wl-form');
  var input = $('po-email');
  var errEl = $('po-wl-error');
  var btn = $('po-wl-btn');
  function showError(msg) {
    errEl.textContent = msg;
    errEl.hidden = !msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  input.addEventListener('input', function () { showError(''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = String(input.value || '').trim();
    if (!v) { showError('Enter your email address first.'); input.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { showError('That email looks off. Check it and try again.'); input.focus(); return; }
    var url = String(cfg.waitlistUrl || '').trim();
    if (!url) { showError('The waitlist opens very soon. Please check back in a day or two.'); return; }

    var data = new FormData();
    data.append('email', v);
    var isFormspree = /formspree\.io/i.test(url);
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Joining…';
    var request = isFormspree
      ? fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then(function (r) { return r.ok; })
      : fetch(url, { method: 'POST', body: data, mode: 'no-cors' }).then(function () { return true; });
    request.catch(function () { return false; }).then(function (ok) {
      btn.disabled = false;
      btn.textContent = label;
      if (!ok) { showError('Something went wrong. Please try again in a minute.'); return; }
      $('po-wl-email').textContent = v;
      if (/buttondown/i.test(url)) {
        $('po-wl-email').parentNode.appendChild(document.createTextNode(' Check your inbox to confirm.'));
      }
      $('po-wl-wrap').hidden = true;
      $('po-wl-done').hidden = false;
    });
  });
})();
