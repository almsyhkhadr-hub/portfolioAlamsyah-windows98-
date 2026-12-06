/* Portofolio Alamsyah Khadir Ratuloly - interaksi */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var body = document.body;

  /* ---------- Langit diam saat tidak perlu bergerak ---------- */
  var skyEl = $('.sky'), skyHold = {};
  function holdSky(why, on) {
    skyHold[why] = on;
    if (skyEl) skyEl.classList.toggle('is-still', Object.keys(skyHold).some(function (k) { return skyHold[k]; }));
  }
  window.portoHoldSky = holdSky;

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }
  window.portoToast = toast;

  /* ---------- Jam & tahun ---------- */
  var clock = $('#clock');
  function tick() {
    if (!clock) return;
    var d = new Date();
    clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick(); setInterval(tick, 15000);
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Tema ---------- */
  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function syncTheme() {
    var dark = currentTheme() === 'dark';
    $$('.js-theme').forEach(function (b) { b.setAttribute('aria-pressed', String(dark)); });
    $$('.js-theme-label').forEach(function (el) { el.textContent = dark ? 'Mode terang' : 'Mode gelap'; });
    $$('.js-theme-label-short').forEach(function (el) { el.textContent = dark ? 'Terang' : 'Gelap'; });
  }
  $$('.js-theme').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      var apply = function () {
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (err) {}
        syncTheme();
      };
      closeStart();
      // Pergantian tema menyebar melingkar dari titik klik (View Transitions API).
      var calm = root.classList.contains('is-calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !calm) {
        var r = b.getBoundingClientRect();
        var x = e && e.clientX ? e.clientX : r.left + r.width / 2;
        var y = e && e.clientY ? e.clientY : r.top + r.height / 2;
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.style.setProperty('--vt-x', x + 'px');
        root.style.setProperty('--vt-y', y + 'px');
        root.style.setProperty('--vt-r', rad + 'px');
        root.classList.add('is-theming');
        var vt = document.startViewTransition(apply);
        vt.finished.then(function () { root.classList.remove('is-theming'); }, function () { root.classList.remove('is-theming'); });
      } else {
        apply();
      }
    });
  });
  syncTheme();

  /* ---------- Musik & pemutar ---------- */
  var TRACKS = [
    { title: 'DJ Bye Bye x Into You', artist: 'Musik latar', src: 'musik/dj-bye-bye-into-you.mp3', dur: 244 },
    { title: 'Sunflower (Spider-Man: Into the Spider-Verse)', artist: 'Post Malone, Swae Lee', src: 'musik/sunflower.mp3', dur: 161 },
    { title: 'Nights', artist: 'Frank Ocean', src: 'musik/nights.mp3', dur: 307 },
    { title: 'What Did I Miss?', artist: 'Drake', src: 'musik/what-did-i-miss.mp3', dur: 242 },
    { title: '20 Min', artist: 'Lil Uzi Vert', src: 'musik/20-min.mp3', dur: 220 },
    { title: 'Thinkin Bout You', artist: 'Frank Ocean', src: 'musik/thinkin-bout-you.mp3', dur: 200 },
    { title: 'Timeless', artist: 'The Weeknd, Playboi Carti', src: 'musik/timeless.mp3', dur: 256 }
  ];
  var bgm = $('#bgm');
  var idx = 0, shuffle = false, seeking = false, resumeBgm = false;
  var plList = $('#plList'), plTitle = $('#plTitle'), plArtist = $('#plArtist');
  var plCur = $('#plCur'), plDur = $('#plDur'), plSeek = $('#plSeek'), plVol = $('#plVol');
  var plPlay = $('#plPlay'), plStatus = $('#plStatus');

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  function paintRange(el) {
    var max = Number(el.max) || 1;
    el.style.setProperty('--p', (Number(el.value) / max * 100) + '%');
  }

  function syncMusic(on) {
    body.classList.toggle('is-playing', on);
    $$('.js-music[aria-pressed]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    $$('.js-music-label').forEach(function (el) { el.textContent = on ? 'Jeda musik latar' : 'Putar musik latar'; });
    $$('.js-music-sr').forEach(function (el) { el.textContent = on ? 'Musik menyala' : 'Musik mati'; });
    if (plPlay) plPlay.setAttribute('aria-label', on ? 'Jeda' : 'Putar');
  }

  function renderList() {
    if (!plList) return;
    plList.innerHTML = '';
    TRACKS.forEach(function (t, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'track'; b.dataset.i = i;
      b.innerHTML = '<span class="n"><span class="n-num">' + (i + 1) + '</span><span class="eq n-eq" aria-hidden="true"><i></i><i></i><i></i></span></span>' +
        '<span class="t"><b></b><small></small></span><span class="d">' + fmt(t.dur) + '</span>';
      b.querySelector('b').textContent = t.title;
      b.querySelector('small').textContent = t.artist;
      b.addEventListener('click', function () {
        if (i === idx && !bgm.paused) { return; }
        saveMusic(true);
        if (i === idx) { playMusic(); } else { setTrack(i, true); }
      });
      li.appendChild(b); plList.appendChild(li);
    });
  }
  function renderNow() {
    var t = TRACKS[idx];
    if (plTitle) { plTitle.textContent = t.title; plArtist.textContent = t.artist; }
    if (plDur) plDur.textContent = fmt(t.dur);
    if (plCur) plCur.textContent = '0:00';
    if (plSeek) { plSeek.value = 0; plSeek.disabled = true; paintRange(plSeek); }
    if (plStatus) plStatus.textContent = 'Lagu ' + (idx + 1) + ' dari ' + TRACKS.length;
    $$('.track', plList).forEach(function (b, i) {
      if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    var curBtn = $('.track[aria-current="true"]', plList);
    if (curBtn && player && !player.hidden) curBtn.scrollIntoView({ block: 'nearest' });
    if ('mediaSession' in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: 'Portofolio Alamsyah' });
    }
  }

  function setTrack(i, autoplay) {
    idx = (i + TRACKS.length) % TRACKS.length;
    bgm.preload = 'none';
    bgm.src = TRACKS[idx].src;
    renderNow();
    if (autoplay) playMusic();
  }
  function nextIndex() {
    if (shuffle && TRACKS.length > 1) {
      var n; do { n = Math.floor(Math.random() * TRACKS.length); } while (n === idx);
      return n;
    }
    return idx + 1;
  }
  function playMusic() {
    if (!bgm) return Promise.resolve();
    endFade();
    return bgm.play().then(function () { syncMusic(true); }).catch(function (err) {
      if (err && err.name === 'AbortError') return; // dijeda atau ganti lagu sebelum sempat berbunyi
      syncMusic(false); toast('Musik tidak bisa diputar di browser ini.');
    });
  }
  function toggleMusic() {
    if (!bgm) return;
    if (bgm.paused) { saveMusic(true); playMusic(); } else { saveMusic(false); bgm.pause(); syncMusic(false); }
  }

  /* Pilihan pengunjung: musik yang dimatikan sendiri tidak menyala otomatis di kunjungan berikutnya. */
  function musicOff() { try { return localStorage.getItem('music') === 'off'; } catch (e) { return false; } }
  function saveMusic(on) {
    try { localStorage.setItem('music', on ? 'on' : 'off'); } catch (e) {}
    if (!on) disarmMusic();
  }

  /* Volume naik pelan-pelan ke posisi penggeser (bawaan 0,5). Di iOS volume tidak bisa diatur, jadi langsung penuh. */
  var fadeTimer = null;
  function volTarget() { return plVol ? plVol.value / 100 : 0.5; }
  function endFade() {
    if (!fadeTimer) return;
    clearInterval(fadeTimer); fadeTimer = null;
    bgm.volume = volTarget();
  }
  function fadeIn() {
    var t0 = performance.now();
    clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      if (bgm.paused) { // dijeda pengunjung, oleh video karya, atau oleh browser
        endFade();
        if (!musicOff() && !resumeBgm) armMusic();
        return;
      }
      var k = Math.min((performance.now() - t0) / 1500, 1);
      bgm.volume = Math.max(0.01, volTarget() * k);
      if (k >= 1) endFade();
    }, 40);
  }

  /* Putar otomatis. Volume awal 0,01 dan bukan 0: sebagian browser mengizinkan audio
     senyap lalu menjedanya begitu terdengar, sehingga penolakannya tidak ketahuan. */
  var autoLoading = false;
  function preloadMusic() {
    if (!bgm || musicOff() || !bgm.paused) return;
    autoLoading = true;
    bgm.preload = 'auto';
    bgm.load();
  }
  function autoMusic() {
    if (!bgm || musicOff() || !bgm.paused || resumeBgm) return;
    if (document.hidden) { // dibuka di tab belakang: tunggu sampai dilihat
      document.addEventListener('visibilitychange', function shown() {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', shown);
        autoMusic();
      });
      return;
    }
    autoLoading = true;
    bgm.volume = 0.01;
    var p = bgm.play();
    if (!p) { fadeIn(); return; }
    p.then(function () { autoLoading = false; disarmMusic(); fadeIn(); }, function (err) {
      if (!fadeTimer) bgm.volume = volTarget();
      if (err && err.name === 'NotAllowedError') { syncMusic(false); armMusic(); }
    });
  }

  /* Ditolak browser: mulai pada klik, ketukan, atau tombol pertama di mana pun.
     Tombol musik, pemutar, dan video menangani dirinya sendiri. */
  var GESTURES = ['pointerdown', 'keydown', 'touchend'], armed = false;
  function armMusic() {
    if (armed) return;
    armed = true;
    GESTURES.forEach(function (g) { document.addEventListener(g, onGesture, true); });
  }
  function disarmMusic() {
    if (!armed) return;
    armed = false;
    GESTURES.forEach(function (g) { document.removeEventListener(g, onGesture, true); });
  }
  function onGesture(e) {
    var t = e.target;
    if (t && t.closest && t.closest('.js-music, #player, video')) return;
    if ($$('.proj-doc video').some(function (v) { return !v.paused && !v.muted; })) return;
    autoMusic();
  }

  if (bgm) {
    bgm.volume = 0.5;
    renderList();
    setTrack(0, false);
    $$('.js-music').forEach(function (b) {
      b.addEventListener('click', function () { toggleMusic(); closeStart(); });
    });
    plPlay.addEventListener('click', toggleMusic);
    $('#plNext').addEventListener('click', function () { setTrack(nextIndex(), !bgm.paused); });
    $('#plPrev').addEventListener('click', function () {
      if (bgm.currentTime > 3) { bgm.currentTime = 0; } else { setTrack(idx - 1, !bgm.paused); }
    });
    var shBtn = $('#plShuffle');
    shBtn.addEventListener('click', function () {
      shuffle = !shuffle;
      shBtn.setAttribute('aria-pressed', String(shuffle));
      toast(shuffle ? 'Urutan acak menyala.' : 'Urutan acak mati.');
    });

    bgm.addEventListener('play', function () { syncMusic(true); });
    bgm.addEventListener('playing', function () { autoLoading = false; disarmMusic(); });
    bgm.addEventListener('pause', function () { if (!bgm.ended) syncMusic(false); });
    bgm.addEventListener('ended', function () { setTrack(nextIndex(), true); });
    bgm.addEventListener('error', function () { syncMusic(false); if (!autoLoading) toast('Lagu tidak bisa dimuat.'); });
    bgm.addEventListener('loadedmetadata', function () {
      if (isFinite(bgm.duration)) { plDur.textContent = fmt(bgm.duration); plSeek.disabled = false; }
    });
    bgm.addEventListener('timeupdate', function () {
      if (seeking || !isFinite(bgm.duration) || !bgm.duration) return;
      plSeek.value = Math.round(bgm.currentTime / bgm.duration * 1000);
      paintRange(plSeek);
      plCur.textContent = fmt(bgm.currentTime);
      plSeek.setAttribute('aria-valuetext', fmt(bgm.currentTime) + ' dari ' + fmt(bgm.duration));
    });
    plSeek.addEventListener('input', function () {
      seeking = true; paintRange(plSeek);
      if (isFinite(bgm.duration)) plCur.textContent = fmt(plSeek.value / 1000 * bgm.duration);
    });
    plSeek.addEventListener('change', function () {
      if (isFinite(bgm.duration)) bgm.currentTime = plSeek.value / 1000 * bgm.duration;
      seeking = false;
    });
    plVol.addEventListener('input', function () { endFade(); bgm.volume = plVol.value / 100; paintRange(plVol); });
    paintRange(plVol); paintRange(plSeek);

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', function () { saveMusic(true); playMusic(); });
        navigator.mediaSession.setActionHandler('pause', function () { if (!bgm.paused) saveMusic(false); bgm.pause(); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { setTrack(idx - 1, true); });
        navigator.mediaSession.setActionHandler('nexttrack', function () { setTrack(nextIndex(), true); });
      } catch (e) {}
    }
  }
  syncMusic(false);

  /* Video karya: musik latar dijeda selama video diputar dengan suara, lalu lanjut lagi */
  $$('.proj-doc video').forEach(function (v) {
    var hush = function () {
      if (v.paused || v.muted || !bgm || bgm.paused) return;
      resumeBgm = true;
      bgm.pause();
      toast('Musik latar dijeda selama video diputar.');
    };
    var back = function () { if (resumeBgm) { resumeBgm = false; playMusic(); } };
    v.addEventListener('play', hush);
    v.addEventListener('volumechange', hush);
    v.addEventListener('pause', back);
  });

  /* Jendela pemutar */
  var player = $('#player'), playerBtn = $('#playerBtn');
  function setPlayer(open) {
    if (!player) return;
    player.hidden = !open;
    if (playerBtn) { playerBtn.setAttribute('aria-expanded', String(open)); }
    if (open) { var cur = $('.track[aria-current="true"]', plList); (plPlay || cur).focus({ preventScroll: true }); }
  }
  $$('.js-player').forEach(function (b) {
    b.addEventListener('click', function () { setPlayer(player.hidden); closeStart(); });
  });
  $$('.js-player-close').forEach(function (b) {
    b.addEventListener('click', function () { setPlayer(false); if (playerBtn) playerBtn.focus(); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && player && !player.hidden && player.contains(document.activeElement)) {
      setPlayer(false); if (playerBtn) playerBtn.focus();
    }
  });

  /* ---------- Layar pembuka: memuat 0-100% ----------
     0 -> 90% dalam 0,72 dtk, lalu menunggu huruf dan foto, lalu 100%, tahan
     150 ms, dan keluar 350 ms. Waktunya dihitung dari jam, bukan dari jumlah
     bingkai, dan dipaksa selesai pada 1,5 dtk (total paling lama 2 dtk). */
  var loader = $('#loader');
  function isCalm() { return root.classList.contains('is-calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function openSite() {
    body.classList.remove('is-locked');
    body.classList.add('is-ready');
    // Tautan dari halaman lain (misalnya index.html#project) tetap menuju bagiannya.
    var target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target && target.classList.contains('proj-doc') && window.portoOpenProject) window.portoOpenProject(target.id);
    else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    autoMusic();
    if (isCalm()) return;
    $$('.tray-btn.js-music').forEach(function (b) {
      b.classList.add('is-hint');
      setTimeout(function () { b.classList.remove('is-hint'); }, 2600);
    });
  }
  if (loader) {
    body.classList.add('is-locked');
    var lNum = $('#loaderNum'), lFill = $('#loaderFill'), lText = $('#loaderText');
    var shown = -1;
    var paintLoader = function (v) {
      var n = Math.floor(v);
      if (n !== shown) { shown = n; lNum.textContent = n; }
      lFill.style.transform = 'scaleX(' + (v / 100).toFixed(4) + ')';
    };
    var within = function (promise, ms) {
      return Promise.race([promise, new Promise(function (r) { setTimeout(r, ms); })]).catch(function () {});
    };
    var photo = $('#canvasFrame img');
    var photoReady = !photo || photo.complete ? Promise.resolve() : new Promise(function (r) { photo.addEventListener('load', r); photo.addEventListener('error', r); });
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var assets = within(Promise.all([fontsReady, photoReady]), 1250);
    assets.then(preloadMusic); // sesudah huruf dan foto, supaya tidak memperlambat layar pembuka
    var leaveLoader = function () {
      loader.classList.add('is-leaving');
      openSite();
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 380);
    };
    var finishing = false;
    var finishLoader = function () {
      if (finishing) return;
      finishing = true;
      paintLoader(100);
      lText.textContent = 'siap.';
      setTimeout(leaveLoader, 150);
    };

    if (isCalm()) {
      // Tanpa hitungan: angka langsung penuh, lalu memudar singkat.
      paintLoader(100);
      assets.then(finishLoader);
    } else {
      var assetsIn = false;
      assets.then(function () { assetsIn = true; });
      var lt0 = performance.now(), lEnd = null;
      var countUp = function () {
        if (finishing) return;
        var now = performance.now(), t = now - lt0;
        if (lEnd === null) {
          paintLoader(90 * (1 - Math.pow(1 - Math.min(t / 720, 1), 2.4)));
          if (t >= 720 && assetsIn) lEnd = now;
        } else {
          var k = Math.min((now - lEnd) / 110, 1);
          paintLoader(90 + 10 * k);
          if (k >= 1) { finishLoader(); return; }
        }
        requestAnimationFrame(countUp);
      };
      requestAnimationFrame(countUp);
      // Perangkat lambat, atau tab di latar belakang yang tidak menjalankan rAF: tetap buka.
      setTimeout(finishLoader, 1500);
    }
  } else {
    body.classList.add('is-ready');
  }

  /* ---------- Menu Start ---------- */
  var startBtn = $('#startBtn'), startMenu = $('#startMenu');
  function closeStart() {
    if (!startMenu || startMenu.hidden) return;
    startMenu.hidden = true;
    startBtn.setAttribute('aria-expanded', 'false');
  }
  function openStart() {
    startMenu.hidden = false;
    startBtn.setAttribute('aria-expanded', 'true');
    var first = $('.start-item', startMenu); if (first) first.focus();
  }
  if (startBtn) {
    startBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (startMenu.hidden) openStart(); else closeStart();
    });
    document.addEventListener('click', function (e) {
      if (!startMenu.hidden && !startMenu.contains(e.target)) closeStart();
    });
    startMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeStart();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !startMenu.hidden) { closeStart(); startBtn.focus(); }
    });
  }

  /* ---------- Ciutkan jendela ---------- */
  $$('.js-roll').forEach(function (b) {
    b.addEventListener('click', function () {
      var win = b.closest('.win');
      var rolled = win.classList.toggle('is-rolled');
      b.setAttribute('aria-expanded', String(!rolled));
    });
  });

  /* ---------- Scrollspy (hanya di beranda) ---------- */
  var navLinks = $$('#taskLinks .task-link');
  var spyTargets = ['hero', 'tentang', 'skills', 'project', 'sertifikat', 'game', 'contact']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (spyTargets.length && 'IntersectionObserver' in window) {
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
      var best = null, bestRatio = 0;
      spyTargets.forEach(function (t) { if ((visible[t.id] || 0) > bestRatio) { bestRatio = visible[t.id]; best = t.id; } });
      if (best) navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, .05, .25, .5, 1] });
    spyTargets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- Paint: foto bisa dicoret ---------- */
  var canvas = $('#paintCanvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var frame = $('#canvasFrame');
    var status = $('#paintStatus');
    var activeColorEl = $('#activeColor');
    var sizeDot = $('#sizeDot');
    var swatchWrap = $('#swatches');
    var colors = ['#000000', '#ffffff', '#808080', '#c0c0c0', '#800000', '#ff0000', '#808000', '#ffff00',
                  '#008000', '#00ff00', '#008080', '#00ffff', '#000080', '#0000ff', '#800080', '#ff00ff'];
    var color = '#ff0000';
    var tool = null;
    var tools = {
      pencil: { size: 3, label: 'Pensil' },
      brush: { size: 14, label: 'Kuas' },
      spray: { size: 34, label: 'Semprotan' },
      eraser: { size: 26, label: 'Penghapus' }
    };
    var drawing = false, last = null;

    colors.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch'; b.style.setProperty('--c', c);
      b.setAttribute('aria-label', 'Warna ' + c); b.setAttribute('aria-pressed', String(c === color));
      b.addEventListener('click', function () {
        color = c;
        $$('.swatch', swatchWrap).forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        activeColorEl.style.background = c;
        if (tool === 'eraser') selectTool('pencil');
        else if (!tool) selectTool('pencil');
      });
      swatchWrap.appendChild(b);
    });
    activeColorEl.style.background = color;

    function selectTool(name) {
      tool = name;
      $$('.tool[data-tool]').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.tool === name)); });
      frame.classList.toggle('is-idle', !name);
      frame.classList.toggle('is-drawing', !!name);
      if (name) {
        var d = Math.max(3, Math.min(34, tools[name].size / 1.6));
        sizeDot.style.setProperty('--dot', d + 'px');
        status.textContent = tools[name].label + ' aktif. Coret fotonya.';
      } else {
        status.textContent = 'Pilih alat untuk mencoret. Tanpa alat, foto bisa di-scroll.';
      }
    }
    $$('.tool[data-tool]').forEach(function (t) {
      t.addEventListener('click', function () {
        selectTool(tool === t.dataset.tool && window.matchMedia('(pointer: coarse)').matches ? null : t.dataset.tool);
      });
    });
    $('#paintClear').addEventListener('click', function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      status.textContent = 'Coretan dihapus.';
    });

    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
    }
    function stroke(a, b) {
      var t = tools[tool];
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (tool === 'spray') {
        var steps = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y) / 6);
        for (var s = 0; s < steps; s++) {
          var cx = a.x + (b.x - a.x) * (s / steps), cy = a.y + (b.y - a.y) * (s / steps);
          for (var i = 0; i < 14; i++) {
            var ang = Math.random() * 6.283, rad = Math.random() * t.size * 0.5;
            ctx.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2, 2);
          }
        }
      } else {
        ctx.lineWidth = t.size;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (!tool) return;
      drawing = true; last = pos(e);
      canvas.setPointerCapture(e.pointerId);
      stroke(last, { x: last.x + 0.01, y: last.y });
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e); stroke(last, p); last = p;
    });
    function stop() { drawing = false; last = null; }
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    selectTool(window.matchMedia('(pointer: coarse)').matches ? null : 'pencil');
  }

  /* ---------- Dialog: buka, tutup, klik di luar jendela ---------- */
  function openDialog(d) {
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    root.classList.add('has-dialog');
    holdSky('dialog', true);
  }
  $$('dialog').forEach(function (d) {
    var downOutside = false;
    $$('.js-close', d).forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
    // Menutup hanya kalau klik dimulai dan selesai di luar jendela, jadi menyorot teks tidak ikut menutupnya.
    d.addEventListener('pointerdown', function (e) { downOutside = e.target === d; });
    d.addEventListener('click', function (e) { if (e.target === d && downOutside) d.close(); });
    d.addEventListener('close', function () { if (!$('dialog[open]')) { root.classList.remove('has-dialog'); holdSky('dialog', false); } });
  });

  /* ---------- Galeri proyek: filter, cari, dan dialog penjelasan ---------- */
  var grid = $('#projGrid');
  if (grid) {
    var cards = $$('.card', grid), groups = $$('.card-group', grid), chips = $$('.js-filter'), notes = $$('.cat-note');
    var search = $('#projSearch'), pCount = $('#projCount'), pEmpty = $('#projEmpty');
    var pdlg = $('#projDialog'), pBody = $('#projDetail'), pStore = $('#projStore');
    var pTitle = $('#pdlgTitle'), pPos = $('#pdlgPos'), pPrev = $('#pdlgPrev'), pNext = $('#pdlgNext');
    var pWin = $('#projWin'), more = $('#projMore'), moreRow = $('#projMoreRow');
    // expanded: daftar lengkap sudah dibuka lewat "Lihat semua". nav: kartu yang dilewati tombol Sebelumnya/Berikutnya.
    var filter = 'all', query = '', expanded = false, visible = cards.slice(), current = null;
    var nav = visible, navName = '', opener = null;

    cards.forEach(function (c) {
      c._text = ($('.card-title', c).textContent + ' ' + $$('.card-tags li', c).map(function (t) { return t.textContent; }).join(' ')).toLowerCase();
    });
    var inCat = function (c) { return filter === 'all' || c.dataset.category === filter; };
    var isPick = function (c) { return c.classList.contains('is-featured'); };
    chips.forEach(function (b) {
      var key = b.dataset.filter;
      $('.chip-n', b).textContent = cards.filter(function (c) { return key === 'all' || c.dataset.category === key; }).length;
    });
    var chipName = function () { return chips.filter(function (b) { return b.dataset.filter === filter; })[0].dataset.name; };

    var applyFilter = function (animate) {
      var words = query.split(/\s+/).filter(Boolean);
      var brief = !words.length && !expanded; // hanya unggulan; pencarian selalu mencari di semua proyek
      var found = cards.filter(function (c) { return inCat(c) && words.every(function (w) { return c._text.indexOf(w) > -1; }); });
      visible = brief ? found.filter(isPick) : found;
      cards.forEach(function (c) { c.hidden = visible.indexOf(c) < 0; });
      groups.forEach(function (g) { g.hidden = !visible.some(function (c) { return c.parentNode === g; }); });
      chips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === filter)); });
      notes.forEach(function (n) { n.hidden = n.dataset.note !== filter; });
      grid.classList.toggle('is-all', filter === 'all' && !words.length);
      grid.classList.toggle('is-brief', brief);
      grid.classList.toggle('is-search', words.length > 0);
      moreRow.hidden = words.length > 0 || !found.some(function (c) { return !isPick(c); });
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? 'Tampilkan lebih sedikit'
        : filter === 'all' ? 'Lihat semua proyek (' + found.length + ')' : 'Lihat semua ' + found.length + ' proyek ' + chipName();
      pEmpty.hidden = visible.length > 0;
      pCount.textContent = found.length + ' item · ' + chipName() + (words.length ? ' · "' + query + '"' : visible.length < found.length ? ' · ' + visible.length + ' unggulan ditampilkan' : '');
      navName = (visible.length < found.length ? 'Unggulan' + (filter === 'all' ? '' : ' ' + chipName()) : chipName());
      if (!animate || isCalm() || !Element.prototype.animate) return;
      visible.forEach(function (c, i) {
        c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 300, delay: Math.min(i, 9) * 24, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
      });
    };
    chips.forEach(function (b) {
      b.addEventListener('click', function () { if (filter === b.dataset.filter) return;
        filter = b.dataset.filter;
        expanded = false;
        applyFilter(true);
        b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
      });
    });
    search.addEventListener('input', function () { query = search.value.trim().toLowerCase(); applyFilter(false); });
    $('#projReset').addEventListener('click', function () { filter = 'all'; expanded = false; query = search.value = ''; applyFilter(true); chips[0].focus(); });
    more.addEventListener('click', function (e) {
      expanded = !expanded;
      applyFilter(true);
      // Susunan kartunya berganti, jadi mulai lagi dari atas galeri.
      if (pWin.getBoundingClientRect().top < 0) pWin.scrollIntoView({ block: 'start', behavior: 'instant' });
      // Dari keyboard: fokus pindah ke kartu pertama yang baru muncul.
      var fresh = expanded && e.detail === 0 && visible.filter(function (c) { return !isPick(c); })[0];
      if (fresh) $('.card-link', fresh).focus();
    });

    var stopMedia = function () { $$('video', pBody).forEach(function (v) { v.pause(); }); };
    var putBack = function () { stopMedia(); while (pBody.firstElementChild) pStore.appendChild(pBody.firstElementChild); };
    var showCard = function (card, list, name) {
      if (list) { nav = list; pPos._name = name; }
      var doc = document.getElementById(card.dataset.doc);
      if (!doc) return;
      putBack();
      // Video baru diberi alamat saat penjelasannya dibuka.
      $$('video[data-src]', doc).forEach(function (v) {
        if (v.dataset.poster) v.poster = v.dataset.poster;
        v.src = v.dataset.src;
        v.removeAttribute('data-src');
      });
      current = card;
      pBody.appendChild(doc);
      pTitle.textContent = $('h3', doc).textContent;
      var i = nav.indexOf(card);
      pPos.textContent = (i + 1) + ' dari ' + nav.length + ' · ' + pPos._name;
      pPrev.disabled = i <= 0;
      pNext.disabled = i >= nav.length - 1;
      if (!pdlg.open) openDialog(pdlg);
      pBody.scrollTop = 0;
      doc.focus({ preventScroll: true });
    };
    var step = function (n) { var to = nav[nav.indexOf(current) + n]; if (to) showCard(to); };
    pPrev.addEventListener('click', function () { step(-1); });
    pNext.addEventListener('click', function () { step(1); });
    grid.addEventListener('click', function (e) {
      var a = e.target.closest('.card-link');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      opener = null;
      showCard(a.closest('.card'), visible, navName);
    });
    // Tombol bukti di luar galeri: dialog hanya menelusuri karya yang disebut di data-docs.
    $$('.js-doc').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        var list = a.dataset.docs.split(' ').map(cardOf).filter(Boolean);
        if (!list.length) return;
        e.preventDefault();
        opener = a;
        showCard(list[0], list, a.dataset.name);
      });
    });
    var cardOf = function (id) { return cards.filter(function (x) { return x.dataset.doc === id; })[0]; };
    // Kartu yang sedang tersembunyi: buka daftarnya dulu.
    var reveal = function (c) {
      if (!c.hidden) return;
      if (query || !inCat(c)) { filter = 'all'; query = search.value = ''; }
      expanded = !isPick(c);
      applyFilter(false);
    };
    pdlg.addEventListener('close', function () {
      if (pdlg.open) return; // kejadian tutup datang terlambat: dialog sudah dibuka lagi untuk kartu lain
      putBack();
      if (opener) opener.focus();
      else if (current) { reveal(current); $('.card-link', current).focus(); }
      current = opener = null;
    });
    // Tautan langsung ke satu proyek, misalnya index.html#doc-p12
    window.portoOpenProject = function (id) {
      var c = cardOf(id);
      if (!c) return false;
      reveal(c);
      c.scrollIntoView({ block: 'center' });
      opener = null;
      showCard(c, visible, navName);
      return true;
    };
    applyFilter(false);
  }

  /* ---------- Folder sertifikat ---------- */
  var certs = $$('.js-cert');
  var folderGrid = $('#folderGrid'), certGrid = $('#certGrid');
  var pathEl = $('#certPath'), countEl = $('#certCount'), upBtn = $('.js-up');
  var openedFolder = null;
  function showFolder(btn) {
    var key = btn.dataset.folder, n = 0;
    openedFolder = btn;
    certs.forEach(function (c) { var m = c.dataset.cat === key; c.hidden = !m; if (m) n++; });
    folderGrid.hidden = true; certGrid.hidden = false;
    pathEl.textContent = 'Sertifikat \\ ' + btn.dataset.name;
    countEl.textContent = n + ' berkas';
    upBtn.disabled = false;
    var first = certs.filter(function (c) { return !c.hidden; })[0];
    if (first) first.focus({ preventScroll: true });
  }
  function showRoot() {
    certGrid.hidden = true; folderGrid.hidden = false;
    pathEl.textContent = 'Sertifikat';
    countEl.textContent = $$('.js-folder').length + ' folder';
    upBtn.disabled = true;
    if (openedFolder) { openedFolder.classList.remove('is-opening'); openedFolder.focus({ preventScroll: true }); }
  }
  if (folderGrid) {
    $$('.js-folder').forEach(function (f) {
      f.addEventListener('click', function () {
        f.classList.add('is-opening');
        setTimeout(function () { showFolder(f); }, 230);
      });
    });
    upBtn.addEventListener('click', showRoot);
    certGrid.addEventListener('keydown', function (e) { if (e.key === 'Backspace') { e.preventDefault(); showRoot(); } });
  }

  /* ---------- Pratinjau sertifikat & dialog ---------- */
  var viewer = $('#viewer');
  if (viewer) {
    $$('.js-view').forEach(function (c) {
      c.addEventListener('click', function () {
        var img = $('#viewerImg');
        img.src = c.dataset.img; img.alt = $('img', c).alt;
        $('#viewerTitle').textContent = c.dataset.title;
        $('#viewerMeta').textContent = c.dataset.meta;
        $('#viewerOpen').href = c.dataset.img;
        viewer.classList.toggle('is-tall', c.hasAttribute('data-tall'));
        $('.viewer-img', viewer).scrollTop = 0;
        openDialog(viewer);
      });
    });
  }
  var aboutOpen = $('#aboutOpen');
  if (aboutOpen) aboutOpen.addEventListener('click', function () { closeStart(); openDialog($('#about')); });

  /* ---------- Salin ---------- */
  $$('.js-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.dataset.copy;
      var done = function () { toast('Tersalin: ' + text); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { toast('Salin manual: ' + text); });
      } else { toast('Salin manual: ' + text); }
    });
  });

  /* ---------- Nama 3D ---------- */
  var title = $('#heroTitle');
  if (title) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var markup = title.innerHTML;
    title.setAttribute('aria-label', $$('span', title).map(function (x) { return x.textContent.trim(); }).join(' '));
    title.classList.add('name3d');
    title.innerHTML = '';
    var stage = document.createElement('span'); stage.className = 'name-stage';
    var sizer = document.createElement('span'); sizer.className = 'name-sizer'; sizer.setAttribute('aria-hidden', 'true'); sizer.innerHTML = markup;
    stage.appendChild(sizer);
    // 7 lapisan sudah cukup untuk kesan tebal; tiap lapisan adalah satu salinan teks.
    var LAYERS = 6;
    for (var i = LAYERS; i >= 0; i--) {
      var l = document.createElement('span');
      l.className = 'name-layer' + (i === 0 ? ' is-front' : '') + (i === LAYERS ? ' is-back' : '');
      l.setAttribute('aria-hidden', 'true');
      l.style.setProperty('--z', i); l.style.setProperty('--t', (i / LAYERS).toFixed(3));
      l.innerHTML = markup;
      stage.appendChild(l);
    }
    title.appendChild(stage);

    // Loop hanya hidup selama putaran masuk atau saat mouse bergerak di hero,
    // lalu berhenti sendiri begitu diam.
    if (!reduce) {
      var heroEl = $('#hero');
      var REST_X = -3, REST_Y = 5;
      var tx = 0, ty = 0, curX = 0, curY = 0, t0 = null, running = false, heroOn = true;
      var ease = function (x) { return 1 - Math.pow(1 - x, 4); };
      var draw = function (spin) {
        stage.style.transform = 'rotateX(' + (REST_X + curY * -12).toFixed(2) + 'deg) rotateY(' + (REST_Y + spin * -75 + curX * 26).toFixed(2) + 'deg)';
      };
      var frame3d = function (now) {
        if (!heroOn || document.hidden) { running = false; return; }
        if (t0 === null) t0 = now;
        var k = Math.min((now - t0) / 1500, 1);
        curX += (tx - curX) * 0.1; curY += (ty - curY) * 0.1;
        draw(1 - ease(k));
        if (k < 1 || Math.abs(tx - curX) > 0.002 || Math.abs(ty - curY) > 0.002) requestAnimationFrame(frame3d);
        else running = false;
      };
      var wake = function () {
        if (running || isCalm() || !body.classList.contains('is-ready')) return;
        running = true;
        requestAnimationFrame(frame3d);
      };
      heroEl.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        tx = e.clientX / window.innerWidth - 0.5;
        ty = e.clientY / window.innerHeight - 0.5;
        wake();
      }, { passive: true });
      heroEl.addEventListener('pointerleave', function () { tx = 0; ty = 0; wake(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          heroOn = en[0].isIntersecting;
          root.classList.toggle('hero-off', !heroOn);
          if (heroOn) wake();
        }).observe(heroEl);
      }
      if (isCalm()) t0 = -1e6; else draw(1); // mode tenang: tanpa putaran masuk
      document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
      if (body.classList.contains('is-ready')) wake();
      else {
        var mo3d = new MutationObserver(function () { if (body.classList.contains('is-ready')) { mo3d.disconnect(); wake(); } });
        mo3d.observe(body, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  /* ---------- Tab tersembunyi: hentikan animasi dekorasi ---------- */
  document.addEventListener('visibilitychange', function () { root.classList.toggle('is-away', document.hidden); holdSky('tab', document.hidden); });
})();
