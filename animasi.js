/* Portofolio Alamsyah - lapisan animasi
   Partikel klik, jendela muncul ala Win98, jendela bisa ditarik,
   teks berketik, dan angka berhitung. Progres gulir dijalankan CSS
   (animation-timeline) di browser yang mendukung.
   Semua efek berhenti di mode tenang (menu Start > Efek animasi)
   atau kalau sistem meminta gerak dikurangi. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var body = document.body;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return mqReduce.matches; };
  var calm = function () { return reduced() || root.classList.contains('is-calm'); };
  var isDark = function () { return root.getAttribute('data-theme') === 'dark'; };
  var toast = function (m) { if (window.portoToast) window.portoToast(m); };

  function whenReady(fn) {
    if (body.classList.contains('is-ready')) { fn(); return; }
    var mo = new MutationObserver(function () {
      if (body.classList.contains('is-ready')) { mo.disconnect(); fn(); }
    });
    mo.observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  /* =========================================================
     Saklar efek animasi (menu Start)
     ========================================================= */
  function syncMotion() {
    var on = !root.classList.contains('is-calm');
    $$('.js-motion').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
  }
  $$('.js-motion').forEach(function (b) {
    b.addEventListener('click', function () {
      var off = root.classList.toggle('is-calm');
      try { localStorage.setItem('motion', off ? 'off' : 'on'); } catch (e) {}
      syncMotion();
      var sm = $('#startMenu'), sb = $('#startBtn');
      if (sm && !sm.hidden) { sm.hidden = true; if (sb) { sb.setAttribute('aria-expanded', 'false'); sb.focus(); } }
      if (off) { revealAll(); parts.length = 0; }
      toast(off ? 'Efek animasi dimatikan.' : 'Efek animasi dinyalakan.');
    });
  });
  syncMotion();

  /* =========================================================
     Progres gulir di atas taskbar: cadangan untuk browser tanpa
     animation-timeline (dan untuk "kurangi gerakan")
     ========================================================= */
  var taskbar = $('.taskbar');
  if (taskbar && (reduced() || !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')))) {
    var meterQueued = false;
    var meter = function () {
      meterQueued = false;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      taskbar.style.setProperty('--scroll', Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
    };
    var queueMeter = function () { if (!meterQueued) { meterQueued = true; requestAnimationFrame(meter); } };
    window.addEventListener('scroll', queueMeter, { passive: true });
    window.addEventListener('resize', queueMeter);
    queueMeter();
  }

  // Selama menggulir langit diam, lalu berjalan lagi 160 ms setelah berhenti.
  var scrolling = false, scrollEnd = 0;
  window.addEventListener('scroll', function () {
    if (!scrolling) { scrolling = true; if (window.portoHoldSky) window.portoHoldSky('scroll', true); }
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(function () { scrolling = false; if (window.portoHoldSky) window.portoHoldSky('scroll', false); }, 160);
  }, { passive: true });

  /* =========================================================
     Partikel: ledakan kecil saat klik. Kanvas dibuat saat pertama
     dibutuhkan dan dilepas lagi setelah partikelnya habis.
     ========================================================= */
  var cv = null, cx = null, W = 0, H = 0, parts = [], looping = false, lastT = 0, dropTimer = 0;

  function openCanvas() {
    clearTimeout(dropTimer);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'fx-canvas';
      cv.setAttribute('aria-hidden', 'true');
      cx = cv.getContext('2d');
    }
    if (W !== window.innerWidth || H !== window.innerHeight) {
      W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; // resolusi 1x cukup untuk partikel kecil
    }
    var host = $$('dialog[open]').pop() || body; // tampil di atas dialog yang terbuka
    if (cv.parentNode !== host) host.appendChild(cv);
  }
  function closeCanvas() {
    dropTimer = setTimeout(function () { if (cv && cv.parentNode && !parts.length) cv.parentNode.removeChild(cv); }, 600);
  }

  function colors() {
    return isDark()
      ? ['#46bff2', '#ffffff', '#ffe27a', '#b9a3ff', '#ff8fc4', '#7ef0b0']
      : ['#1a9fdc', '#ffffff', '#ffd23f', '#ff6fa8', '#45d07a', '#2457d6'];
  }
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  function burst(x, y, strong) {
    var c = colors();
    parts.push({ k: 'ring', x: x, y: y, life: 0, max: strong ? 520 : 420, R: strong ? 44 : 26, c: isDark() ? '#9fe3ff' : '#ffffff' });
    if (strong) parts.push({ k: 'ring', x: x, y: y, life: -70, max: 560, R: 64, c: c[0] });
    var n = strong ? 14 : 6;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + rand(-0.3, 0.3);
      var sp = strong ? rand(2.2, 5.2) : rand(1.4, 3);
      parts.push({
        k: Math.random() < 0.6 ? 'px' : 'spark',
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (strong ? 1.6 : 0.6),
        s: strong ? rand(3, 6) : rand(2, 4), c: pick(c), life: 0, max: rand(520, 900),
        rot: rand(0, 6.28), vr: rand(-0.2, 0.2), g: 0.14
      });
    }
    if (strong) {
      for (var b = 0; b < 4; b++) {
        parts.push({ k: 'bub', x: x + rand(-10, 10), y: y + rand(-6, 6), vx: rand(-0.6, 0.6), vy: rand(-1.8, -0.8), s: rand(4, 9), life: 0, max: rand(900, 1400), g: -0.01 });
      }
    }
    if (parts.length > 400) parts.splice(0, parts.length - 400);
    run();
  }
  function run() {
    openCanvas();
    if (looping) return;
    looping = true; lastT = 0;
    requestAnimationFrame(loop);
  }
  function star(x, y, r) {
    cx.beginPath();
    cx.moveTo(x, y - r);
    cx.quadraticCurveTo(x, y, x + r, y);
    cx.quadraticCurveTo(x, y, x, y + r);
    cx.quadraticCurveTo(x, y, x - r, y);
    cx.quadraticCurveTo(x, y, x, y - r);
    cx.fill();
  }
  function loop(t) {
    var dt = lastT ? Math.min(40, t - lastT) : 16.7;
    lastT = t;
    var f = dt / 16.7;
    cx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      if (p.life < 0) continue;
      var k = p.life / p.max, fade = 1 - k;
      if (p.k === 'ring') {
        var e = 1 - Math.pow(1 - k, 3);
        cx.globalAlpha = fade * 0.9;
        cx.strokeStyle = p.c; cx.lineWidth = 2.5 * fade + 0.5;
        cx.beginPath(); cx.arc(p.x, p.y, 3 + e * p.R, 0, 6.2832); cx.stroke();
        continue;
      }
      p.vy += p.g * f; p.vx *= Math.pow(0.985, f);
      p.x += p.vx * f; p.y += p.vy * f; p.rot += p.vr * f;
      if (p.k === 'px') {
        var s = Math.max(1, Math.round(p.s * (0.4 + fade * 0.6)));
        var px = Math.round(p.x), py = Math.round(p.y);
        cx.globalAlpha = Math.min(1, fade * 1.4);
        cx.fillStyle = 'rgba(8, 20, 50, .35)'; cx.fillRect(px + 1, py + 1, s, s);
        cx.fillStyle = p.c; cx.fillRect(px, py, s, s);
      } else if (p.k === 'spark') {
        cx.globalAlpha = Math.min(1, fade * 1.3);
        cx.fillStyle = p.c;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        star(0, 0, p.s * (0.5 + fade * 0.6));
        cx.restore();
      } else if (p.k === 'bub') {
        var r = p.s * (0.8 + k * 0.5);
        cx.globalAlpha = fade * 0.9;
        cx.fillStyle = 'rgba(170, 225, 255, .18)';
        cx.strokeStyle = 'rgba(255, 255, 255, .9)'; cx.lineWidth = 1.2;
        cx.beginPath(); cx.arc(p.x, p.y, r, 0, 6.2832); cx.fill(); cx.stroke();
        cx.fillStyle = 'rgba(255, 255, 255, .95)';
        cx.beginPath(); cx.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.28, 0, 6.2832); cx.fill();
      }
    }
    cx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop);
    else { looping = false; cx.clearRect(0, 0, W, H); closeCanvas(); }
  }

  var NO_FX = '#paintCanvas, input[type="range"], video, .game-stage';
  var INTERACTIVE = 'a, button, [role="button"], summary, label, .folder, .card, .cert';
  var lastPointer = 'mouse';
  document.addEventListener('pointerdown', function (e) {
    lastPointer = e.pointerType;
    if (calm() || e.pointerType === 'touch' || e.button !== 0) return;
    if (!e.target.closest || e.target.closest(NO_FX)) return;
    burst(e.clientX, e.clientY, !!e.target.closest(INTERACTIVE));
  }, { passive: true });
  document.addEventListener('click', function (e) {
    if (lastPointer !== 'touch' || calm() || (!e.clientX && !e.clientY)) return;
    if (!e.target.closest || e.target.closest(NO_FX)) return;
    burst(e.clientX, e.clientY, !!e.target.closest(INTERACTIVE));
  });

  /* =========================================================
     Urutan muncul (stagger) untuk isi jendela, folder, dan menu
     ========================================================= */
  function number(list) { list.forEach(function (el, i) { el.style.setProperty('--n', i); }); }
  $$('main .win').forEach(function (win) {
    var items = $$('.skills-grid .groupbox, .channel, .notepad-text > *, .win-body > .groupbox, .game-help .btn', win);
    items.forEach(function (el) { el.classList.add('stagger'); });
    number(items);
  });
  $$('.folder-grid').forEach(function (g) { number($$('.folder', g)); });
  var byKey = {};
  $$('.cert[data-cat]').forEach(function (el) {
    var key = el.dataset.cat;
    byKey[key] = (byKey[key] || 0);
    el.style.setProperty('--n', byKey[key]++);
  });
  $$('.proj-doc').forEach(function (doc) {
    var items = $$('.proj-head, .proj-cols > *, .proj-split > *', doc);
    items.forEach(function (el) { el.classList.add('stagger-doc'); });
    number(items);
  });
  var startMenu = $('#startMenu');
  if (startMenu) number($$('.start-item', startMenu));

  /* =========================================================
     Muncul saat digulir. Jendela: bilah judul terbang dari
     tombol taskbar ke posisinya, lalu jendela terbuka.
     ========================================================= */
  var revealIO = null;

  function splitWords(h) {
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'split-w'; s.style.setProperty('--w', i); s.textContent = w;
      h.appendChild(s);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
  }

  function sourceRect(win) {
    var sec = win.closest('section[id]');
    var link = sec ? $('#taskLinks a[href$="#' + sec.id + '"]') : null;
    var el = link && link.offsetParent !== null ? link : $('#startBtn');
    if (!el) return null;
    var r = el.getBoundingClientRect();
    return r.width ? r : null;
  }
  function flyIn(win, done) {
    var bar = $('.win-bar', win), from = sourceRect(win);
    if (!bar || !from || !Element.prototype.animate) { done(); return; }
    var to = bar.getBoundingClientRect();
    if (to.bottom < 0 || to.top > window.innerHeight || !to.width) { done(); return; }
    var fly = document.createElement('div');
    fly.className = 'fly-bar';
    fly.style.width = to.width + 'px';
    fly.style.height = to.height + 'px';
    body.appendChild(fly);
    var place = function (r) { return 'translate(' + r.left + 'px,' + r.top + 'px) scale(' + (r.width / to.width) + ',' + (r.height / to.height) + ')'; };
    var a = fly.animate([{ transform: place(from), opacity: 0.85 }, { transform: place(to), opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'forwards' });
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      done();
      var out = fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      out.onfinish = function () { fly.remove(); };
      setTimeout(function () { if (fly.parentNode) fly.remove(); }, 400);
    };
    a.onfinish = finish;
    setTimeout(finish, 700);
  }

  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
  }
  function revealAll() {
    if (revealIO) { revealIO.disconnect(); revealIO = null; }
    $$('.rv:not(.is-in)').forEach(function (el) { el.classList.remove('rv'); });
  }

  function prepReveal() {
    if (calm() || !('IntersectionObserver' in window)) return;
    var targets = $$('main .block-head, main .win, main .sheet-list > .groupbox, main .contact-copy > p').filter(function (el) {
      if (el.closest('.hero')) return false;
      if (el.id === 'projWin') return false; // setinggi beberapa layar: menganimasikannya utuh membuat gulir tersentak
      if (el.parentElement && el.parentElement.closest('.win')) return false;
      return true;
    });
    if (!targets.length) return;
    $$('.block-head h1, .block-head h2').forEach(function (h) { if (!h.closest('.hero')) splitWords(h); });
    // Saudara yang muncul bersamaan diberi jeda berurutan.
    targets.forEach(function (el) {
      el.classList.add('rv');
      var sibs = targets.filter(function (t) { return t.parentElement === el.parentElement; });
      el.style.setProperty('--rv-delay', (sibs.indexOf(el) * 110) + 'ms');
    });

    whenReady(function () {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          revealIO.unobserve(el);
          var delay = parseFloat(el.style.getPropertyValue('--rv-delay')) || 0;
          if (el.classList.contains('win')) {
            el.style.setProperty('--rv-delay', '0ms');
            setTimeout(function () { flyIn(el, function () { show(el); }); }, delay);
          } else {
            show(el);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
      targets.forEach(function (el) { revealIO.observe(el); });
    });
  }
  prepReveal();
  window.addEventListener('beforeprint', revealAll);

  /* =========================================================
     Jendela: animasi buka setelah diciutkan, dan alamat
     folder berkedip saat berpindah tempat
     ========================================================= */
  $$('.js-roll').forEach(function (b) {
    b.addEventListener('click', function () {
      var win = b.closest('.win');
      if (!win || win.classList.contains('is-rolled')) return;
      win.classList.add('is-unrolling');
      clearTimeout(win._unroll);
      win._unroll = setTimeout(function () { win.classList.remove('is-unrolling'); }, 450);
    });
  });

  if ('MutationObserver' in window) {
    $$('.address').forEach(function (a) {
      new MutationObserver(function () {
        a.classList.remove('is-flash');
        void a.offsetWidth;
        a.classList.add('is-flash');
      }).observe(a, { childList: true, characterData: true, subtree: true });
    });
  }

  /* =========================================================
     Tarik bilah judul jendela mana pun. Saat dilepas,
     jendela memantul kembali ke tempatnya.
     ========================================================= */
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    var bar = e.target.closest ? e.target.closest('.win > .win-bar') : null;
    if (!bar || e.target.closest('button, a, input')) return;
    var win = bar.parentElement;
    if (win.classList.contains('game-alert')) return;
    var x0 = e.clientX, y0 = e.clientY, moved = false, id = e.pointerId;
    clearTimeout(win._ret);
    win.classList.remove('is-returning');
    try { bar.setPointerCapture(id); } catch (err) {}

    function move(ev) {
      var dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!moved) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        moved = true;
        win.classList.add('is-dragging');
        body.classList.add('is-dragging-win');
      }
      win.style.setProperty('--dx', dx + 'px');
      win.style.setProperty('--dy', dy + 'px');
    }
    function up() {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up);
      bar.removeEventListener('pointercancel', up);
      body.classList.remove('is-dragging-win');
      if (!moved) return;
      win.classList.remove('is-dragging');
      win.classList.add('is-returning');
      requestAnimationFrame(function () {
        win.style.setProperty('--dx', '0px');
        win.style.setProperty('--dy', '0px');
      });
      win._ret = setTimeout(function () {
        win.classList.remove('is-returning');
        win.style.removeProperty('--dx');
        win.style.removeProperty('--dy');
      }, 800);
    }
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  });

  /* =========================================================
     Hero: peran yang diketik bergantian, angka berhitung
     ========================================================= */
  var typer = $('.typer');
  if (typer && typer.dataset.words) {
    var words = typer.dataset.words.split('|');
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = words.join(', ');
    typer.parentNode.insertBefore(sr, typer);
    typer.setAttribute('aria-hidden', 'true');
    typer.textContent = words[0];

    var wi = 0, ci = words[0].length, deleting = false;
    var step = function () {
      var w = words[wi], wait;
      if (calm() || document.hidden || root.classList.contains('hero-off')) {
        if (typer.textContent !== w) typer.textContent = w; ci = w.length; deleting = false;
        setTimeout(step, 1200);
        return;
      }
      if (!deleting) {
        if (ci < w.length) { ci++; wait = 55 + Math.random() * 60; }
        else { deleting = true; wait = 1700; }
      } else {
        if (ci > 0) { ci--; wait = 28; }
        else { deleting = false; wi = (wi + 1) % words.length; wait = 280; }
      }
      typer.textContent = words[wi].slice(0, ci);
      setTimeout(step, wait);
    };
    whenReady(function () { setTimeout(step, 1800); });
  }

  var counters = $$('[data-count]');
  if (counters.length && !calm()) {
    whenReady(function () {
      setTimeout(function () {
        counters.forEach(function (el) {
          var end = Number(el.dataset.count) || 0, t0 = null;
          var tick = function (t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / 1500);
            el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(tick);
          };
          el.textContent = '0';
          requestAnimationFrame(tick);
        });
      }, 1100);
    });
  }
})();
