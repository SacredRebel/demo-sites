/* Shared lightweight CGI physics layer for demo sites.
   Custom canvas 2D verlet/spring engine. No libraries, no build.
   Usage: <script defer src="/assets/physics.js" data-physics="SLUG"></script>
   Slugs: place-to-be, bombshell-salon, gv-tailoring, merrihews,
          boulevard-coffee, william-leaf, groomickey, index (fallback). */
(function () {
  'use strict';

  var script = document.currentScript ||
    document.querySelector('script[data-physics]');
  var slug = String(
    (script && script.getAttribute('data-physics')) ||
    (document.body && (document.body.dataset.physics ||
                       document.body.dataset.slug)) ||
    'index'
  ).toLowerCase().trim();

  /* Reduced motion: no canvas animation at all. */
  if (window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  var PALETTES = {
    'place-to-be':     ['#f7ead2', '#e8b04b', '#2b2118'],
    'bombshell-salon': ['#171412', '#f3ead9', '#c9a227'],
    'gv-tailoring':    ['#16233f', '#f2ead8', '#c9a227'],
    'merrihews':       ['#1e3d2f', '#f4ecd9', '#c96f4a'],
    'boulevard-coffee':['#f6efe3', '#3a2a1e', '#8a9a7b'],
    'william-leaf':    ['#1c1a17', '#b08d4f', '#f1e8d6'],
    'groomickey':      ['#faf6ee', '#14666b', '#ff7a66'],
    'index':           ['#14120f', '#c9a227', '#f3ead9']
  };
  var P = PALETTES[slug] || PALETTES.index;
  var FINE = window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches;

  /* ---------- small helpers ---------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' +
      (n & 255) + ',' + a + ')';
  }

  /* =====================================================================
     Spring transforms: magnetic buttons + card tilt (fine pointer only).
     One shared spring integrator; transform-only, original inline
     transform restored when the spring settles back to rest.
     ===================================================================== */
  var springs = new Map();
  var springRaf = 0;

  function springLoop() {
    springRaf = 0;
    springs.forEach(function (s, el) {
      var k = 0.16, damp = 0.70, moving = false;
      ['tx', 'ty', 'rx', 'ry'].forEach(function (key) {
        var vKey = 'v' + key;
        s[vKey] += (s['t' + key] - s[key]) * k;
        s[vKey] *= damp;
        s[key] += s[vKey];
        if (Math.abs(s['t' + key] - s[key]) > 0.01 ||
            Math.abs(s[vKey]) > 0.01) moving = true;
      });
      var t = '';
      if (s.rx || s.ry) {
        t = 'perspective(850px) rotateX(' + s.rx.toFixed(2) +
            'deg) rotateY(' + s.ry.toFixed(2) + 'deg) ';
      }
      t += 'translate3d(' + s.tx.toFixed(2) + 'px,' +
           s.ty.toFixed(2) + 'px,0)';
      el.style.transform = (s.orig ? s.orig + ' ' : '') + t;
      if (!moving && !s.ttx && !s.tty && !s.trx && !s.try) {
        el.style.transform = s.orig;
        el.classList.remove('phys-magnetic', 'phys-tilt');
        springs.delete(el);
      } else if (moving) {
        springRaf = springRaf || requestAnimationFrame(springLoop);
      }
    });
    if (springs.size && !springRaf) {
      springRaf = requestAnimationFrame(springLoop);
    }
  }

  function springTo(el, tx, ty, rx, ry, cls) {
    var s = springs.get(el);
    if (!s) {
      s = { tx: 0, ty: 0, rx: 0, ry: 0, vtx: 0, vty: 0, vrx: 0, vry: 0,
            ttx: 0, tty: 0, trx: 0, try: 0, orig: el.style.transform || '' };
      springs.set(el, s);
      el.classList.add(cls);
    }
    s.ttx = tx; s.tty = ty; s.trx = rx; s.try = ry;
    if (!springRaf) springRaf = requestAnimationFrame(springLoop);
  }

  function animated(el) {
    try {
      var cs = getComputedStyle(el);
      return cs.animationName && cs.animationName !== 'none';
    } catch (e) { return false; }
  }

  function initSprings() {
    if (!FINE) return;
    var seen = new Set();
    /* Magnetic: subtle pull toward cursor, max 4px, spring return. */
    document.querySelectorAll(
      '.btn, a[class*="cta"], button[class*="primary"], .btn-primary'
    ).forEach(function (el) {
      if (seen.has(el) || animated(el)) return;
      seen.add(el);
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width) return;
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        springTo(el, clamp(dx * 8, -4, 4), clamp(dy * 8, -4, 4),
                 0, 0, 'phys-magnetic');
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        springTo(el, 0, 0, 0, 0, 'phys-magnetic');
      }, { passive: true });
    });
    /* Card tilt: max 3deg, spring return, skip nested/animated cards. */
    var cards = Array.prototype.slice.call(
      document.querySelectorAll('[class*="card"]')).slice(0, 40);
    cards.forEach(function (el) {
      if (seen.has(el) || animated(el)) return;
      var r0 = el.getBoundingClientRect();
      if (r0.width < 90 || r0.height < 60) return;
      if (el.parentElement &&
          /card/.test(el.parentElement.className || '')) return;
      seen.add(el);
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width) return;
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        springTo(el, 0, 0, clamp(-dy * 6, -3, 3), clamp(dx * 6, -3, 3),
                 'phys-tilt');
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        springTo(el, 0, 0, 0, 0, 'phys-tilt');
      }, { passive: true });
    });
  }

  /* =====================================================================
     Confetti: fixed canvas, bursts on form submit and when a success
     element becomes visible. Brand colours, brief (~1.6s).
     ===================================================================== */
  var confetti = { canvas: null, ctx: null, pieces: [], raf: 0, last: 0 };

  function confettiCanvas() {
    if (confetti.canvas) return confetti.canvas;
    var c = document.createElement('canvas');
    c.className = 'phys-confetti';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    confetti.canvas = c;
    confetti.ctx = c.getContext('2d');
    return c;
  }

  function burstConfetti(x, y) {
    var now = performance.now();
    if (now - confetti.last < 1200) return; /* dedupe submit+observer */
    confetti.last = now;
    var c = confettiCanvas();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
    var colors = [P[0], P[1], P[2], '#ffffff'];
    for (var i = 0; i < 90; i++) {
      var a = rand(-Math.PI, 0), sp = rand(3, 11);
      confetti.pieces.push({
        x: x + rand(-30, 30), y: y,
        vx: Math.cos(a) * sp + rand(-1.5, 1.5),
        vy: Math.sin(a) * sp - rand(2, 6),
        w: rand(4, 9), h: rand(3, 6), r: rand(0, 6.28),
        vr: rand(-0.25, 0.25), life: 1, decay: rand(0.008, 0.016),
        color: pick(colors), round: Math.random() < 0.3
      });
    }
    if (!confetti.raf) confetti.raf = requestAnimationFrame(confettiStep);
  }

  function confettiStep() {
    confetti.raf = 0;
    var ctx = confetti.ctx, c = confetti.canvas;
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confetti.pieces = confetti.pieces.filter(function (p) {
      p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.decay;
      if (p.life <= 0 || p.y > window.innerHeight + 20) return false;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
      return true;
    });
    if (confetti.pieces.length) {
      confetti.raf = requestAnimationFrame(confettiStep);
    } else if (c && c.parentNode) {
      c.parentNode.removeChild(c);
      confetti.canvas = null; confetti.ctx = null;
    }
  }

  function isVisible(el) {
    if (!el || !el.getClientRects().length) return false;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' &&
      parseFloat(cs.opacity || '1') > 0.05;
  }

  function initConfetti() {
    document.addEventListener('submit', function (e) {
      var form = e.target;
      var r = form && form.getBoundingClientRect
        ? form.getBoundingClientRect() : null;
      var x = r ? r.left + r.width / 2 : window.innerWidth / 2;
      var y = r ? Math.max(r.top, 60) : window.innerHeight / 3;
      setTimeout(function () { burstConfetti(x, y); }, 60);
    }, true);

    var wasVisible = new WeakSet();
    var successSel = '[class*="success"], [id*="success"]';
    document.querySelectorAll(successSel).forEach(function (el) {
      if (isVisible(el)) wasVisible.add(el); /* don't fire on page load */
    });
    var queued = false;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        document.querySelectorAll(successSel).forEach(function (el) {
          var vis = isVisible(el);
          if (vis && !wasVisible.has(el)) {
            wasVisible.add(el);
            var r = el.getBoundingClientRect();
            burstConfetti(r.left + r.width / 2,
                          Math.max(r.top, 60));
          } else if (!vis) {
            wasVisible.delete(el);
          }
        });
      });
    });
    if (document.body) {
      mo.observe(document.body, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['class', 'style', 'hidden']
      });
    }
  }

  /* =====================================================================
     Hero canvas engine.
     ===================================================================== */
  var hero = document.querySelector('.hero') ||
    document.querySelector('main section') ||
    document.querySelector('main') ||
    document.querySelector('section');

  initConfetti();
  initSprings();
  if (!hero) return; /* confetti + springs still work without a hero */

  hero.classList.add('phys-host');
  if (getComputedStyle(hero).position === 'static') {
    hero.classList.add('phys-hero');
  }
  Array.prototype.forEach.call(hero.children, function (child) {
    if (getComputedStyle(child).position === 'static') {
      child.classList.add('phys-above');
    }
  });

  var canvas = document.createElement('canvas');
  canvas.className = 'phys-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var W = 0, H = 0, DPR = 1;
  var time = 0, lastTs = 0, raf = 0, onScreen = true;
  var windX = 0, scrollVel = 0, lastScrollY = window.scrollY || 0;
  var pointer = { x: -999, y: -999, vx: 0, vy: 0, inside: false };
  var bursts = [], ripples = [], paws = [];
  var S = {}; /* per-brand state */

  function count(base) {
    var area = clamp((W * H) / 650000, 0.4, 1.25);
    var cores = navigator.hardwareConcurrency || 4;
    var cpu = cores <= 4 ? 0.65 : (cores >= 8 ? 1.1 : 1);
    return Math.max(6, Math.round(base * area * cpu));
  }

  /* ---------- entity factories ---------- */
  function makeBody(rMin, rMax, pile) {
    return {
      x: rand(30, Math.max(60, W - 30)), y: rand(-H * 0.9, H * 0.25),
      vx: rand(-0.6, 0.6), vy: rand(0, 1.2),
      r: rand(rMin, rMax), a: rand(0, 6.28), va: rand(-0.03, 0.03),
      layer: pile ? (Math.random() * 3 | 0) : 0,
      shade: Math.random(), rest: false
    };
  }

  function makeRope(pinFx, points, seg) {
    var pts = [];
    for (var i = 0; i < points; i++) {
      pts.push({ x: pinFx * W, y: -6 + i * seg, px: pinFx * W,
                 py: -6 + i * seg });
    }
    return { pts: pts, seg: seg, pinFx: pinFx };
  }

  function initState() {
    S = { bodies: [], ropes: [], orbs: [], leaves: [], steam: [],
          gears: [], dots: [], ball: null, pendulum: null, boltTimer: 0 };
    bursts.length = 0; ripples.length = 0; paws.length = 0;
    var i, n;
    switch (slug) {
      case 'place-to-be':
        n = count(24);
        for (i = 0; i < n; i++) S.bodies.push(makeBody(17, 32, true));
        break;
      case 'bombshell-salon':
        n = count(44);
        for (i = 0; i < n; i++) S.orbs.push({
          x: rand(0, W), y: rand(0, H), r: rand(1.5, 4.5),
          vx: rand(-0.15, 0.15), vy: rand(-0.28, -0.06),
          ph: rand(0, 6.28), tw: rand(1.2, 3)
        });
        var strands = W < 560 ? 5 : 7;
        for (i = 0; i < strands; i++) {
          S.ropes.push(makeRope(0.08 + i * (0.84 / (strands - 1)),
                                15, Math.max(16, H * 0.038)));
        }
        break;
      case 'gv-tailoring':
        S.ropes.push(makeRope(0.16, 18, Math.max(18, H * 0.034)));
        S.pendulum = { fx: 0.84, len: Math.min(H * 0.66, 440),
                       angle: 0.55, vel: 0 };
        break;
      case 'merrihews':
        n = count(36);
        for (i = 0; i < n; i++) S.leaves.push({
          x: rand(0, W), y: rand(-H, H), r: rand(8, 17),
          vy: rand(0.45, 1.1), ph: rand(0, 6.28),
          a: rand(0, 6.28), va: rand(-0.02, 0.02),
          c: pick([P[2], '#7d9b6a', '#a8b98a', P[1], '#8fae7c'])
        });
        break;
      case 'boulevard-coffee':
        n = count(30);
        for (i = 0; i < n; i++) S.bodies.push(makeBody(10, 17, true));
        n = count(34);
        for (i = 0; i < n; i++) S.steam.push(newSteam(true));
        break;
      case 'william-leaf': {
        var m = Math.min(W, H);
        var defs = [
          [0.14, 0.30, 0.17, 1], [0.34, 0.52, 0.24, -1],
          [0.62, 0.30, 0.15, 1], [0.84, 0.55, 0.21, -1],
          [0.50, 0.82, 0.13, 1], [0.08, 0.78, 0.11, -1]
        ];
        S.gears = defs.map(function (d) {
          return { fx: d[0], fy: d[1], r: Math.max(30, d[2] * m),
                   dir: d[3], a: rand(0, 6.28),
                   teeth: 9 + (Math.random() * 4 | 0), torque: 0 };
        });
        S.torque = 0;
        break;
      }
      case 'groomickey': {
        var br = clamp(Math.min(W, H) * 0.075, 26, 46);
        S.ball = { x: W * 0.72, y: H * 0.35, vx: -2.4, vy: 0, r: br,
                   a: 0, grabbed: false, pawTimer: 0 };
        break;
      }
      default: /* index */
        n = count(64);
        for (i = 0; i < n; i++) S.dots.push({
          x: rand(0, W), y: rand(0, H), vx: rand(-0.18, 0.18),
          vy: rand(-0.12, 0.12), r: rand(1, 2.6), ph: rand(0, 6.28)
        });
        S.routes = [0.22, 0.5, 0.78].map(function (fy, ri) {
          return { fy: fy, ph: ri * 2.1, dots: 9 };
        });
    }
  }

  function newSteam(anywhere) {
    var base = pick([0.18, 0.5, 0.82]);
    return {
      x: W * base + rand(-26, 26),
      y: anywhere ? rand(H * 0.25, H) : H + rand(4, 30),
      r: rand(7, 16), vy: rand(0.5, 1.1),
      ph: rand(0, 6.28), life: rand(0.4, 1)
    };
  }

  /* ---------- sizing / resize (scale entities, never re-drop) ---------- */
  function resize() {
    var rect = hero.getBoundingClientRect();
    var nw = Math.max(50, hero.clientWidth || rect.width);
    var nh = Math.max(50, hero.clientHeight || rect.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    if (W && H && (nw !== W || nh !== H)) {
      var sx = nw / W, sy = nh / H;
      [S.bodies, S.orbs, S.leaves, S.steam, S.dots].forEach(function (arr) {
        (arr || []).forEach(function (e) { e.x *= sx; e.y *= sy; });
      });
      (S.ropes || []).forEach(function (rope) {
        rope.pts.forEach(function (pt) {
          pt.x *= sx; pt.px *= sx; pt.y *= sy; pt.py *= sy;
        });
      });
      if (S.ball) { S.ball.x *= sx; S.ball.y *= sy; }
      if (S.gears) {
        var m = Math.min(nw, nh);
        S.gears.forEach(function (g) { g.r = Math.max(30, g.r * (m / Math.min(W, H))); });
      }
      if (S.pendulum) S.pendulum.len = Math.min(nh * 0.66, 440);
    }
    W = nw; H = nh;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
  }

  /* ---------- generic burst particles / ripples ---------- */
  function spawnBurst(x, y, opts) {
    opts = opts || {};
    var n = opts.n || 22;
    for (var i = 0; i < n; i++) {
      var a = rand(0, 6.283), sp = rand(0.3, opts.speed || 2.4);
      bursts.push({
        x: x, y: y, vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (opts.lift || 0),
        r: rand(opts.rMin || 2, opts.rMax || 6),
        life: 1, decay: rand(0.012, 0.03),
        color: pick(opts.colors || [P[1], P[2]]),
        grow: opts.grow || 0, grav: opts.grav || 0,
        square: !!opts.square, a: rand(0, 6.28), va: rand(-0.2, 0.2)
      });
    }
    if (bursts.length > 320) bursts.splice(0, bursts.length - 320);
  }

  function impulse(x, y, radius, power) {
    (S.bodies || []).forEach(function (b) {
      var dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < radius) {
        var f = (1 - d / radius) * power;
        b.vx += (dx / d) * f; b.vy += (dy / d) * f - f * 0.35;
        b.va += rand(-0.06, 0.06); b.rest = false;
      }
    });
  }

  /* ---------- shape painters ---------- */
  function drawCroissant(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.a);
    var s = b.r / 28;
    ctx.scale(s, s);
    ctx.lineWidth = 1.7 / s * 0.9;
    for (var i = -2; i <= 2; i++) {
      var lx = i * 11.5, ly = Math.abs(i) * Math.abs(i) * 2.4 - 2;
      var lr = 13.5 - Math.abs(i) * 2.3;
      ctx.beginPath();
      ctx.ellipse(lx, ly, lr * 0.78, lr, i * 0.42, 0, 6.283);
      ctx.fillStyle = i === 0 ? '#e8b04b'
        : (Math.abs(i) === 1 ? '#dda13e' : '#c98a2e');
      ctx.fill();
      ctx.strokeStyle = hexA(P[2], 0.75);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, -3, 7, 10, 0, 0, 6.283);
    ctx.fillStyle = hexA('#f7ead2', 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawBean(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.a);
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r, b.r * 0.72, 0, 0, 6.283);
    ctx.fillStyle = b.shade < 0.33 ? '#3a2a1e'
      : (b.shade < 0.66 ? '#4c3624' : '#5d422a');
    ctx.fill();
    ctx.strokeStyle = hexA(P[0], 0.5);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-b.r * 0.85, 0);
    ctx.bezierCurveTo(-b.r * 0.3, -b.r * 0.42, b.r * 0.3, b.r * 0.42,
                      b.r * 0.85, 0);
    ctx.strokeStyle = hexA(P[0], 0.85);
    ctx.lineWidth = Math.max(1.4, b.r * 0.13);
    ctx.stroke();
    ctx.restore();
  }

  function drawLeaf(l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.a);
    var r = l.r;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.85, -r * 0.35, r * 0.7, r * 0.6, 0, r);
    ctx.bezierCurveTo(-r * 0.7, r * 0.6, -r * 0.85, -r * 0.35, 0, -r);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = l.c;
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = hexA(P[0], 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.14, 0, 0, r * 0.92);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawGear(g) {
    var x = g.fx * W, y = g.fy * H, r = g.r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(g.a);
    var root = r * 0.82, steps = g.teeth * 4;
    ctx.beginPath();
    for (var i = 0; i <= steps; i++) {
      var phase = i % 4;
      var rr = (phase === 1 || phase === 2) ? r : root;
      var a = (i / steps) * 6.283;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = hexA(P[1], 0.16);
    ctx.fill();
    ctx.strokeStyle = hexA(P[1], 0.85);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, 6.283);
    ctx.strokeStyle = hexA(P[1], 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (var s = 0; s < 4; s++) {
      var sa = s * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * r * 0.2, Math.sin(sa) * r * 0.2);
      ctx.lineTo(Math.cos(sa) * r * 0.55, Math.sin(sa) * r * 0.55);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, 6.283);
    ctx.fillStyle = hexA(P[1], 0.9);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.08, 0, 6.283);
    ctx.fillStyle = P[0];
    ctx.fill();
    ctx.restore();
  }

  function drawPaw(x, y, r, a, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.62, r * 0.5, 0, 0, 6.283);
    ctx.fill();
    [[-0.62, -0.32], [-0.22, -0.55], [0.22, -0.55], [0.62, -0.32]]
      .forEach(function (t) {
        ctx.beginPath();
        ctx.ellipse(t[0] * r, t[1] * r, r * 0.24, r * 0.3,
                    t[0] * 0.5, 0, 6.283);
        ctx.fill();
      });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawSparkle(x, y, r, alpha, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
    ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
    ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
    ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function shadow(x, y, r, floorY) {
    var hgt = clamp(1 - (floorY - y) / (H * 0.7), 0.08, 0.4);
    ctx.beginPath();
    ctx.ellipse(x, floorY + r * 0.55, r * 0.95, r * 0.24, 0, 0, 6.283);
    ctx.fillStyle = 'rgba(0,0,0,' + (hgt * 0.45) + ')';
    ctx.fill();
  }

  /* ---------- verlet ropes (hair strands / tailor thread) ---------- */
  function stepRope(rope, f, sway, gravity) {
    var pts = rope.pts;
    pts[0].x = rope.pinFx * W; pts[0].y = -6;
    pts[0].px = pts[0].x; pts[0].py = pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i];
      var vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
      p.px = p.x; p.py = p.y;
      var swayF = Math.sin(time * 1.4 + i * 0.55 + rope.pinFx * 9) * sway;
      p.x += vx + (swayF + windX * 0.6) * f * (i / pts.length);
      p.y += vy + gravity * f;
      if (pointer.inside) {
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < 11025 && d2 > 1) {
          var d = Math.sqrt(d2), push = (105 - d) / 105 * 2.2;
          p.x += (dx / d) * push + pointer.vx * 0.04;
          p.y += (dy / d) * push * 0.5;
        }
      }
    }
    for (var iter = 0; iter < 3; iter++) {
      pts[0].x = rope.pinFx * W; pts[0].y = -6;
      for (var j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j];
        var ddx = b.x - a.x, ddy = b.y - a.y;
        var dist = Math.hypot(ddx, ddy) || 0.001;
        var diff = (dist - rope.seg) / dist;
        if (j === 1) {
          b.x -= ddx * diff; b.y -= ddy * diff;
        } else {
          a.x += ddx * diff * 0.5; a.y += ddy * diff * 0.5;
          b.x -= ddx * diff * 0.5; b.y -= ddy * diff * 0.5;
        }
      }
    }
  }

  function drawRope(rope, colors, width, alpha) {
    var pts = rope.pts;
    for (var i = 1; i < pts.length; i++) {
      var t = i / pts.length;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      var mx = (pts[i - 1].x + pts[i].x) / 2;
      var my = (pts[i - 1].y + pts[i].y) / 2;
      ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, mx, my);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = hexA(colors[i % colors.length],
                             alpha * (1 - t * 0.35));
      ctx.lineWidth = Math.max(0.7, width * (1 - t * 0.65));
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  /* ---------- per-brand update + draw ---------- */
  function stepBodies(f, gravity, bounce, painter) {
    var bodies = S.bodies;
    var i, j, b;
    for (i = 0; i < bodies.length; i++) {
      b = bodies[i];
      if (!b.rest) {
        b.vy += gravity * f;
        b.vx += windX * 0.012 * f;
        b.x += b.vx * f; b.y += b.vy * f; b.a += b.va * f;
        if (b.x < b.r) { b.x = b.r; b.vx *= -bounce; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -bounce; }
        var floorY = H - b.r * 0.72 - b.layer * b.r * 0.55 - 4;
        if (b.y > floorY) {
          b.y = floorY;
          if (Math.abs(b.vy) > 1.1) {
            b.vy *= -bounce;
            b.va += b.vx * 0.004;
          } else {
            b.vy = 0;
            b.vx *= 0.82; b.va *= 0.7;
            if (Math.abs(b.vx) < 0.04 && Math.abs(b.va) < 0.002) {
              b.rest = true;
            }
          }
        }
      }
    }
    /* cheap circle separation so the pile reads as a pile */
    for (i = 0; i < bodies.length; i++) {
      for (j = i + 1; j < bodies.length; j++) {
        var a = bodies[i], c = bodies[j];
        var dx = c.x - a.x, dy = c.y - a.y;
        var min = (a.r + c.r) * 0.82;
        var d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < min * min) {
          var d = Math.sqrt(d2), push = (min - d) / d * 0.32;
          if (!a.rest) { a.x -= dx * push; a.y -= dy * push * 0.5; }
          if (!c.rest) { c.x += dx * push; c.y += dy * push * 0.5; }
        }
      }
    }
    for (i = 0; i < bodies.length; i++) {
      b = bodies[i];
      shadow(b.x, b.y, b.r, H - b.r * 0.72 - b.layer * b.r * 0.55 - 4);
      painter(b);
    }
  }

  function drawBursts(f) {
    bursts = bursts.filter(function (p) {
      p.vy += p.grav * f;
      p.vx *= 0.97; p.vy *= 0.97;
      p.x += p.vx * f; p.y += p.vy * f;
      p.r += p.grow * f; p.a += p.va * f;
      p.life -= p.decay * f;
      if (p.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = clamp(p.life, 0, 1) * 0.9;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      if (p.square) ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
      else { ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.283); ctx.fill(); }
      ctx.restore();
      return true;
    });
    ctx.globalAlpha = 1;
    ripples = ripples.filter(function (r) {
      r.r += 2.6 * f; r.alpha -= 0.02 * f;
      if (r.alpha <= 0) return false;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, 6.283);
      ctx.strokeStyle = hexA(r.color, r.alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      return true;
    });
  }

  function frame(ts) {
    raf = 0;
    if (!onScreen || document.hidden) { lastTs = 0; return; }
    if (!lastTs) lastTs = ts;
    var dt = clamp((ts - lastTs) / 1000, 0.001, 0.05);
    lastTs = ts;
    time += dt;
    var f = dt * 60; /* frame factor, 1 at 60fps */

    /* scroll velocity -> subtle wind / torque, decays */
    var sy = window.scrollY || 0;
    scrollVel = scrollVel * 0.85 + (sy - lastScrollY) * 0.15;
    lastScrollY = sy;
    windX = clamp(windX * 0.94 +
      clamp(scrollVel * 0.02, -1.4, 1.4) * 0.06, -2.2, 2.2);
    pointer.vx *= 0.9; pointer.vy *= 0.9;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var i;
    switch (slug) {
      case 'place-to-be':
        stepBodies(f, 0.24, 0.38, drawCroissant);
        break;

      case 'bombshell-salon': {
        for (i = 0; i < S.ropes.length; i++) {
          stepRope(S.ropes[i], f, 0.14, 0.16);
          drawRope(S.ropes[i], [P[2], '#8a6a3b', P[1]], 3.2, 0.55);
        }
        S.orbs.forEach(function (o) {
          o.x += (o.vx + windX * 0.25 +
                  Math.sin(time * 0.9 + o.ph) * 0.12) * f;
          o.y += o.vy * f;
          if (o.y < -14) { o.y = H + 14; o.x = rand(0, W); }
          if (o.x < -14) o.x = W + 14;
          if (o.x > W + 14) o.x = -14;
          var tw = 0.55 + 0.45 * Math.sin(time * o.tw + o.ph);
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r * 4.2, 0, 6.283);
          ctx.fillStyle = hexA(P[2], 0.07 * tw);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r * 2, 0, 6.283);
          ctx.fillStyle = hexA(P[2], 0.16 * tw);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r, 0, 6.283);
          ctx.fillStyle = hexA(P[1], 0.85 * tw);
          ctx.fill();
          if (o.r > 3.4) {
            drawSparkle(o.x, o.y, o.r * 3.4, 0.5 * tw, P[2]);
          }
        });
        break;
      }

      case 'gv-tailoring': {
        /* stitch dashes flowing along a chalk curve */
        ctx.save();
        ctx.setLineDash([11, 9]);
        ctx.lineDashOffset = -time * 34;
        ctx.beginPath();
        ctx.moveTo(-20, H * 0.86);
        ctx.bezierCurveTo(W * 0.3, H * 0.72, W * 0.68, H * 0.98,
                          W + 20, H * 0.8);
        ctx.strokeStyle = hexA(P[1], 0.5);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        /* measuring-tape pendulum */
        var pend = S.pendulum;
        var acc = -(0.045 / (pend.len / 300)) * Math.sin(pend.angle) +
                  windX * 0.0006;
        pend.vel = (pend.vel + acc * f) * 0.995;
        pend.angle += pend.vel * f;
        var px = pend.fx * W, py = -8;
        var ex = px + Math.sin(pend.angle) * pend.len;
        var ey = py + Math.cos(pend.angle) * pend.len;
        var ang = Math.atan2(ey - py, ex - px);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = hexA(P[1], 0.92);
        ctx.fillRect(0, -13, pend.len, 26);
        ctx.strokeStyle = hexA(P[0], 0.8);
        ctx.lineWidth = 1.4;
        ctx.strokeRect(0, -13, pend.len, 26);
        ctx.strokeStyle = hexA(P[0], 0.85);
        for (var tx = 14; tx < pend.len - 6; tx += 16) {
          var tall = (tx % 80 < 16);
          ctx.beginPath();
          ctx.moveTo(tx, -13);
          ctx.lineTo(tx, tall ? 2 : -4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tx, 13);
          ctx.lineTo(tx, tall ? -2 : 4);
          ctx.stroke();
        }
        ctx.fillStyle = P[2];
        ctx.fillRect(pend.len - 8, -15, 8, 30);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, 6.283);
        ctx.fillStyle = P[2];
        ctx.fill();

        /* thread rope + needle */
        var rope = S.ropes[0];
        stepRope(rope, f, 0.1, 0.14);
        drawRope(rope, [P[2], P[1]], 2.1, 0.9);
        var pts = rope.pts;
        var end = pts[pts.length - 1], prev = pts[pts.length - 3];
        var na = Math.atan2(end.y - prev.y, end.x - prev.x);
        ctx.save();
        ctx.translate(end.x, end.y);
        ctx.rotate(na);
        ctx.beginPath();
        ctx.moveTo(-4, -2.6);
        ctx.quadraticCurveTo(20, -1.6, 38, 0);
        ctx.quadraticCurveTo(20, 1.6, -4, 2.6);
        ctx.quadraticCurveTo(-9, 0, -4, -2.6);
        ctx.fillStyle = '#d9dee6';
        ctx.fill();
        ctx.strokeStyle = hexA(P[0], 0.7);
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(3, 0, 5.5, 1.7, 0, 0, 6.283);
        ctx.strokeStyle = P[0];
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'merrihews': {
        var gust = Math.sin(time * 0.45) * 0.55 +
                   Math.sin(time * 1.3) * 0.2 + windX;
        S.leaves.forEach(function (l) {
          l.ph += 0.03 * f;
          l.x += (Math.sin(l.ph) * 0.9 + gust * 0.8) * f;
          l.y += (l.vy + Math.cos(l.ph * 1.4) * 0.22) * f;
          l.a += (l.va + Math.sin(l.ph) * 0.012) * f;
          if (pointer.inside) {
            var dx = l.x - pointer.x, dy = l.y - pointer.y;
            var d = Math.hypot(dx, dy);
            if (d < 120 && d > 1) {
              l.x += (dx / d) * 1.6 * f + pointer.vx * 0.03 * f;
              l.y += (dy / d) * 0.8 * f;
            }
          }
          if (l.y > H + 24) { l.y = -24; l.x = rand(0, W); }
          if (l.x > W + 30) l.x = -30;
          if (l.x < -30) l.x = W + 30;
          drawLeaf(l);
        });
        break;
      }

      case 'boulevard-coffee': {
        S.steam.forEach(function (st, idx) {
          st.ph += 0.025 * f;
          st.y -= st.vy * f;
          st.x += (Math.sin(st.ph * 2.2) * 0.45 + windX * 0.3) * f;
          st.r += 0.055 * f;
          st.life -= 0.0035 * f;
          if (st.y < H * 0.12 || st.life <= 0) {
            S.steam[idx] = newSteam(false);
            return;
          }
          var a = clamp(st.life, 0, 1) *
                  clamp((H - st.y) / (H * 0.5), 0, 1) * 0.16;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, 6.283);
          ctx.fillStyle = hexA('#ffffff', a);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(st.x - st.r * 0.3, st.y - st.r * 0.35,
                  st.r * 0.6, 0, 6.283);
          ctx.fillStyle = hexA(P[2], a * 0.5);
          ctx.fill();
        });
        stepBodies(f, 0.26, 0.42, drawBean);
        break;
      }

      case 'william-leaf': {
        S.torque = (S.torque || 0) * 0.94 +
                   clamp(scrollVel * 0.0016, -0.05, 0.05);
        S.gears.forEach(function (g) {
          g.a += (g.dir * (0.0035 + S.torque) * (60 / g.r)) * f * 8;
          drawGear(g);
        });
        S.boltTimer -= f;
        if (S.boltTimer <= 0) {
          S.boltTimer = rand(240, 520);
          var g0 = pick(S.gears);
          spawnBurst(g0.fx * W, g0.fy * H, {
            n: 7, speed: 1.6, colors: [P[1], P[2]],
            square: true, grav: 0.05, rMin: 3, rMax: 6
          });
        }
        break;
      }

      case 'groomickey': {
        var ball = S.ball;
        if (!ball.grabbed) {
          ball.vy += 0.3 * f;
          ball.x += ball.vx * f;
          ball.y += ball.vy * f;
          ball.a += (ball.vx / ball.r) * f;
          var floor = H - ball.r - 6;
          if (ball.y > floor) {
            ball.y = floor;
            if (Math.abs(ball.vy) > 1.4) {
              ball.vy *= -0.72;
              drawPaw(ball.x, floor + ball.r * 0.5, ball.r * 0.55,
                      ball.a, P[2], 0.5);
              paws.push({ x: ball.x, y: floor + ball.r * 0.5,
                          r: ball.r * 0.55, a: ball.a, life: 1,
                          c: P[2] });
            } else {
              ball.vy = 0;
              ball.vx *= 0.96;
              if (Math.abs(ball.vx) < 0.25) {
                /* keep it playful: gentle nudge when fully settled */
                ball.vx = (ball.x < W / 2 ? 1 : -1) * rand(1.6, 2.6);
                ball.vy = -rand(5, 7.5);
              }
            }
          }
          if (ball.x < ball.r) { ball.x = ball.r; ball.vx *= -0.82; }
          if (ball.x > W - ball.r) {
            ball.x = W - ball.r; ball.vx *= -0.82;
          }
          if (ball.y < ball.r) { ball.y = ball.r; ball.vy *= -0.7; }
          ball.pawTimer -= f;
          var speed = Math.hypot(ball.vx, ball.vy);
          if (ball.pawTimer <= 0 && speed > 3.4) {
            ball.pawTimer = 9;
            paws.push({ x: ball.x, y: ball.y + ball.r * 0.7,
                        r: ball.r * 0.42, a: ball.a, life: 0.8,
                        c: Math.random() < 0.5 ? P[1] : P[2] });
          }
        }
        paws = paws.filter(function (p) {
          p.life -= 0.012 * f;
          if (p.life <= 0) return false;
          drawPaw(p.x, p.y, p.r, p.a, p.c, p.life * 0.45);
          return true;
        });
        shadow(ball.x, ball.y, ball.r, H - ball.r - 6);
        /* ball: coral with teal swoosh + highlight */
        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.rotate(ball.a);
        ctx.beginPath();
        ctx.arc(0, 0, ball.r, 0, 6.283);
        ctx.fillStyle = P[2];
        ctx.fill();
        ctx.clip();
        ctx.beginPath();
        ctx.ellipse(0, ball.r * 0.55, ball.r * 1.05, ball.r * 0.5,
                    -0.35, 0, 6.283);
        ctx.fillStyle = P[1];
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-ball.r * 0.35, -ball.r * 0.42, ball.r * 0.34,
                    ball.r * 0.2, -0.6, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, 6.283);
        ctx.strokeStyle = hexA(P[1], 0.55);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        break;
      }

      default: { /* index: particle field + flowing route dots */
        S.routes.forEach(function (route) {
          var y0 = route.fy * H;
          ctx.beginPath();
          ctx.moveTo(-20, y0);
          ctx.bezierCurveTo(W * 0.3, y0 - H * 0.16 + Math.sin(route.ph) * 30,
                            W * 0.7, y0 + H * 0.16, W + 20, y0 - 20);
          ctx.strokeStyle = hexA(P[1], 0.14);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          for (var dI = 0; dI < route.dots; dI++) {
            var t = ((time * 0.045 + dI / route.dots + route.ph) % 1);
            var mt = 1 - t;
            var bx = mt * mt * mt * -20 + 3 * mt * mt * t * W * 0.3 +
                     3 * mt * t * t * W * 0.7 + t * t * t * (W + 20);
            var by = mt * mt * mt * y0 +
                     3 * mt * mt * t * (y0 - H * 0.16 +
                       Math.sin(route.ph) * 30) +
                     3 * mt * t * t * (y0 + H * 0.16) +
                     t * t * t * (y0 - 20);
            ctx.beginPath();
            ctx.arc(bx, by, 2.2, 0, 6.283);
            ctx.fillStyle = hexA(P[1], 0.35 + 0.45 * Math.sin(t * 3.14));
            ctx.fill();
          }
        });
        S.dots.forEach(function (d) {
          d.x += (d.vx + windX * 0.2) * f;
          d.y += d.vy * f;
          if (d.x < -6) d.x = W + 6;
          if (d.x > W + 6) d.x = -6;
          if (d.y < -6) d.y = H + 6;
          if (d.y > H + 6) d.y = -6;
        });
        for (i = 0; i < S.dots.length; i++) {
          for (var j = i + 1; j < S.dots.length; j++) {
            var da = S.dots[i], db = S.dots[j];
            var ddx = da.x - db.x, ddy = da.y - db.y;
            var dd2 = ddx * ddx + ddy * ddy;
            if (dd2 < 8100) {
              ctx.beginPath();
              ctx.moveTo(da.x, da.y);
              ctx.lineTo(db.x, db.y);
              ctx.strokeStyle = hexA(P[1], (1 - dd2 / 8100) * 0.12);
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
        S.dots.forEach(function (d) {
          var tw = 0.5 + 0.5 * Math.sin(time * 1.6 + d.ph);
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, 6.283);
          ctx.fillStyle = hexA(P[2], 0.25 + 0.5 * tw);
          ctx.fill();
        });
      }
    }

    drawBursts(f);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!raf && onScreen && !document.hidden) {
      lastTs = 0;
      lastScrollY = window.scrollY || 0;
      scrollVel = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; lastTs = 0;
  }

  /* ---------- pointer interaction (passive; never traps scroll) ---------- */
  function heroPos(e) {
    var r = hero.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  hero.addEventListener('pointermove', function (e) {
    var p = heroPos(e);
    pointer.vx = clamp(p.x - pointer.x, -40, 40);
    pointer.vy = clamp(p.y - pointer.y, -40, 40);
    pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
    windX += clamp(pointer.vx * 0.004, -0.35, 0.35);
    if (slug === 'groomickey' && S.ball && S.ball.grabbed) {
      S.ball.vx = clamp(pointer.vx * 0.55, -16, 16);
      S.ball.vy = clamp(pointer.vy * 0.55, -16, 16);
      S.ball.x = clamp(p.x, S.ball.r, W - S.ball.r);
      S.ball.y = clamp(p.y, S.ball.r, H - S.ball.r);
      S.ball.a += pointer.vx * 0.01;
    }
  }, { passive: true });

  hero.addEventListener('pointerleave', function () {
    pointer.inside = false;
    pointer.x = -999; pointer.y = -999;
  }, { passive: true });

  hero.addEventListener('pointerdown', function (e) {
    var p = heroPos(e);
    pointer.x = p.x; pointer.y = p.y; pointer.inside = true;

    /* groomickey: grab only when the press lands on the ball itself */
    if (slug === 'groomickey' && S.ball) {
      var bd = Math.hypot(p.x - S.ball.x, p.y - S.ball.y);
      if (bd <= S.ball.r + 14) {
        S.ball.grabbed = true;
        S.ball.vx = 0; S.ball.vy = 0;
        hero.style.touchAction = 'none'; /* only while grabbed */
        if (hero.setPointerCapture) {
          try { hero.setPointerCapture(e.pointerId); } catch (err) {}
        }
        spawnBurst(p.x, p.y, { n: 8, speed: 1.4,
                                colors: [P[1], P[2]] });
        return;
      }
    }

    /* don't fire effects when tapping real controls */
    if (e.target.closest &&
        e.target.closest('a, button, input, select, textarea, label')) {
      return;
    }

    ripples.push({ x: p.x, y: p.y, r: 6, alpha: 0.55,
                   color: slug === 'place-to-be' ? P[2] : P[1] });
    switch (slug) {
      case 'place-to-be':
        spawnBurst(p.x, p.y, { n: 30, speed: 1.7, grow: 0.22,
          colors: ['#ffffff', P[0], hexA(P[1], 0.9)],
          rMin: 3, rMax: 9, lift: 0.5 });
        impulse(p.x, p.y, 190, 3.2);
        break;
      case 'bombshell-salon':
        spawnBurst(p.x, p.y, { n: 20, speed: 2.6,
          colors: [P[2], P[1]], rMin: 1.5, rMax: 3.5 });
        windX += rand(-0.8, 0.8);
        break;
      case 'gv-tailoring': {
        var rope = S.ropes[0];
        if (rope) {
          rope.pts.forEach(function (pt, idx) {
            if (idx > rope.pts.length / 2) {
              pt.px -= (p.x - pt.x) * 0.06;
              pt.py -= 2.2;
            }
          });
        }
        if (S.pendulum) S.pendulum.vel += (p.x > W / 2 ? -1 : 1) * 0.012;
        spawnBurst(p.x, p.y, { n: 10, speed: 1.6,
                                colors: [P[2], P[1]] });
        break;
      }
      case 'merrihews':
        windX += (p.x < W / 2 ? 1.6 : -1.6);
        spawnBurst(p.x, p.y, { n: 14, speed: 2,
          colors: [P[2], '#7d9b6a', P[1]], rMin: 2.5, rMax: 5 });
        break;
      case 'boulevard-coffee':
        impulse(p.x, p.y, 200, 3.6);
        spawnBurst(p.x, p.y, { n: 16, speed: 1.3, grow: 0.18,
          colors: ['#ffffff', P[2]], rMin: 3, rMax: 8, lift: 0.8 });
        break;
      case 'william-leaf':
        spawnBurst(p.x, p.y, { n: 18, speed: 3.4, square: true,
          colors: [P[1], P[2]], grav: 0.09, rMin: 3, rMax: 7 });
        S.torque = (S.torque || 0) + (p.x > W / 2 ? 0.02 : -0.02);
        break;
      case 'groomickey':
        if (S.ball) {
          var dx = p.x - S.ball.x, dy = p.y - S.ball.y;
          var d = Math.hypot(dx, dy) || 1;
          S.ball.vx += (dx / d) * 3.4;
          S.ball.vy += (dy / d) * 3.4 - 2.4;
        }
        spawnBurst(p.x, p.y, { n: 12, speed: 2,
                                colors: [P[1], P[2]] });
        break;
      default:
        spawnBurst(p.x, p.y, { n: 16, speed: 2.2,
                                colors: [P[1], P[2]] });
    }
  }, { passive: true });

  function releaseBall() {
    if (slug === 'groomickey' && S.ball && S.ball.grabbed) {
      S.ball.grabbed = false; /* velocity already tracked: throw */
      hero.style.touchAction = '';
    }
  }
  hero.addEventListener('pointerup', releaseBall, { passive: true });
  hero.addEventListener('pointercancel', releaseBall, { passive: true });

  /* ---------- lifecycle: resize, offscreen, tab visibility ---------- */
  resize();
  initState();
  start();

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(); start(); }, 120);
  }
  window.addEventListener('resize', onResize, { passive: true });
  if (window.ResizeObserver) {
    new ResizeObserver(onResize).observe(hero);
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) start(); else stop();
    }, { threshold: 0.02 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
})();
