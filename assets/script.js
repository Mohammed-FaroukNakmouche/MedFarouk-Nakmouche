/* Site behaviour: theme, email copy, mobile menu, local clock,
   the hero's live antenna-array field, and publication search. */
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var themeBtn = document.querySelector('.theme-btn');
  function labelTheme() {
    if (!themeBtn) return;
    var dark = root.getAttribute('data-theme') !== 'light';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
  }
  if (themeBtn) {
    labelTheme();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      labelTheme();
      if (window.__fieldColors) window.__fieldColors();
    });
  }

  /* ---------- Email copy ---------- */
  var emailBtn = document.querySelector('.email-btn');
  var status = document.querySelector('.copy-status');
  if (emailBtn) {
    emailBtn.addEventListener('click', function () {
      var address = emailBtn.getAttribute('data-email');
      function say(msg) {
        if (!status) return;
        status.textContent = msg;
        clearTimeout(say.t);
        say.t = setTimeout(function () { status.textContent = ''; }, 2500);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(address).then(function () { say('Email copied'); },
          function () { window.location.href = 'mailto:' + address; });
      } else {
        window.location.href = 'mailto:' + address;
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var year = document.getElementById('footer-year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Ottawa local time ---------- */
  var clock = document.getElementById('local-time');
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Toronto' }); } catch (e) {}
    var tick = function () { if (fmt) clock.textContent = fmt.format(new Date()) + ' in Ottawa'; };
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- Hero: live 8-element antenna array ----------
     Dots sample the instantaneous field of a linear array placed under the
     portrait. A progressive phase shift steers the beam toward the cursor
     (or sweeps slowly when there is no cursor). */
  var canvas = document.querySelector('canvas.field');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var hero = canvas.parentElement;
    var angleOut = document.getElementById('beam-angle');
    var N = 8, W = 0, H = 0, dpr = 1, pts = [], src = [], lambda = 64, k = 0;
    var steer = 0, target = 0, pointer = false, running = false, t0 = performance.now(), lastLabel = 0;
    var col = { dot: '92,225,255', el: '255,138,61' };

    window.__fieldColors = function () {
      var cs = getComputedStyle(root);
      var hex = function (v) {
        v = v.trim();
        if (v.charAt(0) !== '#') return null;
        var n = parseInt(v.slice(1), 16);
        return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
      };
      col.dot = hex(cs.getPropertyValue('--signal')) || col.dot;
      col.el = hex(cs.getPropertyValue('--live')) || col.el;
      if (!running) draw(performance.now());
    };

    function layout() {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var narrow = W < 760;
      lambda = narrow ? 44 : 64;
      k = 2 * Math.PI / lambda;
      var cx = narrow ? W * 0.5 : W * 0.76, cy = H - 6, d = lambda / 2;
      src = [];
      for (var i = 0; i < N; i++) src.push([cx + (i - (N - 1) / 2) * d, cy]);
      var gap = narrow ? 15 : 17;
      pts = [];
      for (var y = gap / 2; y < H; y += gap) {
        for (var x = gap / 2; x < W; x += gap) {
          var fade = narrow ? 0.7 : Math.min(1, Math.max(0.12, (x / W - 0.2) / 0.45));
          var pre = [];
          for (var j = 0; j < N; j++) {
            var dx = x - src[j][0], dy = y - src[j][1];
            var dist = Math.sqrt(dx * dx + dy * dy);
            pre.push(k * dist);
          }
          pts.push([x, y, fade, pre]);
        }
      }
      if (!running) draw(performance.now());
    }

    function draw(now) {
      if (!pts.length || !src.length) return;
      var t = (now - t0) / 1000;
      if (!pointer) target = Math.sin(t * 0.25) * 0.6;
      steer += (target - steer) * 0.06;
      var phase = Math.PI * Math.sin(steer);       /* k*d*sin(theta) with d = lambda/2 */
      var wt = t * 2 * Math.PI * 0.55;
      ctx.clearRect(0, 0, W, H);
      for (var p = 0; p < pts.length; p++) {
        var pt = pts[p], pre = pt[3], re = 0, im = 0;
        for (var j = 0; j < N; j++) {
          var a = pre[j] + j * phase;
          re += Math.cos(a); im += Math.sin(a);
        }
        var amp = Math.sqrt(re * re + im * im) / N;           /* array factor, 0..1 */
        var inst = (re * Math.cos(wt) + im * Math.sin(wt)) / N; /* travelling wavefronts */
        var v = amp * amp * (0.45 + 0.55 * Math.max(0, inst / (amp + 1e-6)));
        var alpha = (0.07 + Math.min(0.9, v * 1.5)) * pt[2];
        ctx.fillStyle = 'rgba(' + col.dot + ',' + alpha.toFixed(3) + ')';
        var s = 1.1 + v * 2.6;
        ctx.fillRect(pt[0] - s / 2, pt[1] - s / 2, s, s);
      }
      for (var e = 0; e < src.length; e++) {
        ctx.fillStyle = 'rgba(' + col.el + ',0.95)';
        ctx.fillRect(src[e][0] - 6, src[e][1] - 3, 12, 6);
      }
      if (angleOut && now - lastLabel > 120) {
        angleOut.textContent = (steer * 180 / Math.PI).toFixed(0) + '°';
        lastLabel = now;
      }
    }

    function loop(now) {
      if (!running) return;
      draw(now);
      requestAnimationFrame(loop);
    }
    function start() { if (running || reduceMotion) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }

    hero.addEventListener('pointermove', function (ev) {
      if (!src.length) return;
      var r = hero.getBoundingClientRect();
      var mid = src[Math.floor(N / 2)];
      var dx = ev.clientX - r.left - mid[0], dy = mid[1] - (ev.clientY - r.top);
      var th = Math.atan2(dx, Math.max(dy, 1));
      target = Math.max(-1.05, Math.min(1.05, th));
      pointer = true;
    });
    hero.addEventListener('pointerleave', function () { pointer = false; });

    window.__fieldColors();
    layout();
    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 150); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) { entries[0].isIntersecting ? start() : stop(); });
      io.observe(hero);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

  /* ---------- Publications search and filter ---------- */
  var search = document.getElementById('pub-search');
  if (!search) return;
  var pubs = Array.prototype.slice.call(document.querySelectorAll('.pub[data-kind]'));
  var years = Array.prototype.slice.call(document.querySelectorAll('.year-block[data-year]'));
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var count = document.getElementById('pub-count');
  var empty = document.getElementById('pub-empty');
  var kind = 'all';
  pubs.forEach(function (p) { p.dataset.text = p.textContent.toLowerCase(); });
  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    pubs.forEach(function (p) {
      var ok = (kind === 'all' || p.dataset.kind === kind) && (!q || p.dataset.text.indexOf(q) !== -1);
      p.hidden = !ok;
      if (ok) shown += 1;
    });
    years.forEach(function (y) { y.hidden = !y.querySelector('.pub[data-kind]:not([hidden])'); });
    if (count) count.textContent = shown === pubs.length ? 'Showing all ' + pubs.length + ' papers' : 'Showing ' + shown + ' of ' + pubs.length + ' papers';
    if (empty) empty.hidden = shown !== 0;
  }
  function setKind(k) {
    kind = k;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === k ? 'true' : 'false'); });
    apply();
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { setKind(b.dataset.filter); }); });
  search.addEventListener('input', apply);
  var clear = document.getElementById('pub-clear');
  if (clear) clear.addEventListener('click', function () { search.value = ''; setKind('all'); search.focus(); });
  apply();
})();
