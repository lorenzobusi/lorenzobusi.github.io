/* =========================================================
   LORENZO BUSICCHIA — la patch
   Una sfera che respira ogni 4 secondi. A ogni respiro manda
   un segnale ai lavori in evidenza. Il cavo dell'archivio e
   quello della pagina lavoro seguono lo scroll.
   ========================================================= */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobileQ = window.matchMedia('(max-width: 900px)');
  const WORKS = window.WORKS || [];
  const page = document.body.dataset.page;
  const hasIO = 'IntersectionObserver' in window;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* ---------- animazioni provvisorie (finché non arriva il video) ---------- */
  const PH = { all: new Set(), vis: new Set() };
  const phIO = hasIO ? new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? PH.vis.add(e.target) : PH.vis.delete(e.target)))) : null;

  function phCanvas(kind, seed) {
    const c = el('canvas');
    c.dataset.kind = kind;
    c.dataset.seed = seed;
    c.setAttribute('aria-hidden', 'true');
    c._parts = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0 }));
    PH.all.add(c);
    if (phIO) phIO.observe(c); else PH.vis.add(c);
    return c;
  }

  function drawPH(c, t) {
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#ececec';
    g.fillRect(0, 0, w, h);
    const kind = +c.dataset.kind, sp = 1 + (+c.dataset.seed) * 0.13, cx = w / 2, cy = h / 2;
    const u = Math.max(1, h / 108);
    if (kind === 0) {
      const rad = Math.min(w, h) * 0.34;
      g.strokeStyle = 'rgba(0,0,0,0.55)';
      g.lineWidth = 0.8 * Math.sqrt(u);
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.stroke();
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 6 + t * 0.5 * sp;
        g.beginPath(); g.ellipse(cx, cy, Math.max(0.5, Math.abs(Math.cos(a)) * rad), rad, 0, 0, Math.PI * 2); g.stroke();
      }
      [-0.9, -0.45, 0, 0.45, 0.9].forEach((l) => {
        const rx = Math.cos(l) * rad;
        g.beginPath(); g.ellipse(cx, cy + Math.sin(l) * rad, rx, rx * 0.16, 0, 0, Math.PI * 2); g.stroke();
      });
      g.fillStyle = '#fe0304';
      g.beginPath(); g.arc(cx + Math.sin(t * 0.5 * sp) * rad * 0.72, cy - rad * 0.2, 3 * u, 0, Math.PI * 2); g.fill();
    } else if (kind === 1) {
      const ax = 0.5 + Math.sin(t * 0.9 * sp) * 0.3, ay = 0.5 + Math.sin(t * 1.3 * sp) * 0.28;
      g.fillStyle = '#000';
      c._parts.forEach((p) => {
        if (!reduce) {
          p.vx += (ax - p.x) * 0.0011 - (p.y - ay) * 0.0022 + (Math.random() - 0.5) * 0.0035;
          p.vy += (ay - p.y) * 0.0011 + (p.x - ax) * 0.0022 + (Math.random() - 0.5) * 0.0035;
          p.vx *= 0.96; p.vy *= 0.96;
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        g.fillRect(p.x * w - 0.8 * u, p.y * h - 0.8 * u, 1.6 * u, 1.6 * u);
      });
      g.fillStyle = '#fe0304';
      g.beginPath(); g.arc(ax * w, ay * h, 3 * u, 0, Math.PI * 2); g.fill();
    } else {
      const cols = 12, rows = 6, cw = w / cols, ch = h / rows, gp = 2 * u;
      const hot = Math.floor(t * 1.5 * sp) % (cols * rows);
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const hs = Math.abs(Math.sin((i + (+c.dataset.seed) * 7) * 12.9898 + j * 78.233) * 43758.5453) % 1;
          const on = (hs + t * 0.08) % 1 > 0.72;
          if (i * rows + j === hot) { g.fillStyle = '#fe0304'; g.fillRect(i * cw + gp, j * ch + gp, cw - 2 * gp, ch - 2 * gp); }
          else if (on) { g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(i * cw + gp, j * ch + gp, cw - 2 * gp, ch - 2 * gp); }
          else { g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1; g.strokeRect(i * cw + gp + 0.5, j * ch + gp + 0.5, cw - 2 * gp - 1, ch - 2 * gp - 1); }
        }
      }
    }
  }

  /* ---------- video: partono solo quando si vedono ---------- */
  const vIO = hasIO ? new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !reduce) play(v); else v.pause();
  }), { rootMargin: '120px' }) : null;

  // se il browser non lascia partire un video con l'audio, riparte muto e il comando lo segnala
  function play(v) {
    v.play().catch(() => {
      if (v.muted) return;
      v.muted = true;
      if (v._sync) v._sync();
      v.play().catch(() => {});
    });
  }

  // full = il video intero della pagina del lavoro; altrimenti l'anteprima leggera
  function video(w, full) {
    const v = el('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    if (w.poster) v.poster = w.poster;
    v.src = full ? w.media : (w.preview || w.media);
    if (vIO) vIO.observe(v); else if (!reduce) v.autoplay = true;
    return v;
  }
  const fullTitle = (w) => (w.subtitle ? w.title + ' / ' + w.subtitle : w.title);
  const media = (w, i, full) => (w.media ? video(w, full) : phCanvas(w.ph != null ? w.ph : i % 3, i));

  /* ---------- audio del video nella pagina del lavoro ---------- */
  // parte con l'audio quando il browser lo permette (di solito se ci arrivi con un clic dal sito);
  // altrimenti parte muto e basta un clic sul video o su "Audio" per sentirlo
  function audioStage(box, v) {
    if (store.get('audio') !== '0') { v.muted = false; v.removeAttribute('muted'); }
    const b = el('button', 'audio-btn');
    b.type = 'button';
    b.setAttribute('aria-label', 'Audio del video');
    const st = el('span', 'st');
    b.append(el('span', 'dot'), document.createTextNode('Audio'), st);
    const sync = () => { b.setAttribute('aria-pressed', v.muted ? 'false' : 'true'); st.textContent = v.muted ? 'off' : 'on'; };
    const toggle = () => {
      v.muted = !v.muted;
      store.set('audio', v.muted ? '0' : '1');
      sync();
      if (!v.muted && v.paused) v.play().catch(() => {});
    };
    v._sync = sync;
    sync();
    box.appendChild(b);
    box.classList.add('has-audio');
    box.onclick = toggle;
  }
  function cleanup(box) {
    [...box.children].forEach((n) => {
      if (n.tagName === 'CANVAS') { PH.all.delete(n); PH.vis.delete(n); if (phIO) phIO.unobserve(n); }
      if (n.tagName === 'VIDEO') { if (vIO) vIO.unobserve(n); n.pause(); n.removeAttribute('src'); n.load(); }
    });
  }
  function win(w, i) {
    const d = el('div', 'win');
    d.appendChild(media(w, i));
    return d;
  }

  /* ---------- scramble, il tuo effetto ---------- */
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  function scramble(node) {
    if (reduce) return;
    const txt = node.dataset.text || (node.dataset.text = node.textContent);
    cancelAnimationFrame(node._sr);
    node.style.minWidth = node.getBoundingClientRect().width + 'px';
    let i = 0, last = 0;
    const step = (now) => {
      if (now - last >= 35) {
        last = now;
        node.textContent = txt.split('').map((ch, k) => (ch === ' ' || k < i ? ch : CH[(Math.random() * CH.length) | 0])).join('');
        i += 0.5;
      }
      if (i <= txt.length) node._sr = requestAnimationFrame(step);
      else { node.textContent = txt; node.style.minWidth = ''; }
    };
    node._sr = requestAnimationFrame(step);
  }
  const hoverScramble = (trigger, node) => {
    if (!fine) return;
    trigger.addEventListener('pointerenter', () => scramble(node));
  };


  /* ---------- SUONO: la patch suona (Web Audio, niente file) ---------- */
  // un accordo per ogni respiro: i 4 lavori in evidenza sono le 4 note
  const CHORDS = [[0, 3, 7, 14], [-4, 0, 3, 7], [3, 7, 10, 17], [-2, 2, 5, 7]];
  const PENTA = [0, 3, 5, 7, 10];
  let chord = 0;
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* niente */ } }
  };
  const Sound = {
    ctx: null, on: false, master: null, wet: null,
    init() {
      if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = (this.ctx = new AC());
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 3;
      comp.connect(c.destination);
      this.master = c.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(comp);
      const conv = c.createConvolver();
      const n = Math.floor(c.sampleRate * 2.8), ir = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      }
      conv.buffer = ir;
      this.wet = c.createGain();
      this.wet.gain.value = 0.3;
      this.wet.connect(conv);
      conv.connect(this.master);
    },
    ready() { return this.on && this.ctx && this.ctx.state === 'running'; },
    set(v) {
      this.on = v;
      store.set('suono', v ? '1' : '0');
      if (v) this.init();
      const b = $('.sound-btn');
      if (b) { b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.querySelector('.st').textContent = v ? 'on' : 'off'; }
    },
    env(g, t, peak, a, d) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    },
    send(node, wet) {
      node.connect(this.master);
      const s = this.ctx.createGain();
      s.gain.value = wet;
      node.connect(s);
      s.connect(this.wet);
    },
    // il bang: un colpo basso e morbido + un soffio di grana
    pulse(vol) {
      if (!this.ready()) return;
      const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(118, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.35);
      this.env(g, t, 0.9 * vol, 0.008, 1.1);
      o.connect(g); this.send(g, 0.25);
      o.start(t); o.stop(t + 1.2);
      const nb = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
      ns.buffer = nb;
      bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8;
      this.env(ng, t, 0.12 * vol, 0.01, 0.5);
      ns.connect(bp); bp.connect(ng); this.send(ng, 0.6);
      ns.start(t); ns.stop(t + 0.6);
    },
    // la nota di un lavoro
    note(semi, vol) {
      if (!this.ready()) return;
      const c = this.ctx, t = c.currentTime, f = 220 * Math.pow(2, semi / 12);
      const g = c.createGain();
      this.env(g, t, 0.22 * vol, 0.012, 1.6);
      [['sine', 0, 1], ['triangle', 5, 0.3]].forEach(([type, det, a]) => {
        const o = c.createOscillator(), og = c.createGain();
        o.type = type; o.frequency.value = f; o.detune.value = det; og.gain.value = a;
        o.connect(og); og.connect(g);
        o.start(t); o.stop(t + 1.7);
      });
      this.send(g, 0.5);
    },
    // lo scatto quando il segnale passa su una riga
    tick(i, vol) {
      if (!this.ready()) return;
      const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.value = 880 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12);
      this.env(g, t, 0.07 * vol, 0.003, 0.14);
      o.connect(g); this.send(g, 0.4);
      o.start(t); o.stop(t + 0.16);
    }
  };
  // se avevi acceso il suono in un'altra pagina, riparte al primo gesto
  if (store.get('suono') === '1') {
    Sound.on = true;
    const wake = () => { Sound.init(); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
  }
  function soundButton() {
    const nav = $('.site-head nav');
    if (!nav || !(window.AudioContext || window.webkitAudioContext)) return;
    const b = el('button', 'sound-btn');
    b.type = 'button';
    b.setAttribute('aria-pressed', Sound.on ? 'true' : 'false');
    b.setAttribute('aria-label', 'Suono');
    b.append(el('span', 'dot'), document.createTextNode('Suono'), el('span', 'st', Sound.on ? 'on' : 'off'));
    b.addEventListener('click', () => {
      Sound.set(!Sound.on);
      if (Sound.on) setTimeout(() => Sound.pulse(0.6), 30);
    });
    nav.prepend(b);
  }

  /* ---------- HOME ---------- */
  let hoverRow = null, currentRow = 0, paneIdx = -1;

  function renderHome() {
    const fl = $('#feat-list');
    WORKS.filter((w) => w.featured).slice(0, 4).forEach((w, fi) => {
      const i = WORKS.indexOf(w);
      const a = el('a', 'feat');
      a.href = 'lavoro.html#' + w.slug;
      a.setAttribute('aria-label', fullTitle(w) + ', ' + w.cat);
      const wn = win(w, i);
      const txt = el('span', 'txt');
      const t = el('span', 't', w.title);
      txt.append(t, el('span', 'c', w.cat));
      a.append(wn, txt, el('span', 'port'));
      a.addEventListener('click', () => {
        $$('.feat .win').forEach((x) => { x.style.viewTransitionName = ''; });
        if (!reduce) wn.style.viewTransitionName = 'work-stage';
      });
      hoverScramble(a, t);
      a.addEventListener('pointerenter', () => Sound.note(CHORDS[chord][fi], 0.35));
      a.querySelector('.port').dataset.fi = fi;
      fl.appendChild(a);
    });
    window.addEventListener('pageshow', () => $$('.feat .win').forEach((x) => { x.style.viewTransitionName = ''; }));

    const list = $('#arch-list');
    WORKS.forEach((w, i) => {
      const a = el('a', 'row');
      a.href = 'lavoro.html#' + w.slug;
      a.dataset.i = i;
      a.setAttribute('aria-label', fullTitle(w) + ', ' + w.cat);
      const t = el('span', 't', w.title);
      a.append(el('span', 'port'), t, el('span', 'c', w.cat));
      a.addEventListener('pointerenter', () => { hoverRow = a; });
      hoverScramble(a, t);
      list.appendChild(a);
    });
    list.addEventListener('pointerleave', () => { hoverRow = null; });

    const anchor = $('.sphere-anchor');
    anchor.addEventListener('click', (e) => {
      if (Math.hypot(e.clientX - S.x, e.clientY - S.y) < S.r) {
        if (!Sound.on) Sound.set(true); else Sound.init();
        setTimeout(() => bang(performance.now(), 1), 20);
      }
    });
    anchor.addEventListener('pointermove', (e) => {
      anchor.style.cursor = Math.hypot(e.clientX - S.x, e.clientY - S.y) < S.r ? 'pointer' : '';
    });
  }

  function setPane(i) {
    const box = $('#pane .win');
    if (!box || i === paneIdx || !WORKS[i]) return;
    paneIdx = i;
    const w = WORKS[i];
    box.classList.add('swap');
    clearTimeout(setPane._t);
    setPane._t = setTimeout(() => {
      cleanup(box);
      box.replaceChildren(media(w, i));
      $('#pane .pane-t').textContent = fullTitle(w);
      $('#pane .pane-c').textContent = w.cat;
      box.classList.remove('swap');
    }, 180);
  }

  /* ---------- PAGINA LAVORO ---------- */
  function renderProject() {
    const slug = decodeURIComponent(location.hash.slice(1));
    let i = WORKS.findIndex((w) => w.slug === slug);
    if (i < 0) i = 0;
    const w = WORKS[i];
    document.title = fullTitle(w) + ' — Lorenzo Busicchia';
    $('#p-cat').textContent = w.cat;
    $('#p-title').textContent = w.title;
    if (w.subtitle) $('#p-title').appendChild(el('span', 'p-sub', w.subtitle));
    $('#m-year').textContent = w.year || '—';
    $('#m-type').textContent = w.type || '—';
    $('#m-tools').textContent = w.tools || '—';
    $('#m-role').textContent = w.role || '—';
    const st = $('#stage');
    cleanup(st);
    st.replaceChildren(media(w, i, true));
    st.classList.remove('has-audio');
    st.onclick = null;
    if (w.media && w.audio) audioStage(st, st.querySelector('video'));
    st.setAttribute('aria-label', fullTitle(w));
    st.setAttribute('role', w.media && w.audio ? 'group' : 'img');
    $('#p-caption').textContent = w.caption || '[didascalia: durata, formato, dove è stato mostrato]';
    $('#p-text').textContent = w.text || '';

    // varianti: loop muti affiancati, ciascuno con il suo nome
    const vs = $('#variants');
    if (vs) {
      vs.querySelectorAll('.win').forEach(cleanup);
      vs.replaceChildren();
      const hasVar = !!(w.variants && w.variants.length);
      $('#sec-variants').hidden = !hasVar;
      if (hasVar) {
        w.variants.forEach((v) => {
          const fig = el('figure', 'var');
          const box = el('div', 'win');
          box.appendChild(video({ media: v.src, poster: v.poster }, true));
          fig.append(box, el('figcaption', null, v.label));
          vs.appendChild(fig);
        });
      }
    }

    const pr = $('#process');
    pr.replaceChildren();
    const hasProcess = !!(w.process && w.process.length);
    $('#sec-process').hidden = !hasProcess;
    if (hasProcess) {
      w.process.forEach((p) => {
        const im = el('img');
        im.src = p.src; im.alt = p.alt || ''; im.loading = 'lazy';
        pr.appendChild(im);
      });
    }
    const cr = $('#p-credits');
    cr.replaceChildren();
    (w.credits && w.credits.length ? w.credits : ['[nome, ruolo]']).forEach((c) => cr.appendChild(el('li', null, c)));

    const n = WORKS[(i + 1) % WORKS.length];
    const nl = $('#next-link');
    nl.href = 'lavoro.html#' + n.slug;
    nl.setAttribute('aria-label', 'Prossimo lavoro: ' + n.title);
    const nw = $('#next-win');
    cleanup(nw);
    nw.replaceChildren(media(n, WORKS.indexOf(n)));
    $('#next-t').textContent = n.title;
    $('#next-c').textContent = n.cat;
  }

  /* ---------- il disegno della patch ---------- */
  // tre livelli: sotto la grana (tela fissa, si ridisegna solo se cambia la finestra),
  // in mezzo i cavi (SVG che scorre con la pagina), sopra le sfere (tela fissa)
  const cv = $('#patch');
  const gctx = cv.getContext('2d');
  const orb = el('canvas');
  orb.id = 'orb';
  orb.setAttribute('aria-hidden', 'true');
  const ctx = orb.getContext('2d');
  let VW = 0, VH = 0, DPR = 1, grainDirty = true;
  const resize = () => {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    VW = window.innerWidth; VH = window.innerHeight;
    cv.width = orb.width = Math.round(VW * DPR);
    cv.height = orb.height = Math.round(VH * DPR);
    grainDirty = true;
  };
  resize();
  window.addEventListener('resize', resize);

  let mouse = null;
  if (fine) window.addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });

  /* grana fine, a risoluzione piena dello schermo */
  function noiseTile(n, alpha) {
    const c = el('canvas');
    c.width = n; c.height = n;
    const g = c.getContext('2d');
    const im = g.createImageData(n, n);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = Math.random() * 255;
      im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = alpha;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  const bgNoise = gctx.createPattern(noiseTile(256, 9), 'repeat');
  const off = el('canvas');
  const octx = off.getContext('2d');
  const sphNoise = [0, 1, 2, 3].map(() => octx.createPattern(noiseTile(192, 46), 'repeat'));
  let grainF = -1, gx = 0, gy = 0;

  const S = { x: -999, y: -999, r: 0 };
  let ox = 0, oy = 0, bangAt = -1e9, amp = 0, lastCycle = -1, count = 0, pulses = [];
  let lastAct = -1;
  const t0 = performance.now();

  function bang(now, a) {
    bangAt = now; amp = a; count++;
    if (a < 1) chord = (chord + 1) % CHORDS.length;
    Sound.pulse(a >= 1 ? 1 : 0.35);
    if (page !== 'home') return;
    const vol = a >= 1 ? 1 : 0.4;
    const ports = $$('.feat .port');
    if (!mobileQ.matches) {
      ports.forEach((p) => {
        const c = ctr(p);
        const dist = Math.hypot(c.x - S.x, c.y - S.y);
        pulses.push({ port: p, t0: now, dur: 420 + dist * 1.1, vol: vol });
      });
    } else {
      ports.forEach((p, i) => setTimeout(() => { lightPort(p); Sound.note(CHORDS[chord][+p.dataset.fi || i], vol); }, 300 + i * 150));
    }
  }
  const ctr = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; };
  function sphere(x, y, R, t) {
    if (y + R < 0 || y - R > VH) return;
    const size = Math.ceil(2 * R * DPR) + 2;
    // la tela d'appoggio nasce 300×150: va allargata anche in altezza, o la sfera resta tagliata
    if (off.width < size || off.height < size) { const n = Math.max(size, off.width); off.width = n; off.height = n; }
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, size, size);
    octx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = octx.createRadialGradient(R, R, 0, R, R, R);
    [[0, 1], [0.2, 0.97], [0.4, 0.81], [0.5, 0.66], [0.6, 0.48], [0.7, 0.31], [0.8, 0.18], [0.9, 0.085], [1, 0]]
      .forEach(([o, v]) => g.addColorStop(o, 'rgba(254,3,4,' + v + ')'));
    octx.fillStyle = g;
    octx.beginPath(); octx.arc(R, R, R, 0, Math.PI * 2); octx.fill();
    // la grana solo sulla sfera, cambia 24 volte al secondo
    const f = reduce ? 0 : Math.floor(t * 24);
    if (f !== grainF) { grainF = f; gx = (Math.random() * 192) | 0; gy = (Math.random() * 192) | 0; }
    octx.setTransform(1, 0, 0, 1, -gx, -gy);
    octx.globalCompositeOperation = 'source-atop';
    octx.fillStyle = sphNoise[f % 4];
    octx.fillRect(gx, gy, size, size);
    octx.globalCompositeOperation = 'source-over';
    ctx.drawImage(off, 0, 0, size, size, x - R, y - R, size / DPR, size / DPR);
  }
  const curve = (sx, sy, px, py) => [sx, sy, sx + (px - sx) * 0.55, sy, sx + (px - sx) * 0.45, py, px, py];
  const bez = (q, t) => {
    const u = 1 - t;
    return [
      u * u * u * q[0] + 3 * u * u * t * q[2] + 3 * u * t * t * q[4] + t * t * t * q[6],
      u * u * u * q[1] + 3 * u * u * t * q[3] + 3 * u * t * t * q[5] + t * t * t * q[7]
    ];
  };
  function lightPort(p) {
    p.classList.add('lit');
    clearTimeout(p._lt);
    p._lt = setTimeout(() => p.classList.remove('lit'), 700);
  }

  /* ---------- i cavi: un SVG che scorre con la pagina ----------
     Cavi, bus, trattini, testina e fondo bianco stanno qui, in coordinate della pagina:
     scorrono insieme a pallini e titoli e restano attaccati anche mentre scorri.
     Sulla tela fissa restano solo la grana e le sfere. */
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, at, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in at) n.setAttribute(k, at[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const W = sv('svg', { id: 'wires', 'aria-hidden': 'true', focusable: 'false' });
  cv.after(W);
  W.after(orb); // le sfere stanno sopra i cavi, come se i cavi uscissero da sotto
  const defs = sv('defs', {}, W);
  const glowGrad = sv('radialGradient', { id: 'w-glow' }, defs);
  [[0, 0.55], [0.35, 0.385], [1, 0]].forEach(([o, a]) => sv('stop', { offset: o, 'stop-color': '#fe0304', 'stop-opacity': a }, glowGrad));
  const wPanel = sv('rect', { x: 0, y: 0, width: '100%', height: 0, fill: '#fff' }, W);
  const LINE = { fill: 'none', stroke: 'rgba(0,0,0,0.45)', 'stroke-width': 1 };
  const wCables = sv('path', LINE, W);
  const wBus = sv('path', LINE, W);
  const wProg = sv('path', { fill: 'none', stroke: 'rgba(254,3,4,0.85)', 'stroke-width': 2 }, W);
  const wPulses = sv('g', {}, W);
  const wGlows = sv('g', {}, W);
  const setA = (n, k, v) => { if (n.getAttribute(k) !== v) n.setAttribute(k, v); };
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  const pathC = (q) => 'M' + f1(q[0]) + ' ' + f1(q[1]) + 'C' + f1(q[2]) + ' ' + f1(q[3]) + ' ' + f1(q[4]) + ' ' + f1(q[5]) + ' ' + f1(q[6]) + ' ' + f1(q[7]);
  // bagliori: un piccolo vivaio di cerchi, riusati a ogni fotogramma
  function glows(g, list) {
    while (g.childNodes.length < list.length) {
      const k = sv('g', {}, g);
      sv('circle', { r: 16, fill: 'url(#w-glow)' }, k);
      sv('circle', { r: 2.6, fill: '#fe0304' }, k);
    }
    [...g.childNodes].forEach((k, i) => {
      const v = list[i];
      setA(k, 'transform', v ? 'translate(' + f1(v[0]) + ' ' + f1(v[1]) + ')' : 'translate(-999 -999)');
    });
  }
  // dimensioni del livello e fondo bianco (da [data-panel] in giù).
  // Prima si misura tutto, poi si scrive: così il browser non ricalcola la pagina più volte per fotogramma.
  function measureWires(Y) {
    const foot = $('.site-foot'), panel = $('[data-panel]');
    const H = Math.ceil((foot ? foot.getBoundingClientRect().bottom : document.body.getBoundingClientRect().bottom) + Y);
    const top = panel ? panel.getBoundingClientRect().top + Y - (page === 'lavoro' ? 22 : 0) : H;
    return { H, top, w: document.documentElement.clientWidth };
  }
  function writeWires(m, near, prog, far, sparks, marks) {
    setA(W, 'height', String(m.H));
    setA(W, 'viewBox', '0 0 ' + m.w + ' ' + m.H);
    setA(wPanel, 'y', f1(m.top));
    setA(wPanel, 'height', f1(Math.max(0, m.H - m.top)));
    setA(wCables, 'd', near);
    setA(wProg, 'd', prog);
    setA(wBus, 'd', far);
    glows(wPulses, sparks);
    glows(wGlows, marks);
  }

  function drawHome(now, t, e, kick) {
    const a = ctr($('.sphere-anchor'));
    const mobile = mobileQ.matches;
    if (mouse && !mobile && !reduce) {
      ox += ((mouse.x - a.x) * 0.06 - ox) * 0.05;
      oy += ((mouse.y - a.y) * 0.06 - oy) * 0.05;
    } else { ox *= 0.95; oy *= 0.95; }
    const sx = a.x + ox, sy = a.y + oy;
    const s = a.h * (0.19 + 0.11 * e) * (1 + amp * 0.9 * kick);
    const R = s * 1.5;
    S.x = sx; S.y = sy; S.r = s;

    // tutto in coordinate della pagina: rect + scroll
    const X = window.scrollX, Y = window.scrollY;
    const mw = measureWires(Y);
    const featPorts = $$('.feat .port');
    const rowPorts = $$('.row .port');
    let near = '', far = '';
    const marks = [], sparks = [];
    if (!mobile) featPorts.forEach((p) => { const c = ctr(p); near += pathC(curve(sx + X, sy + Y, c.x + X, c.y + Y)); });

    const busPorts = mobile ? featPorts.concat(rowPorts) : rowPorts;
    const bp = busPorts.map(ctr);
    if (bp.length) {
      const bx = bp[0].x - (mobile ? 22 : 36);
      const last = bp[bp.length - 1].y;
      const lf = !mobile && featPorts.length ? ctr(featPorts[featPorts.length - 1]) : null;
      let top;
      if (lf) {
        // computer: il bus si stacca dal cavo dell'ultimo lavoro in evidenza
        // e scende dritto all'archivio, in colonna con le porte
        const q = curve(sx, sy, lf.x, lf.y);
        let lo = 0, hi = 1;
        for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (bez(q, m)[0] < bx) lo = m; else hi = m; }
        top = bez(q, hi)[1];
      } else {
        top = Math.max(sy + 60, bp[0].y - (mobile ? 50 : 120));
        near += pathC([sx + X, sy + Y, sx + (bx - sx) * 0.8 + X, sy + 30 + Y, bx + X, top - Math.min(190, (top - sy) * 0.6) + Y, bx + X, top + Y]);
      }
      far += 'M' + f1(bx + X) + ' ' + f1(top + Y) + 'V' + f1(last + Y);
      bp.forEach((p) => { far += 'M' + f1(bx + X) + ' ' + f1(p.y + Y) + 'H' + f1(p.x + X); });

      if (last > 0 && bp[0].y < VH) {
        const y = Math.min(Math.max(VH * 0.5, bp[0].y), last);
        marks.push([bx + X, y + Y]);
        let act = 0;
        bp.forEach((p, i) => { if (p.y <= y + 2) act = i; });
        busPorts.forEach((p, i) => p.parentElement.classList.toggle('on', i === act));
        if (act !== lastAct) { if (lastAct !== -1) Sound.tick(act, 1); lastAct = act; }
        const ae = busPorts[act].parentElement;
        if (ae.classList.contains('row')) currentRow = +ae.dataset.i;
      } else busPorts.forEach((p) => p.parentElement.classList.remove('on'));
    }

    pulses = pulses.filter((pl) => {
      const kk = (now - pl.t0) / pl.dur;
      if (kk >= 1) { lightPort(pl.port); Sound.note(CHORDS[chord][+pl.port.dataset.fi || 0], pl.vol); return false; }
      const ease = kk < 0.5 ? 2 * kk * kk : 1 - ((-2 * kk + 2) ** 2) / 2;
      const c = ctr(pl.port);
      const [x, y] = bez(curve(sx, sy, c.x, c.y), ease);
      sparks.push([x + X, y + Y]);
      return true;
    });
    writeWires(mw, near, '', far, sparks, marks);

    sphere(sx, sy, R, t);
    if (sy + R > 0 && sy - R < VH) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.font = '500 12px Archivo, Arial, sans-serif';
      ctx.fillText('bang ' + String(count).padStart(4, '0'), sx + R * 0.62, sy - R * 0.62);
      ctx.fillText((reduce ? 0 : t % 4).toFixed(1) + ' / 4.0 s', sx + R * 0.62, sy - R * 0.62 + 16);
      if (!Sound.on) ctx.fillText('clic per il suono', sx + R * 0.62, sy - R * 0.62 + 32);
    }
    if (!mobile) setPane(hoverRow ? +hoverRow.dataset.i : currentRow);
  }

  function drawProject(now, t, e, kick) {
    const m = $('.mini-sphere');
    if (!m) return;
    const a = ctr(m);
    const sx = a.x, sy = a.y;
    const X = window.scrollX, Y = window.scrollY;
    const mw = measureWires(Y);
    const R = (16 + 8 * e) * 1.5 * (1 + amp * 0.9 * kick);
    const marks = $$('.mark-wrap > .port').filter((p) => p.offsetParent !== null);
    const mp = marks.map(ctr);
    let line = '', prog = '';
    const spots = [];
    if (mp.length) {
      const last = mp[mp.length - 1].y;
      line = 'M' + f1(sx + X) + ' ' + f1(sy + Y) + 'V' + f1(last + Y);
      mp.forEach((p) => { line += 'M' + f1(sx + X) + ' ' + f1(p.y + Y) + 'H' + f1(p.x + X); });
      const y = Math.min(Math.max(VH * 0.55, sy), last);
      prog = 'M' + f1(sx + X) + ' ' + f1(sy + Y) + 'V' + f1(y + Y);
      spots.push([sx + X, y + Y]);
      let lit = 0;
      marks.forEach((p, i) => { const on = mp[i].y <= y + 2; p.classList.toggle('on', on); if (on) lit++; });
      if (lit !== lastAct) { if (lastAct !== -1 && lit > 0) Sound.tick(lit - 1, 1); lastAct = lit; }
    }
    writeWires(mw, line, prog, '', [], spots);
    sphere(sx, sy, R, t);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    // grana appena percettibile sul grigio, ferma: si ridisegna solo quando cambia la finestra
    if (grainDirty) {
      grainDirty = false;
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.clearRect(0, 0, cv.width, cv.height);
      gctx.fillStyle = bgNoise;
      gctx.fillRect(0, 0, cv.width, cv.height);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, orb.width, orb.height);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // il fondo bianco (da [data-panel] in giù) ora lo disegna l'SVG dei cavi, che scorre con la pagina
    const br = reduce ? 0.5 : 0.5 - 0.5 * Math.cos(t * Math.PI / 2);
    const e = br * br * (3 - 2 * br);
    if (!reduce) {
      const cyc = Math.floor((t - 2) / 4);
      if (t > 2 && cyc > lastCycle) { lastCycle = cyc; bang(now, 0.35); }
    }
    const k = (now - bangAt) / 900;
    const kick = k < 1 ? Math.sin(k * Math.PI) * Math.exp(-2.6 * k) : 0;
    if (page === 'home') drawHome(now, t, e, kick);
    else if (page === 'lavoro') drawProject(now, t, e, kick);
    PH.vis.forEach((c) => drawPH(c, reduce ? 1 : t));
  }

  /* ---------- avvio ---------- */
  soundButton();
  if (page === 'home') renderHome();
  if (page === 'lavoro') {
    renderProject();
    window.addEventListener('hashchange', () => {
      const go = () => { renderProject(); window.scrollTo(0, 0); };
      if (document.startViewTransition && !reduce) document.startViewTransition(go); else go();
    });
  }
  requestAnimationFrame(frame);
}
