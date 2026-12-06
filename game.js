/* =========================================================
   Kaktus Loncat - dino terbalik
   Dinonya cuma bisa berlari. Kaktusnya yang melompat.
   Satu berkas, tanpa pustaka. Gambar pixel art dibuat dari teks.
   ========================================================= */
(function () {
  'use strict';

  var stage = document.getElementById('gameStage');
  var canvas = document.getElementById('gameCanvas');
  if (!stage || !canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var root = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    caption: $('gameCaption'), over: $('gameOver'), veil: $('gamePause'),
    start: $('gameStart'), pauseBtn: $('gamePauseBtn'), sound: $('gameSound'),
    retry: $('gameRetry'), close: $('gameClose'), resetBest: $('gameResetBest'),
    speed: $('gameSpeed'), status: $('gameStatus'), saved: $('gameSaved'), best: $('gameBest'),
    live: $('gameLive'), overTitle: $('gameOverTitle'), overMsg: $('gameOverMsg'), overScore: $('gameOverScore')
  };

  /* ---------- Angka permainan (satuan: piksel seni, bukan piksel layar) ---------- */
  var WORLD_H = 94, GROUND = 78;
  var DINO_X = 24, DINO_W = 24, DINO_H = 26;
  var JUMP_T = 0.6, JUMP_H = 46;                         // lama di udara (detik), tinggi puncak
  var V0 = 4 * JUMP_H / JUMP_T, GRAV = 8 * JUMP_H / (JUMP_T * JUMP_T);
  var BASE_SPEED = 120, MAX_SPEED = 340, SPEED_PER_SCORE = 0.075;
  var RANGE = 130;                                          // jarak kaktus yang masih bisa disuruh melompat

  /* ---------- Pixel art ---------- */
  var DINO_HEAD = [
    '............##########..',
    '...........############.',
    '...........###w########.',
    '...........############.',
    '...........############.',
    '...........############.',
    '...........############.',
    '...........###########..',
    '...........#######......'
  ];
  var DINO_HEAD_BITE = [   // pengganti baris 5 sampai 8: mulut terbuka lebar
    '...........#####........',
    '...........#####rrr.....',
    '...........############.',
    '...........#######...D..'
  ];
  var DINO_BODY = [
    '..........#########.....',
    '........############....',
    '....################....',
    '..##################....',
    '#######################.',
    '.#####################..',
    '...#################....',
    '.....###############....',
    '......##############....',
    '........############....',
    '.........###########....'
  ];
  var DINO_LEGS = {
    stand: [
      '..........####..####....', '..........####..####....', '..........####..####....',
      '..........####..####....', '..........####..####....', '..........#####.#####...'
    ],
    a: [
      '..........####..####....', '..........####..####....', '..........####...#####..',
      '..........####..........', '..........####..........', '..........#####.........'
    ],
    b: [
      '..........####..####....', '..........####..####....', '........#####...####....',
      '................####....', '................####....', '................#####...'
    ]
  };
  var DINO_BOX = [[13, 1, 9, 8], [6, 10, 13, 10], [10, 20, 10, 6]];   // kepala, badan, kaki

  var CAC_IDLE = [
    '.....gggg.....',
    '....glgggd....',
    '....glgggd....',
    '....gegged....',
    '....gkeekd....',
    '....glgggd....',
    '....glgsgd....',
    '....glgggd....',
    '.gg.glgggd.gg.',
    '.gl.glgggd.dg.',
    '.gl.glgggd.dg.',
    '.gl.glsggd.dg.',
    '.glgglgggdgdg.',
    '.gggglgggdggd.',
    '....glgggd....', '....glgggd....', '....glgggd....', '....glgggd....',
    '....glgggd....', '....glgggd....', '....glgggd....', '....glgggd....',
    '....gggggd....',
    '...ggg..ggg...'
  ];
  var CAC_AIR = [      // lompat: tangan terangkat, mulut terbuka
    '.....gggg.....',
    '....glgggd....',
    '.gg.glgggd.gg.',
    '.gl.gegged.dg.',
    '.gl.gkeekd.dg.',
    '.gl.gleegd.dg.',
    '.gl.glgggd.dg.',
    '.gl.glgsgd.dg.',
    '.gl.glgggd.dg.',
    '.gl.glgggd.dg.',
    '.gl.glgggd.dg.',
    '.glgglgggdgdg.',
    '.gggglgggdggd.',
    '....glgggd....',
    '....glgggd....', '....glgggd....', '....glgggd....', '....glgggd....',
    '....glgggd....', '....glgggd....', '....glgggd....', '....glgggd....',
    '....gggggd....',
    '..ggg....ggg..'
  ];
  var CAC_FLOWER = [
    '.....p.p......',
    '....ppypp.....',
    '.....ppp......'
  ];
  var CAC_W = 14, CAC_STEP = 11;                 // lebar satu kaktus, jarak antar kaktus dalam keluarga
  var CLOUD = [
    '......####..........',
    '....########..###...',
    '..################..',
    '.###################'
  ];

  var COL = {
    g: '#45b36b', l: '#8fe3a1', d: '#2a8050', e: '#17302a', k: '#ff9eb5',
    s: '#f6f9d9', p: '#ff6fa5', y: '#ffd84a', r: '#e5566d', D: '#6ec6ff'
  };

  /* ---------- Palet siang dan malam ---------- */
  var DAY = {
    top: '#9fd6fb', bot: '#f3fbff', dune1: '#d3eaf6', dune2: '#bfe0f1', sand: '#f0e3ba', sandLo: '#e3d29f',
    ink: '#535353', pebble: '#bba96f', cloud: '#ffffff', hud: '#535353', hudDim: '#9b9b9b', bubble: '#ffffff'
  };
  var NIGHT = {
    top: '#0a0e2e', bot: '#2b3577', dune1: '#222a68', dune2: '#1a2158', sand: '#2e3368', sandLo: '#262a59',
    ink: '#e9ebf5', pebble: '#4a5094', cloud: '#3f4a92', hud: '#e9ebf5', hudDim: '#7d84ba', bubble: '#161a3a'
  };
  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mixHex(a, b, t) {
    if (t <= 0) return a; if (t >= 1) return b;
    var x = rgb(a), y = rgb(b);
    return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')';
  }
  function pal(k) { return mixHex(DAY[k], NIGHT[k], nightT); }

  /* ---------- Bake sprite ke kanvas kecil (1 piksel seni = 1 piksel kanvas) ---------- */
  var bakeCache = {};
  function bake(key, rows, map) {
    if (bakeCache[key]) return bakeCache[key];
    var h = rows.length, w = rows[0].length;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var col = map[rows[j].charAt(i)];
      if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
    }
    bakeCache[key] = c;
    return c;
  }
  function disc(key, r, fill, cut) {
    if (bakeCache[key]) return bakeCache[key];
    var s = r * 2 + 1, c = document.createElement('canvas'); c.width = s; c.height = s;
    var x = c.getContext('2d');
    for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) {
      var dx = i - r, dy = j - r;
      if (dx * dx + dy * dy <= r * r + r * .6) { x.fillStyle = fill(dx, dy); x.fillRect(i, j, 1, 1); }
    }
    if (cut) { x.globalCompositeOperation = 'destination-out'; cut(x, r); }
    bakeCache[key] = c;
    return c;
  }

  function dinoRows(o) {
    var head = DINO_HEAD.slice();
    if (o.bite) head = head.slice(0, 5).concat(DINO_HEAD_BITE);
    if (o.eye === 'blink') head[2] = head[2].replace('w', '#');
    if (o.eye === 'dead') head[2] = head[2].replace('w', 'x').replace('###x', '##xx');
    return head.concat(DINO_BODY, DINO_LEGS[o.legs || 'stand']);
  }
  // Dino dibuat dua versi (tinta siang dan malam), lalu dicampur saat peralihan
  function dinoSprite(o, night) {
    var key = 'dino|' + (o.bite ? 'B' : 'c') + (o.eye || 'o') + (o.legs || 's') + (night ? 'N' : 'D');
    var ink = night ? NIGHT.ink : DAY.ink;
    return bake(key, dinoRows(o), { '#': ink, r: COL.r, D: COL.D, x: ink });
  }
  function cactusSprite(pose, trim, flower) {
    var key = 'cac|' + pose + '|' + trim + '|' + (flower ? 1 : 0);
    if (bakeCache[key]) return bakeCache[key];
    var rows = (pose === 'air' ? CAC_AIR : CAC_IDLE).slice();
    if (pose === 'crouch') { rows.splice(5, 2); }
    if (pose === 'stretch') { rows.splice(14, 0, rows[14], rows[14]); }
    if (trim) rows.splice(14, Math.min(trim, 6));
    if (flower) rows = CAC_FLOWER.concat(rows);
    return bake(key, rows, COL);
  }
  function pairSprite(name, rows, mapDay, mapNight) {
    return [bake(name + 'D', rows, mapDay), bake(name + 'N', rows, mapNight)];
  }

  /* ---------- Kanvas dan ukuran ---------- */
  var P = 4, worldW = 270, dpr = 1;
  function resize() {
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(200, Math.floor(rect.width));
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    var target = cssW < 520 ? 190 : 270;                 // layar sempit: arena lebih sempit supaya gambar tidak mungil
    P = Math.max(2, Math.round(cssW / target * dpr));
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = WORLD_H * P;
    canvas.style.height = (canvas.height / dpr) + 'px';
    worldW = Math.ceil(canvas.width / P);
    ctx.imageSmoothingEnabled = false;
    seedScenery();
    draw();
  }
  function rect(x, y, w, h, c) {
    ctx.fillStyle = c;
    var x0 = Math.round(x * P), y0 = Math.round(y * P);
    ctx.fillRect(x0, y0, Math.round((x + w) * P) - x0, Math.round((y + h) * P) - y0);
  }
  function blit(cv, x, y) { ctx.drawImage(cv, Math.round(x * P), Math.round(y * P), cv.width * P, cv.height * P); }
  function blitPair(pr, x, y) {
    if (nightT < .02) blit(pr[0], x, y);
    else if (nightT > .98) blit(pr[1], x, y);
    else {
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * (1 - nightT); blit(pr[0], x, y);
      ctx.globalAlpha = a * nightT; blit(pr[1], x, y);
      ctx.globalAlpha = a;
    }
  }

  /* ---------- Keadaan ---------- */
  var phase = 'idle';                     // idle | running | paused | over
  var score = 0, best = 0, saved = 0, speed = 0, scroll = 0, t = 0, overT = 0, cycle = 0;
  var cacti = [], particles = [], floaters = [], clouds = [], stars = [];
  var gapLeft = 0, spawned = 0, nightT = 0, nightGoal = 0, shake = 0, flash = 0, down = false;
  var lastMilestone = 0, dialogShown = false, hurtBy = null, soundOn = true;
  var idleWave = 0;

  try { best = parseInt(localStorage.getItem('kaktusBest'), 10) || 0; } catch (e) {}
  try { soundOn = localStorage.getItem('kaktusSound') !== '0'; } catch (e) {}

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pad(n) { n = Math.floor(n); return String(n).padStart(5, '0'); }
  function isDarkTheme() { return root.getAttribute('data-theme') === 'dark'; }
  function setGoal() { nightGoal = (isDarkTheme() !== (cycle % 2 === 1)) ? 1 : 0; }

  function seedScenery() {
    clouds = [];
    for (var i = 0; i < Math.ceil(worldW / 90) + 1; i++) {
      clouds.push({ x: i * 90 + rand(-20, 30), y: rand(8, 30), s: rand(.15, .35) });
    }
    stars = [];
    for (var j = 0; j < 36; j++) stars.push({ x: rand(0, worldW), y: rand(2, GROUND - 28), p: rand(0, 6.28), b: Math.random() < .25 });
  }

  /* ---------- Suara (blip retro, bisa dimatikan) ---------- */
  var actx = null;
  function audio() {
    if (!soundOn) return null;
    if (!actx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { actx = new AC(); } catch (e) { return null; }
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function blip(f0, f1, dur, type, vol, delay) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (delay || 0);
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(vol || .05, t0);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + .02);
  }
  var sfx = {
    hop: function () { blip(330, 760, .11, 'square', .045); },
    tsk: function () { blip(170, 120, .05, 'square', .03); },
    save: function () { blip(660, 660, .07, 'square', .04); blip(990, 990, .1, 'square', .04, .07); },
    flower: function () { [660, 830, 990, 1320].forEach(function (f, i) { blip(f, f, .08, 'triangle', .05, i * .06); }); },
    over: function () { blip(420, 70, .5, 'sawtooth', .06); blip(210, 50, .45, 'square', .05, .12); },
    mile: function () { blip(880, 880, .06, 'square', .035); blip(1175, 1175, .09, 'square', .035, .07); },
    start: function () { blip(440, 880, .09, 'triangle', .05); }
  };

  /* ---------- Partikel dan teks melayang ---------- */
  function burst(x, y, n, colors, spread, up) {
    if (reduceMotion) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      particles.push({
        x: x, y: y, vx: rand(-spread, spread), vy: -rand(up * .3, up), life: 0, max: rand(.4, .9),
        size: Math.random() < .35 ? 2 : 1, c: colors[(Math.random() * colors.length) | 0], grav: 220
      });
    }
  }
  function dust(x, y) { burst(x, y, 5, ['#cdb98a', '#e3d3a4'], 24, 20); }
  function say(x, y, text, color) { floaters.push({ x: x, y: y, life: 0, max: 1, text: text, c: color }); }

  /* ---------- Membuat kaktus ---------- */
  function makeGroup() {
    var n = 1, r = Math.random();
    if (score > 1000) n = r < .55 ? 1 : (r < .85 ? 2 : 3);
    else if (score > 400) n = r < .7 ? 1 : 2;
    var flower = n === 1 && spawned > 3 && Math.random() < .15;
    var members = [], h = 0;
    for (var i = 0; i < n; i++) {
      var trim = [0, 4, 8][(Math.random() * 3) | 0];
      if (n > 1 && i === 0) trim = 0;
      var mh = 24 - trim + (flower ? 3 : 0);
      members.push({ dx: i * CAC_STEP, trim: trim, h: mh, flower: flower });
      if (mh > h) h = mh;
    }
    spawned++;
    return {
      x: worldW + 12, w: CAC_W + CAC_STEP * (n - 1), h: h, n: n, members: members, flower: flower,
      lift: 0, vy: 0, air: false, hopped: false, done: false, landT: 0, stretchT: 0, cheer: 0
    };
  }

  /* ---------- Alur permainan ---------- */
  function setCaption(html, cls) {
    if (!el.caption) return;
    el.caption.innerHTML = html;
    el.caption.className = 'game-caption' + (cls ? ' ' + cls : '');
  }
  function setStatus(s) { if (el.status) el.status.textContent = s; }
  function announce(s) { if (el.live) el.live.textContent = s; }

  function syncUI() {
    if (el.best) el.best.textContent = pad(best);
    if (el.saved) el.saved.textContent = saved + ' kaktus';
    if (el.speed) el.speed.textContent = 'Kecepatan ' + (speed / BASE_SPEED).toFixed(1).replace('.', ',') + 'x';
    if (el.pauseBtn) {
      el.pauseBtn.disabled = !(phase === 'running' || phase === 'paused');
      el.pauseBtn.textContent = phase === 'paused' ? 'Lanjut' : 'Jeda';
    }
    if (el.start) el.start.textContent = (phase === 'running' || phase === 'paused') ? 'Ulang' : 'Main';
    stage.classList.toggle('is-running', phase === 'running');
  }

  function resetRound() {
    cacti.length = 0; particles.length = 0; floaters.length = 0;
    score = 0; saved = 0; speed = BASE_SPEED; cycle = 0; spawned = 0; overT = 0; flash = 0; shake = 0;
    gapLeft = 70; lastMilestone = 0; dialogShown = false; hurtBy = null; down = false;
    setGoal();
  }

  function startGame() {
    resetRound();
    phase = 'running';
    if (el.over) el.over.hidden = true;
    if (el.veil) el.veil.hidden = true;
    setCaption('Spasi, panah atas, atau ketuk: kaktus terdepan melompat', 'is-tip');
    setStatus('Kaktus sedang kabur...');
    announce('Permainan dimulai.');
    sfx.start();
    syncUI();
    try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); }
    ensureLoop();
  }

  function pauseGame(manual) {
    if (phase !== 'running') return;
    phase = 'paused'; down = false;
    if (el.veil) { el.veil.hidden = false; el.veil.querySelector('.game-veil-text').textContent = manual ? 'Jeda' : 'Jeda otomatis'; }
    setStatus('Jeda');
    setCaption('Tekan <kbd>P</kbd> atau <kbd>Spasi</kbd>, atau ketuk, untuk lanjut', 'is-tip');
    syncUI();
  }
  function resumeGame() {
    if (phase !== 'paused') return;
    phase = 'running';
    if (el.veil) el.veil.hidden = true;
    setStatus('Kaktus sedang kabur...');
    setCaption('Spasi, panah atas, atau ketuk: kaktus terdepan melompat', 'is-tip');
    syncUI();
    try { stage.focus({ preventScroll: true }); } catch (e) {}
    ensureLoop();
  }

  function gameOver(c) {
    phase = 'over'; hurtBy = c; overT = 0; dialogShown = false; down = false;
    var finalScore = Math.floor(score);
    var isBest = finalScore > best && best > 0;
    if (finalScore > best) { best = finalScore; try { localStorage.setItem('kaktusBest', String(best)); } catch (e) {} }
    flash = 1; shake = reduceMotion ? 0 : .35;
    sfx.over();
    var cx = c.x + c.w / 2, cy = GROUND - c.lift - c.h / 2;
    burst(cx, cy, 26, [COL.g, COL.l, COL.d, COL.s], 70, 70);
    if (c.flower) burst(cx, cy - 8, 10, [COL.p, COL.y], 50, 60);
    c.eaten = true;
    setStatus('Kaktus termakan!');
    setCaption('Dinonya kenyang. Kaktusnya tidak.', 'is-tip');
    el.overData = { score: finalScore, isBest: isBest };
    syncUI();
  }

  var OVER_LINES = [
    'Satu kaktus jadi lalapan.',
    'Dinonya kenyang, kaktusnya tidak.',
    'Durinya tidak cukup tajam hari ini.',
    'Lompatnya terlalu cepat, atau terlalu lambat.',
    'Dino 1, kaktus 0. Balas dendam?',
    'Kurang sedikit lagi. Dino sampai kaget.'
  ];
  function showOverDialog() {
    dialogShown = true;
    var d = el.overData || { score: Math.floor(score), isBest: false };
    if (el.overTitle) el.overTitle.textContent = d.isBest && d.score > 0 ? 'Rekor baru!' : 'Kaktus termakan';
    if (el.overMsg) el.overMsg.textContent = d.isBest && d.score > 0 ? 'Belum pernah ada kaktus sejauh ini.' : OVER_LINES[(Math.random() * OVER_LINES.length) | 0];
    if (el.overScore) el.overScore.textContent = 'Skor ' + pad(d.score) + ', ' + saved + ' kaktus selamat';
    if (el.over) el.over.hidden = false;
    announce('Permainan selesai. ' + (el.overScore ? el.overScore.textContent : ''));
    syncUI();
    if (el.retry) { try { el.retry.focus({ preventScroll: true }); } catch (e) {} }
  }
  function backToIdle() {
    phase = 'idle'; resetRound(); speed = 0;
    if (el.over) el.over.hidden = true;
    setStatus('Siap main');
    setCaption('Ketuk kaktusnya atau tekan <kbd>Spasi</kbd> untuk main', 'is-big');
    syncUI();
    try { stage.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ---------- Menyuruh kaktus melompat ---------- */
  function hop() {
    if (phase !== 'running') return false;
    var front = DINO_X + DINO_W;
    var target = null;
    for (var i = 0; i < cacti.length; i++) {
      var c = cacti[i];
      if (c.hopped || c.done || c.eaten) continue;
      if (c.x + c.w < DINO_X) continue;
      if (c.x - front + 4 > RANGE) break;
      target = c; break;
    }
    if (!target) { sfx.tsk(); return false; }
    target.hopped = true; target.air = true; target.vy = V0; target.stretchT = .1;
    dust(target.x + target.w / 2, GROUND);
    sfx.hop();
    return true;
  }

  /* ---------- Fisika ---------- */
  function overlap(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }
  function collides(c) {
    var dy = GROUND - DINO_H;
    for (var m = 0; m < c.members.length; m++) {
      var mem = c.members[m];
      var mx = c.x + mem.dx + 3, mw = 8, my = GROUND - c.lift - mem.h + 1, mh = mem.h - 1;
      for (var b = 0; b < DINO_BOX.length; b++) {
        var B = DINO_BOX[b];
        if (overlap(mx, my, mw, mh, DINO_X + B[0], dy + B[1], B[2], B[3])) return true;
      }
    }
    return false;
  }

  function step(dt) {
    t += dt;
    if (phase === 'running') {
      speed = Math.min(MAX_SPEED, BASE_SPEED + score * SPEED_PER_SCORE);
      score += dt * 10;
      scroll += speed * dt;

      gapLeft -= speed * dt;
      if (gapLeft <= 0) {
        var g = makeGroup(); cacti.push(g);
        var tmin = Math.max(.42, .62 - score / 6000);
        gapLeft = g.w + speed * rand(tmin, tmin + .95);
      }

      for (var i = 0; i < cacti.length; i++) {
        var c = cacti[i];
        c.x -= speed * dt;
        if (c.air) {
          var gm = (down && c.vy < 0) ? 2.6 : 1;
          c.vy -= GRAV * gm * dt;
          c.lift += c.vy * dt;
          if (c.lift <= 0) { c.lift = 0; c.vy = 0; c.air = false; c.landT = .12; dust(c.x + c.w / 2, GROUND); }
        }
        if (c.landT > 0) c.landT -= dt;
        if (c.stretchT > 0) c.stretchT -= dt;
        if (c.cheer > 0) c.cheer -= dt;

        if (!c.done && collides(c)) { gameOver(c); return; }

        if (!c.done && c.x + c.w < DINO_X + 1) {
          c.done = true; c.cheer = .9;
          var pts = 10 * c.n + (c.flower ? 30 : 0);
          score += pts; saved += c.n;
          say(DINO_X + 6, GROUND - DINO_H - 8, '?', pal('hud'));
          say(c.x + c.w / 2, GROUND - c.lift - c.h - 2, '+' + pts, c.flower ? '#ff5c9a' : '#2a9d58');
          if (c.flower) { burst(c.x + c.w / 2, GROUND - c.h, 14, [COL.p, COL.y, '#fff'], 40, 50); sfx.flower(); }
          else sfx.save();
        }
      }
      while (cacti.length && cacti[0].x + cacti[0].w < -24) cacti.shift();

      var ms = Math.floor(score / 500);
      if (ms > lastMilestone) { lastMilestone = ms; flash = .55; sfx.mile(); }
      var newCycle = Math.floor(score / 600);
      if (newCycle !== cycle) { cycle = newCycle; setGoal(); }
    } else if (phase === 'over') {
      overT += dt;
      if (!dialogShown && overT > .95) showOverDialog();
    } else if (phase === 'idle') {
      scroll += 10 * dt;
      idleWave += dt;
    }

    // dekor yang selalu bergerak
    var cs = phase === 'running' ? speed : 10;
    for (var k = 0; k < clouds.length; k++) {
      var cl = clouds[k];
      cl.x -= (cs * cl.s * .22 + 1.2) * dt;
      if (cl.x < -24) { cl.x = worldW + rand(4, 60); cl.y = rand(8, 30); cl.s = rand(.15, .35); }
    }
    for (var q = particles.length - 1; q >= 0; q--) {
      var p = particles[q];
      p.life += dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > GROUND) { p.y = GROUND; p.vy *= -.25; p.vx *= .6; }
      if (p.life > p.max) particles.splice(q, 1);
    }
    for (var f = floaters.length - 1; f >= 0; f--) {
      var fl = floaters[f]; fl.life += dt; fl.y -= 14 * dt;
      if (fl.life > fl.max) floaters.splice(f, 1);
    }
    nightT += (nightGoal - nightT) * Math.min(1, dt * 2.2);
    if (Math.abs(nightGoal - nightT) < .003) nightT = nightGoal;
    if (flash > 0) flash = Math.max(0, flash - dt * 2.4);
    if (shake > 0) shake = Math.max(0, shake - dt);
  }
  function update(dt) {
    dt = Math.min(dt, .1);
    while (dt > 0) { var s = Math.min(dt, 1 / 120); step(s); dt -= s; }
  }

  /* ---------- Menggambar ---------- */
  var CLOUD_PAIR, SUN, MOON;
  function prepare() {
    CLOUD_PAIR = pairSprite('cloud', CLOUD, { '#': DAY.cloud }, { '#': NIGHT.cloud });
    SUN = disc('sun', 6, function (dx, dy) { return dx + dy < -3 ? '#fff0a3' : '#ffd23f'; });
    MOON = disc('moon', 6, function (dx, dy) { return (dx + 2) * (dx + 2) + (dy - 1) * (dy - 1) < 6 ? '#e7dfb8' : '#f6f1d2'; },
      function (x, r) { x.beginPath(); x.arc(r + 4, r - 3, r - .5, 0, 7); x.fill(); });
  }

  function dunes(par, amp, base, color, f1, f2) {
    ctx.fillStyle = color;
    for (var x = 0; x < worldW; x++) {
      var u = x + scroll * par;
      var y = Math.floor(base - amp * (1.6 + Math.sin(u * f1) + .5 * Math.sin(u * f2 + 1.7)));
      var x0 = Math.round(x * P), y0 = Math.round(y * P);
      ctx.fillRect(x0, y0, Math.round((x + 1) * P) - x0, Math.round(GROUND * P) - y0);
    }
  }

  function drawScene() {
    var g = ctx.createLinearGradient(0, 0, 0, GROUND * P);
    g.addColorStop(0, pal('top')); g.addColorStop(1, pal('bot'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, GROUND * P);

    if (nightT > .02) {
      ctx.globalAlpha = nightT;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], tw = .55 + .45 * Math.sin(t * 2 + s.p);
        ctx.globalAlpha = nightT * tw;
        rect(s.x, s.y, s.b ? 2 : 1, s.b ? 2 : 1, '#ffffff');
      }
      ctx.globalAlpha = 1;
    }

    var bx = worldW - 46, by = 12 + Math.sin(t * .5) * 1.2;
    ctx.globalAlpha = 1 - nightT; if (nightT < .98) blit(SUN, bx, by);
    ctx.globalAlpha = nightT; if (nightT > .02) blit(MOON, bx, by);
    ctx.globalAlpha = 1;

    for (var c = 0; c < clouds.length; c++) blitPair(CLOUD_PAIR, clouds[c].x, clouds[c].y);

    dunes(.06, 5, GROUND - 8, pal('dune2'), .031, .071);
    dunes(.14, 4, GROUND - 3, pal('dune1'), .047, .113);

    // pasir
    var sandTop = GROUND;
    var sg = ctx.createLinearGradient(0, sandTop * P, 0, canvas.height);
    sg.addColorStop(0, pal('sand')); sg.addColorStop(1, pal('sandLo'));
    ctx.fillStyle = sg; ctx.fillRect(0, sandTop * P, canvas.width, canvas.height - sandTop * P);
    rect(0, GROUND, worldW, 1, pal('ink'));

    // kerikil bergerak mengikuti tanah
    var pc = pal('pebble');
    for (var n = 0; n < 40; n++) {
      var h1 = (n * 97 + 13) % 211, h2 = (n * 53 + 7) % 29;
      var px = ((h1 * 4.7 - scroll) % (worldW + 40) + (worldW + 40)) % (worldW + 40) - 12;
      var py = GROUND + 3 + h2 * .5;
      rect(px, py, 1 + (n % 3), 1, pc);
    }
  }

  function dinoLegs() {
    if (phase !== 'running') return 'stand';
    return (Math.floor(t * (7 + speed / 45)) % 2) ? 'a' : 'b';
  }
  function dinoState() {
    var o = { legs: dinoLegs(), eye: 'open', bite: false };
    var front = DINO_X + DINO_W - 2;
    if (phase === 'over') {
      o.bite = Math.floor(overT * 9) % 2 === 0 && overT < .9;
      o.legs = 'stand';
      return o;
    }
    if (phase === 'running') {
      for (var i = 0; i < cacti.length; i++) {
        var c = cacti[i]; if (c.done) continue;
        var gap = c.x - front;
        if (gap < 72) { o.bite = Math.floor(t * 12) % 2 === 0 || c.lift < 8; }
        break;
      }
    } else if (phase === 'idle' || phase === 'paused') {
      if (Math.floor(t * 1.4) % 5 === 0 && (t * 1.4) % 1 > .8) o.eye = 'blink';
    }
    return o;
  }

  function drawDino() {
    var o = dinoState();
    var x = DINO_X, y = GROUND - DINO_H;
    var d = dinoSprite(o, false), n = dinoSprite(o, true);
    if (nightT < .02) blit(d, x, y);
    else if (nightT > .98) blit(n, x, y);
    else { ctx.globalAlpha = 1 - nightT; blit(d, x, y); ctx.globalAlpha = nightT; blit(n, x, y); ctx.globalAlpha = 1; }
  }

  function cactusPose(c, idleDemo) {
    if (c.air) return 'air';
    if (c.landT > 0) return 'crouch';
    if (c.stretchT > 0) return 'stretch';
    if (c.cheer > 0) return Math.floor(c.cheer * 8) % 2 ? 'air' : 'idle';
    if (idleDemo) return Math.floor(idleWave * 2.2) % 2 ? 'air' : 'idle';
    return 'idle';
  }
  function drawCactus(c, idleDemo) {
    if (c.eaten) return;
    var pose = cactusPose(c, idleDemo);
    for (var m = 0; m < c.members.length; m++) {
      var mem = c.members[m];
      var spr = cactusSprite(pose, mem.trim, mem.flower);
      var y = GROUND - c.lift - spr.height + 1;
      // bayangan kecil di tanah, mengecil saat kaktus naik
      var sw = Math.max(4, 10 - c.lift * .14);
      ctx.globalAlpha = .22; rect(c.x + mem.dx + (CAC_W - sw) / 2, GROUND, sw, 1, '#000'); ctx.globalAlpha = 1;
      blit(spr, c.x + mem.dx, y);
    }
  }

  function drawArrow(x, y) {
    var bob = Math.round(Math.sin(t * 7) * 1.2);
    var col = '#1a9fdc';
    rect(x - 2, y + bob, 5, 1, col); rect(x - 1, y + 1 + bob, 3, 1, col); rect(x, y + 2 + bob, 1, 1, col);
  }

  function text(str, x, y, size, color, align, weight) {
    ctx.font = (weight || 'bold') + ' ' + Math.round(size * P) + 'px ui-monospace, "Cascadia Mono", "SF Mono", Consolas, "DejaVu Sans Mono", monospace';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = color;
    ctx.fillText(str, Math.round(x * P), Math.round(y * P));
  }
  function bubble(str, x, y) {
    ctx.font = 'bold ' + Math.round(7 * P) + 'px ui-monospace, Consolas, monospace';
    var w = Math.ceil(ctx.measureText(str).width / P) + 6, h = 12;
    var bx = Math.round(x - w / 2), by = y - h - 3;
    rect(bx - 1, by - 1, w + 2, h + 2, pal('ink'));
    rect(bx, by, w, h, pal('bubble'));
    rect(x - 2, by + h + 1, 5, 1, pal('ink')); rect(x - 1, by + h + 2, 3, 1, pal('ink'));
    rect(x - 1, by + h, 3, 1, pal('bubble'));
    text(str, bx + w / 2, by + 2, 7, pal('hud'), 'center');
  }

  function drawHUD() {
    var s = pad(score), b = pad(best);
    text('HI ' + b, worldW - 50, 3, 7, pal('hudDim'), 'right');
    text(s, worldW - 5, 3, 7, pal('hud'), 'right');
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    var sx = 0, sy = 0;
    if (shake > 0) { sx = Math.round((Math.random() - .5) * 2 * P * 1.5 * (shake / .35)); sy = Math.round((Math.random() - .5) * P); }
    ctx.save(); ctx.translate(sx, sy);
    drawScene();

    // kaktus
    var showArrow = null;
    if (phase === 'idle') {
      drawCactus(idleCactus(), true);
      showArrow = idleCactus();
    } else {
      for (var i = 0; i < cacti.length; i++) drawCactus(cacti[i], false);
      if (phase === 'running') {
        var front = DINO_X + DINO_W;
        for (var j = 0; j < cacti.length; j++) {
          var c = cacti[j];
          if (c.hopped || c.done || c.eaten || c.x + c.w < DINO_X) continue;
          if (c.x - front + 4 <= RANGE) showArrow = c;
          break;
        }
      }
    }
    drawDino();
    if (showArrow) drawArrow(Math.round(showArrow.x + showArrow.w / 2), GROUND - showArrow.lift - showArrow.h - 7);

    // partikel
    for (var q = 0; q < particles.length; q++) {
      var p = particles[q]; ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      rect(p.x, p.y, p.size, p.size, p.c);
    }
    ctx.globalAlpha = 1;
    for (var f = 0; f < floaters.length; f++) {
      var fl = floaters[f]; ctx.globalAlpha = Math.max(0, 1 - fl.life / fl.max);
      text(fl.text, fl.x, fl.y, 8, fl.c, 'center');
    }
    ctx.globalAlpha = 1;

    if (phase === 'over' && overT > .1 && overT < 2.4) bubble('NYAM!', DINO_X + 18, GROUND - DINO_H - 4);
    if (phase === 'idle') bubble('Ketuk aku!', Math.round(idleCactus().x + CAC_W / 2), GROUND - 36);

    if (phase !== 'idle') drawHUD();
    ctx.restore();

    if (flash > 0) { ctx.globalAlpha = Math.min(.5, flash * .5); ctx.fillStyle = phase === 'over' ? '#ff4d4d' : '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
  }

  var idleC = null;
  function idleCactus() {
    var x = Math.round(Math.min(worldW * .58, 190));
    if (!idleC) idleC = { x: x, w: CAC_W, h: 24, n: 1, members: [{ dx: 0, trim: 0, h: 24, flower: false }], lift: 0, air: false, landT: 0, stretchT: 0, cheer: 0 };
    idleC.x = x;
    idleC.lift = Math.max(0, Math.abs(Math.sin(idleWave * 3.1)) * 5 - 1.5) * (Math.floor(idleWave * 2.2) % 2 ? 1 : 0);
    return idleC;
  }

  /* ---------- Loop ---------- */
  var raf = 0, lastT = 0, visible = true;
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) { lastT = 0; return; }
    if (!lastT) lastT = now;
    // Saat belum dimainkan cukup ~25 gambar per detik (pixel art), supaya gulir tetap ringan.
    if ((phase === 'idle' || phase === 'paused') && now - lastT > 0 && now - lastT < 38) { raf = requestAnimationFrame(loop); return; }
    var dt = (now - lastT) / 1000; lastT = now;
    if (phase !== 'paused') update(dt);
    draw();
    if (el.speed && phase === 'running') syncSpeed();
    if (phase === 'running' || phase === 'idle' || phase === 'over' || phase === 'paused') raf = requestAnimationFrame(loop);
  }
  var lastSpeedTxt = '';
  function syncSpeed() {
    var s = 'Kecepatan ' + (speed / BASE_SPEED).toFixed(1).replace('.', ',') + 'x';
    if (s !== lastSpeedTxt) { lastSpeedTxt = s; el.speed.textContent = s; }
    if (el.saved) { var sv = saved + ' kaktus'; if (el.saved.textContent !== sv) el.saved.textContent = sv; }
  }
  function ensureLoop() { if (!raf && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(loop); } }

  /* ---------- Input ---------- */
  function engaged() {
    return phase === 'running' || phase === 'paused' || stage.contains(document.activeElement);
  }
  function typing(e) {
    var tg = e.target;
    if (!tg || !tg.tagName) return false;
    var tn = tg.tagName;
    return tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || tg.isContentEditable;
  }
  function blocked() {
    return document.body.classList.contains('is-locked') || !!document.querySelector('dialog[open]');
  }
  function isJumpKey(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W'; }

  function primary() {          // aksi utama: main, lompat, lanjut, atau ulang
    if (phase === 'idle') startGame();
    else if (phase === 'running') hop();
    else if (phase === 'paused') resumeGame();
    else if (phase === 'over' && dialogShown && overT > 1.05) startGame();
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || blocked()) return;
    if (!engaged()) return;
    if (isJumpKey(e)) {
      e.preventDefault();
      if (e.repeat) return;
      var onBtn = e.target && e.target.closest && e.target.closest('button');
      if (onBtn && e.code === 'Space' && phase !== 'running') { return primaryFromButton(e, onBtn); }
      primary();
    } else if (e.key === 'ArrowDown') {
      if (phase === 'running') { e.preventDefault(); down = true; }
    } else if (e.key === 'p' || e.key === 'P') {
      if (phase === 'running') pauseGame(true); else if (phase === 'paused') resumeGame();
    } else if (e.key === 'Escape') {
      if (phase === 'running') pauseGame(true);
      else if (phase === 'over' && dialogShown) backToIdle();
    } else if (e.key === 'Enter' && phase === 'idle' && document.activeElement === stage) {
      e.preventDefault(); startGame();
    }
  });
  function primaryFromButton(e, btn) { e.preventDefault(); btn.click(); }
  document.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowDown') down = false;
    if ((phase === 'running' || phase === 'paused') && isJumpKey(e) && engaged() && !typing(e)) e.preventDefault();
  });

  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button, a, .game-dlg')) return;
    if (phase === 'running') {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      hop();
      try { stage.focus({ preventScroll: true }); } catch (err) {}
    }
  });
  stage.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('button, a, .game-dlg')) return;
    if (phase === 'idle') startGame();
    else if (phase === 'paused') resumeGame();
  });

  if (el.start) el.start.addEventListener('click', startGame);
  if (el.pauseBtn) el.pauseBtn.addEventListener('click', function () { if (phase === 'running') pauseGame(true); else if (phase === 'paused') resumeGame(); });
  if (el.retry) el.retry.addEventListener('click', function () { if (phase === 'over') startGame(); });
  if (el.close) el.close.addEventListener('click', backToIdle);
  if (el.sound) {
    var syncSound = function () {
      el.sound.setAttribute('aria-pressed', String(soundOn));
      el.sound.textContent = soundOn ? 'Suara: nyala' : 'Suara: mati';
    };
    syncSound();
    el.sound.addEventListener('click', function () {
      soundOn = !soundOn; syncSound();
      try { localStorage.setItem('kaktusSound', soundOn ? '1' : '0'); } catch (e) {}
      if (soundOn) sfx.start();
    });
  }
  if (el.resetBest) el.resetBest.addEventListener('click', function () {
    best = 0; try { localStorage.removeItem('kaktusBest'); } catch (e) {}
    syncUI(); setStatus('Rekor dihapus');
  });

  // pause saat arena keluar layar atau tab disembunyikan
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (!visible) { if (phase === 'running') pauseGame(false); }
      else ensureLoop();
    }, { threshold: .25 }).observe(stage);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (phase === 'running') pauseGame(false); }
    else ensureLoop();
  });

  // ikut tema situs
  new MutationObserver(function () { setGoal(); ensureLoop(); draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); }).observe(stage);
  else window.addEventListener('resize', resize);

  /* ---------- Mulai ---------- */
  prepare();
  setGoal(); nightT = nightGoal;
  resize();
  syncUI();
  setStatus('Siap main');
  setCaption('Ketuk kaktusnya atau tekan <kbd>Spasi</kbd> untuk main', 'is-big');
  ensureLoop();

  // Kait uji (hanya baca dan melangkah, tidak mengubah tampilan)
  window.KaktusLoncat = {
    constants: { JUMP_T: JUMP_T, JUMP_H: JUMP_H, DINO_X: DINO_X, DINO_W: DINO_W, GROUND: GROUND, RANGE: RANGE },
    state: function () { return { phase: phase, speed: speed, score: score, saved: saved, worldW: worldW, P: P, cacti: cacti.map(function (c) { return { x: c.x, w: c.w, lift: c.lift, hopped: c.hopped, air: c.air, done: c.done, n: c.n }; }) }; },
    step: function (dt) { update(dt); },
    start: startGame, hop: hop, draw: draw,
    sprites: { dinoRows: dinoRows, CAC_IDLE: CAC_IDLE, CAC_AIR: CAC_AIR, CAC_FLOWER: CAC_FLOWER, DINO_HEAD: DINO_HEAD, DINO_BODY: DINO_BODY, DINO_LEGS: DINO_LEGS, DINO_HEAD_BITE: DINO_HEAD_BITE, CLOUD: CLOUD }
  };
})();
