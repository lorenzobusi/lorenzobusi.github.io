/* Pagina Grafica.
   Apertura: la parola GRAFICA tagliata in tre strisce che scorrono, ritagli dei poster che galleggiano.
   Poster 01 (table): i pezzi stanno sparsi sul tavolo e, scorrendo, volano al loro posto.
   Poster 02 (stack): i livelli sono esplosi in assonometria e, scorrendo, si richiudono.
   Quando il collage è finito parte il loop animato; poi entrano le informazioni. */
(() => {
  'use strict';

  const D = window.GRAFICA || {};
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const E = {
    out3: (t) => 1 - Math.pow(1 - t, 3),
    back: (t) => { const c = 1.3, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* niente */ } },
  };
  function rng(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  let vw = innerWidth, vh = innerHeight, sy = scrollY, lastSy = sy, vel = 0;
  let px = 0.5, py = 0.5;          // puntatore, 0..1
  const pad = () => parseFloat(getComputedStyle(root).getPropertyValue('--pad')) || 24;

  if (reduce) root.classList.add('g-static');

  /* ---------------- apertura ---------------- */
  const hero = document.querySelector('.g-hero');
  const word = document.querySelector('.g-word');
  const bands = word ? [...word.querySelectorAll('.band')] : [];
  function fitWord() {
    if (!word || !bands.length) return;
    word.style.setProperty('--fs', '100px');
    const w = bands[0].getBoundingClientRect().width;
    if (w > 0) word.style.setProperty('--fs', (100 * word.clientWidth / w) * 0.998 + 'px');
  }

  // ritagli che galleggiano: [poster, pezzo, centro x, centro y (0..1 dell'apertura), grandezza, rotazione, davanti?, profondità]
  const FLOATS = [
    ['sbwm', 'vinyl', 0.93, 0.12, 0.62, 0, 0, 0.25],
    ['sbwm', 'shoe-low', 0.12, 0.26, 0.95, -16, 0, 0.55],
    ['herp', 'beetle', 0.4, 0.2, 1.5, -22, 1, 0.8],
    ['sbwm', 'headphone', 0.6, 0.44, 1.25, 10, 0, 0.35],
    ['herp', 'lens', 0.72, 0.27, 0.75, 14, 1, 0.95],
    ['sbwm', 'wand', 0.28, 0.6, 1, 18, 1, 0.75],
    ['herp', 'snake-head', 0.66, 0.76, 0.8, -10, 1, 1.1],
    ['sbwm', 'mouth', 0.5, 0.1, 1.1, -7, 0, 0.45],
    ['herp', 'star', 0.08, 0.7, 1.6, 0, 0, 0.6],
    ['herp', 'eye', 0.2, 0.88, 1.5, 8, 1, 0.9],
  ];
  const floatEls = [];
  function buildFloats() {
    if (!hero || reduce) return;
    const back = hero.querySelector('.g-float-back'), front = hero.querySelector('.g-float-front');
    FLOATS.forEach((f, i) => {
      const d = D[f[0]]; if (!d) return;
      const q = d.pieces.find((p) => p[0] === f[1]); if (!q) return;
      const img = new Image();
      img.alt = ''; img.decoding = 'async'; img.draggable = false;
      img.src = d.dir + q[1] + '.webp';
      (f[6] ? front : back).appendChild(img);
      floatEls.push({ el: img, w: q[4], h: q[5], x: f[2], y: f[3], s: f[4], r: f[5], depth: f[7], ph: i * 1.7, spin: f[1] === 'vinyl', mobileHide: i >= 7 });
    });
  }
  function layoutFloats() {
    const hw = hero.clientWidth, hh = hero.clientHeight;
    const small = hw < 600;
    const k = Math.min(hw, hh * 1.3) / 1080 * (small ? 1.2 : 0.62);
    // sul telefono i ritagli stanno sopra al testo, non addosso
    const kick = hero.querySelector('.g-kicker');
    const free = small && kick ? kick.getBoundingClientRect().top - hero.getBoundingClientRect().top - 20 : hh;
    floatEls.forEach((f) => {
      const w = f.w * k * f.s, h = f.h * k * f.s;
      f.el.style.width = w + 'px';
      f.el.style.left = (f.x * hw - w / 2) + 'px';
      f.el.style.top = (f.y * free - h / 2) + 'px';
      f.el.style.display = (vw < 600 && f.mobileHide) ? 'none' : '';
    });
  }
  let heroOn = true;
  function updateHero(t) {
    const y = sy;
    bands.forEach((b, i) => {
      const dir = [-1, 1.5, -0.6][i];
      const x = dir * y * 0.32;
      const r = clamp(dir * y * 0.0035, -2.5, 2.5);
      b.style.transform = `translate3d(${x.toFixed(1)}px,0,0) rotate(${r.toFixed(3)}deg)`;
    });
    floatEls.forEach((f) => {
      const bob = Math.sin(t * 0.0007 + f.ph);
      const dx = (px - 0.5) * 40 * f.depth;
      const dy = -y * 0.55 * f.depth + bob * 9 + (py - 0.5) * 24 * f.depth;
      const r = f.spin ? (t * 0.012 + y * 0.25) % 360 : f.r + bob * 3 + y * 0.02 * f.depth;
      f.el.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg)`;
    });
  }

  /* ---------------- fascia ---------------- */
  const band = document.querySelector('.g-band .track');
  let bandHalf = 0;
  function layoutBand() { if (band) bandHalf = band.scrollWidth / 2; }
  function updateBand() {
    if (!band || !bandHalf) return;
    const x = -((sy * 0.45) % bandHalf);
    band.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  }

  /* ---------------- poster ---------------- */
  const W = 1080, H = 1528;
  const audioPref = () => store.get('g-audio') === '1';

  class Poster {
    constructor(sec) {
      this.sec = sec;
      this.key = sec.dataset.poster;
      this.mode = sec.dataset.mode;
      this.data = D[this.key];
      this.pin = sec.querySelector('.g-pin');
      this.stage = sec.querySelector('.g-stage');
      this.plane = sec.querySelector('.g-plane');
      this.card = sec.querySelector('.g-card');
      this.wrap = sec.querySelector('.g-pieces');
      this.video = sec.querySelector('.g-video');
      this.info = sec.querySelector('.g-info');
      this.count = sec.querySelector('.g-count');
      this.countB = sec.querySelector('.g-count b');
      this.marq = sec.querySelector('.g-marq span');
      this.audio = sec.querySelector('.g-audio');
      this.lens = sec.querySelector('.g-lens');
      this.items = (this.data ? this.data.pieces : []).map((q, k) => ({
        id: q[0], src: this.data.dir + q[1] + '.webp', x: q[2], y: q[3], w: q[4], h: q[5], k, spin: 0,
      }));
      this.N = this.items.length;
      this.loaded = false;
      this.visible = false;
      this.last = '';
      if (this.data) this.card.style.backgroundImage = `url(${this.data.dir}card.jpg)`;
      this.bindAudio();
      if (this.lens && finePointer && !reduce) this.bindLens();
      if (reduce) { this.video.controls = true; this.video.preload = 'metadata'; }
    }

    load() {
      if (this.loaded || reduce) return;
      this.loaded = true;
      const frag = document.createDocumentFragment();
      this.items.forEach((it) => {
        const img = new Image();
        img.alt = ''; img.decoding = 'async'; img.draggable = false;
        img.src = it.src;
        img.style.left = (it.x / W * 100) + '%';
        img.style.top = (it.y / H * 100) + '%';
        img.style.width = (it.w / W * 100) + '%';
        img.style.height = (it.h / H * 100) + '%';
        it.el = img;
        frag.appendChild(img);
      });
      this.wrap.appendChild(frag);
      if (this.mode === 'stack') {
        // un foglio trasparente per ogni piano dell'esploso, come i livelli di un file
        this.sheets = [];
        for (let t = 0; t < 7; t++) {
          const first = this.items.find((it) => Math.floor(it.k * 7 / this.N) === t);
          if (!first) continue;
          const sh = document.createElement('div');
          sh.className = 'g-sheet';
          sh.innerHTML = '<span>' + String(t + 1).padStart(2, '0') + '</span>';
          this.wrap.insertBefore(sh, first.el);
          this.sheets.push({ el: sh, t });
        }
      }
      this.video.preload = 'auto';
      this.video.load();
    }

    layout() {
      const ph = this.pin.clientHeight || vh;
      this.ph = ph;
      this.narrow = (vw <= 860 && vw / ph <= 1.2) || vw / ph <= 1;
      const sh = this.narrow ? Math.min(ph * 0.7, vw * 0.84 * H / W) : Math.min(ph * 0.8, vw * 0.4 * H / W);
      const sw = sh * W / H;
      this.sw = sw; this.sh = sh; this.k = sw / W;
      const st = this.stage.style;
      st.width = sw + 'px'; st.height = sh + 'px';
      st.marginLeft = (-sw / 2) + 'px'; st.marginTop = (-sh / 2) + 'px';
      const r = this.sec.getBoundingClientRect();
      this.top = r.top + sy;
      this.len = Math.max(1, this.sec.offsetHeight - ph);
      this.marqW = this.marq ? this.marq.getBoundingClientRect().width : 0;

      // dove stanno i pezzi prima di essere incollati
      const P = pad();
      const rx = vw / 2 - P * 0.5, ry = ph / 2 - 40;
      this.items.forEach((it) => {
        const rand = rng(this.key + it.id);
        const cx = (it.x + it.w / 2) * this.k - sw / 2;
        const cy = (it.y + it.h / 2) * this.k - sh / 2;
        const big = Math.max(it.w, it.h) * this.k;
        const ang = Math.atan2(cy, cx || 0.001) + (rand() - 0.5) * 1.2;
        const dist = 0.5 + rand() * 0.5;
        const tx = Math.cos(ang) * rx * dist, ty = Math.sin(ang) * ry * dist;
        it.dx = tx - cx; it.dy = ty - cy;
        it.rot = (rand() - 0.5) * 80;
        it.s0 = clamp(Math.min(vw * 0.3, ph * 0.36) / big, 0.32, 1) * lerp(0.8, 1.05, rand());
        it.ph = rand() * 6.28;
      });

      // dove va la scena quando entrano le informazioni
      if (this.narrow) {
        const infoH = this.info.offsetHeight || ph * 0.4;
        const avail = ph - infoH - 22 - 70 - 14;
        this.endS = clamp(avail / sh, 0.3, 1);
        this.endX = 0;
        this.endY = 70 + sh * this.endS / 2 - ph / 2;
      } else {
        const infoW = this.info.offsetWidth;
        const room = vw - P - infoW - vw * 0.06 - vw * 0.07;
        this.endS = clamp(room / sw, 0.5, 1);
        this.endX = vw * 0.07 + sw * this.endS / 2 - vw / 2;
        this.endY = 0;
      }
      this.last = '';
    }

    progress() { return clamp((sy - this.top) / this.len); }

    update(t, dt) {
      if (!this.loaded) return;
      const p = this.progress();
      const table = this.mode === 'table';
      const N = this.N;
      let glued = 0;

      // 1. pezzi
      const A0 = table ? 0.05 : 0.06, A1 = table ? 0.6 : 0.52, DUR = table ? 0.15 : 0.1;
      let tilt = 0, bAng = 0, scale = 1, lift = 0;
      if (!table) {
        const tt = E.io3(clamp((p - 0.47) / 0.15));
        tilt = lerp(58, 0, tt) + (finePointer ? (py - 0.5) * 10 * (1 - tt) : 0);
        bAng = lerp(-30, 0, tt) + (finePointer ? (px - 0.5) * 16 * (1 - tt) : 0);
        scale = lerp(this.narrow ? 0.6 : 0.86, 1, tt);
      }
      const ta = Math.tan(tilt * Math.PI / 180), ca = Math.cos(tilt * Math.PI / 180), sa = Math.sin(tilt * Math.PI / 180);
      const cb = Math.cos(bAng * Math.PI / 180), sb = Math.sin(bAng * Math.PI / 180);
      const T = 7, G = (this.narrow ? 120 : 104) * this.k;   // i livelli esplosi stanno su 7 piani
      let maxZ = 0;
      for (const it of this.items) {
        if (!it.el) continue;
        const slot = table ? (N > 1 ? it.k / (N - 1) : 0) : Math.floor(it.k * T / N) / (T - 1);
        const s = A0 + (A1 - A0 - DUR) * slot;
        const u = clamp((p - s) / DUR);
        if (u >= 1) glued++;
        const idle = 1 - u;
        const bob = Math.sin(t * 0.0011 + it.ph);
        let tr;
        if (table) {
          const e = E.back(u), er = E.out3(u);
          const x = it.dx * (1 - e) + bob * 7 * idle;
          const y = it.dy * (1 - e) + Math.cos(t * 0.0009 + it.ph) * 7 * idle;
          if (it.id === 'vinyl') it.spin = (it.spin + dt * (0.03 + Math.min(Math.abs(vel), 60) * 0.004)) % 360;
          const r = it.rot * (1 - er) + bob * 2.5 * idle + it.spin;
          const sc = lerp(it.s0, 1, er) * (1 + 0.08 * Math.sin(Math.PI * u));
          tr = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        } else {
          const z = (Math.floor(it.k * T / N) + 1) * G * (1 - E.out3(u)) + bob * 6 * idle;
          maxZ = Math.max(maxZ, z);
          const uy = -z * ta;
          tr = `translate3d(${(uy * sb).toFixed(1)}px,${(uy * cb).toFixed(1)}px,0)`;
        }
        if (tr !== it.tr) { it.el.style.transform = tr; it.tr = tr; }
      }
      if (!table && this.sheets) {
        for (const shd of this.sheets) {
          const s = A0 + (A1 - A0 - DUR) * shd.t / (T - 1);
          const u = clamp((p - s) / DUR);
          const z = (shd.t + 1) * G * (1 - E.out3(u));
          const uy = -z * ta;
          shd.el.style.transform = `translate3d(${(uy * sb).toFixed(1)}px,${(uy * cb).toFixed(1)}px,0)`;
          shd.el.style.opacity = (1 - u).toFixed(3);
        }
      }
      if (!table) {
        lift = 0.5 * maxZ * sa * scale;
        this.plane.style.transform = `translate3d(0,${lift.toFixed(1)}px,0) scale(${scale.toFixed(4)}) scaleY(${ca.toFixed(4)}) rotate(${bAng.toFixed(2)}deg)`;
      }

      // 2. foglio e rifilo
      const key = [Math.round(p * 2000), glued, this.narrow].join();
      if (key === this.last) return;
      this.last = key;
      if (table) {
        const co = E.out3(clamp((p - 0.015) / 0.1));
        this.card.style.opacity = co.toFixed(3);
        this.card.style.transform = `rotate(${((1 - co) * -5).toFixed(2)}deg) scale(${lerp(0.86, 1, co).toFixed(4)})`;
      }
      const trim = E.io3(clamp((p - A1) / 0.06));
      const ins = lerp(-70, 0, trim);
      this.wrap.style.clipPath = trim > 0 ? `inset(${ins.toFixed(2)}%)` : 'none';

      // 3. loop animato
      const vo = clamp((p - (A1 + 0.065)) / 0.045);
      this.video.style.opacity = vo.toFixed(3);
      this.wrap.style.visibility = vo >= 1 ? 'hidden' : '';
      this.sec.classList.toggle('show-audio', vo > 0.6);
      if (vo > 0 && this.visible) this.play(); else this.pause();

      // 4. scena di lato, entrano le informazioni
      const si = E.io3(clamp((p - 0.74) / 0.12));
      const ss = lerp(1, this.endS, si);
      this.stage.style.transform = `translate3d(${(this.endX * si).toFixed(1)}px,${(this.endY * si).toFixed(1)}px,0) scale(${ss.toFixed(4)})`;
      const io = clamp((p - 0.78) / 0.1);
      this.info.style.opacity = io.toFixed(3);
      this.info.style.visibility = io > 0 ? 'visible' : 'hidden';
      this.info.style.transform = this.narrow
        ? `translate3d(0,${((1 - io) * 40).toFixed(1)}px,0)`
        : `translate3d(${((1 - io) * 60).toFixed(1)}px,-50%,0)`;
      this.count.style.opacity = (1 - si).toFixed(3);
      this.countB.textContent = glued;

      // 5. scritta di fondo
      if (this.marq) {
        this.marq.style.transform = `translate3d(${(-p * this.marqW * 0.5).toFixed(1)}px,0,0)`;
        this.marq.style.opacity = (1 - si * 0.85).toFixed(3);
      }
    }

    play() {
      const v = this.video;
      if (!v.paused) return;
      const wantSound = audioPref();
      v.muted = !wantSound;
      const pr = v.play();
      if (pr && pr.catch) pr.catch(() => { v.muted = true; v.play().catch(() => {}); this.syncAudio(); });
      this.syncAudio();
    }
    pause() { if (!this.video.paused) this.video.pause(); }

    bindAudio() {
      if (!this.audio) return;
      this.audio.addEventListener('click', () => {
        const v = this.video;
        const on = v.muted;
        v.muted = !on;
        store.set('g-audio', on ? '1' : '0');
        if (on && v.paused) v.play().catch(() => {});
        posters.forEach((o) => { if (o !== this) o.video.muted = true; o.syncAudio(); });
        this.syncAudio();
      });
    }
    syncAudio() {
      if (!this.audio) return;
      const on = !this.video.muted;
      this.audio.setAttribute('aria-pressed', on ? 'true' : 'false');
      this.audio.querySelector('.lbl').textContent = on ? 'Audio on' : 'Audio off';
    }

    // lente: ingrandisce il loop sotto il puntatore
    bindLens() {
      const c = this.lens, ctx = c.getContext('2d');
      const SZ = 190, Z = 2.4;
      const dpr = Math.min(2, devicePixelRatio || 1);
      c.width = c.height = Math.round(SZ * dpr);
      let on = false, lx = 0, ly = 0, raf = 0;
      const draw = () => {
        raf = 0;
        if (!on) return;
        const v = this.video;
        const r = this.stage.getBoundingClientRect();
        const fx = lx / r.width, fy = ly / r.height;
        const srcW = (SZ / Z) / r.width * W, srcH = srcW;
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, c.width, c.height);
        try { ctx.drawImage(v, fx * W - srcW / 2, fy * H - srcH / 2, srcW, srcH, 0, 0, c.width, c.height); } catch (e) { /* video non pronto */ }
        raf = requestAnimationFrame(draw);
      };
      const move = (e) => {
        const ready = parseFloat(this.video.style.opacity || '0') >= 1 && this.video.readyState >= 2;
        const r = this.stage.getBoundingClientRect();
        const s = r.width / this.sw;
        lx = e.clientX - r.left; ly = e.clientY - r.top;
        const inside = lx >= 0 && ly >= 0 && lx <= r.width && ly <= r.height;
        on = ready && inside && !e.target.closest('.g-audio');
        c.classList.toggle('on', on);
        this.stage.style.cursor = on ? 'none' : '';
        if (on) {
          c.style.transform = `translate3d(${(lx / s - SZ / 2).toFixed(1)}px,${(ly / s - SZ / 2).toFixed(1)}px,0)`;
          if (!raf) raf = requestAnimationFrame(draw);
        }
      };
      this.pin.addEventListener('pointermove', move);
      this.pin.addEventListener('pointerleave', () => { on = false; c.classList.remove('on'); this.stage.style.cursor = ''; });
    }
  }

  const posters = [...document.querySelectorAll('.g-poster')].map((s) => new Poster(s));

  /* ---------------- osservatori e ciclo ---------------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { const o = posters.find((x) => x.sec === e.target); if (o) { o.load(); o.layout(); } } });
    }, { rootMargin: '150% 0px' });
    const seen = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.target === hero) heroOn = e.isIntersecting;
        const o = posters.find((x) => x.sec === e.target);
        if (o) { o.visible = e.isIntersecting; if (!o.visible) o.pause(); }
      });
      kick();
    });
    posters.forEach((o) => { near.observe(o.sec); seen.observe(o.sec); });
    if (hero) seen.observe(hero);
  }

  let raf = 0, prevT = 0;
  function frame(t) {
    raf = 0;
    const dt = prevT ? Math.min(64, t - prevT) : 16;
    prevT = t;
    sy = scrollY;
    vel = vel * 0.85 + (sy - lastSy) * 0.15;
    lastSy = sy;
    if (heroOn) updateHero(t);
    updateBand();
    let live = heroOn;
    posters.forEach((o) => { if (o.visible) { o.update(t, dt); live = true; } });
    if (live) raf = requestAnimationFrame(frame); else prevT = 0;
  }
  function kick() { if (!raf && !reduce) raf = requestAnimationFrame(frame); }

  function relayout() {
    vw = innerWidth; vh = innerHeight; sy = scrollY;
    fitWord();
    if (hero && !reduce) layoutFloats();
    layoutBand();
    posters.forEach((o) => { if (o.loaded) o.layout(); });
    kick();
  }

  addEventListener('scroll', () => { sy = scrollY; kick(); }, { passive: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relayout, 120); });
  if (finePointer) addEventListener('pointermove', (e) => { px = e.clientX / vw; py = e.clientY / vh; kick(); }, { passive: true });

  buildFloats();
  relayout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  addEventListener('load', relayout);
  if (reduce) posters.forEach((o) => o.syncAudio());

  // per i controlli automatici
  window.__grafica = { posters, relayout };
})();
