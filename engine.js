'use strict';

/* ---------- Helpers ---------- */
const U = {
  rand: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  starsByMistakes: (m) => (m === 0 ? 3 : m <= 2 ? 2 : 1),
  fracHtml: (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`
};

/* ---------- Sound (Web Audio + Speech Synthesis) ---------- */
const Sound = {
  ctx: null,
  master: null,
  muted: localStorage.getItem('mathu_muted') === '1',

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  setMuted(m) {
    this.muted = m;
    localStorage.setItem('mathu_muted', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.02);
    if (m) this.stopSpeech();
  },

  stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  },

  speak(htmlOrText) {
    if (this.muted || !('speechSynthesis' in window)) return;
    this.stopSpeech();

    const isHe = I18N.lang === 'he';
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlOrText;

    tmp.querySelectorAll('.frac').forEach((f) => {
      const [n, d] = [...f.querySelectorAll('span')].map((s) => s.textContent.trim());
      f.replaceWith(isHe ? ` ${n} חלקי ${d} ` : ` ${n} over ${d} `);
    });

    let clean = tmp.textContent
      .replace(/×/g, isHe ? ' כפול ' : ' times ')
      .replace(/÷/g, isHe ? ' חלקי ' : ' divided by ')
      .replace(/−/g, isHe ? ' פחות ' : ' minus ')
      .replace(/\+/g, isHe ? ' ועוד ' : ' plus ')
      .replace(/=/g, isHe ? ' שווה ' : ' equals ')
      .replace(/\?/g, isHe ? ' כמה ' : ' what ')
      .replace(/סמ״ר/g, 'סנטימטר רבוע')
      .replace(/ס״מ/g, 'סנטימטר')
      .replace(/מ״ר/g, 'מטר רבוע')
      .replace(/ק״מ/g, 'קילומטר')
      .replace(/₪/g, isHe ? ' שקלים ' : ' shekels ')
      .replace(/->/g, isHe ? ' כלומר ' : ' which is ')
      .replace(/[\u{1F300}-\u{1FAFF}✔✅🦊]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) return;

    const u = new SpeechSynthesisUtterance(clean);
    u.lang = isHe ? 'he-IL' : 'en-US';
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  },

  tone(freq, dur = 0.15, opt = {}) {
    const c = this.init();
    if (!c || this.muted) return;
    const { type = 'sine', vol = 0.2, delay = 0, slide = 0 } = opt;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },

  click() { this.tone(680, 0.06, { type: 'triangle', vol: 0.12 }); },
  pop() { this.tone(440, 0.11, { vol: 0.15, slide: 880 }); },
  slice() { this.tone(920, 0.08, { type: 'sine', vol: 0.12, slide: 520 }); },
  gong() {
    this.tone(220, 0.9, { type: 'sine', vol: 0.18 });
    this.tone(330, 0.7, { type: 'triangle', vol: 0.08 });
  },
  correct() {
    [523.25, 659.25, 783.99].forEach((f, i) =>
      this.tone(f, 0.2, { type: 'triangle', vol: 0.17, delay: i * 0.075 })
    );
  },
  wrong() {
    this.tone(310, 0.25, { vol: 0.15, slide: 210 });
    this.tone(240, 0.28, { type: 'triangle', vol: 0.06, delay: 0.05, slide: 170 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, 0.26, { type: 'triangle', vol: 0.17, delay: i * 0.11 })
    );
    this.tone(1318.5, 0.55, { vol: 0.12, delay: 0.48 });
  },
  trophy() {
    [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
      this.tone(f, 0.3, { type: 'triangle', vol: 0.18, delay: i * 0.1 })
    );
  },
  star(i) { this.tone(880 * Math.pow(1.26, i), 0.24, { type: 'triangle', vol: 0.15 }); }
};

/* ---------- Visual Effects ---------- */
const FX = {
  canvas: null,
  ctx: null,
  parts: [],
  running: false,
  colors: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#9b5de5', '#ff9f1c', '#ffffff'],

  init() {
    this.canvas = document.getElementById('fx');
    this.ctx = this.canvas.getContext('2d');
    const resize = () => {
      this.canvas.width = innerWidth * devicePixelRatio;
      this.canvas.height = innerHeight * devicePixelRatio;
    };
    resize();
    addEventListener('resize', resize);
  },

  spawn(n, x, y, speed, life) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      this.parts.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - speed * 0.6,
        size: 5 + Math.random() * 6,
        color: U.pick(this.colors),
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        life: life * (0.7 + Math.random() * 0.6),
        circle: Math.random() < 0.4
      });
    }
    if (!this.running) {
      this.running = true;
      requestAnimationFrame(() => this.loop());
    }
  },

  confetti() {
    this.spawn(85, innerWidth * 0.3, innerHeight * 0.35, 13, 135);
    this.spawn(85, innerWidth * 0.7, innerHeight * 0.35, 13, 135);
  },

  burstAt(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    this.spawn(20, r.left + r.width / 2, r.top + r.height / 2, 7, 50);
  },

  loop() {
    const c = this.ctx;
    const dpr = devicePixelRatio;
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.parts = this.parts.filter((p) => p.life-- > 0 && p.y < innerHeight + 50);
    for (const p of this.parts) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      c.save();
      c.translate(p.x * dpr, p.y * dpr);
      c.rotate(p.rot);
      c.globalAlpha = Math.min(1, p.life / 30);
      c.fillStyle = p.color;
      const s = p.size * dpr;
      if (p.circle) {
        c.beginPath();
        c.arc(0, 0, s / 2, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillRect(-s / 2, -s / 4, s, s / 2);
      }
      c.restore();
    }
    if (this.parts.length) requestAnimationFrame(() => this.loop());
    else {
      this.running = false;
      c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  },

  restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  },
  shake(el) { this.restartAnim(el, 'shake'); },
  pop(el) { this.restartAnim(el, 'pop'); },

  toast(msg, kind = 'info') {
    const t = document.getElementById('toast');
    t.className = 'toast ' + kind;
    t.innerHTML = msg;
    this.restartAnim(t, 'show');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove('show'), 2200);
  }
};

/* ---------- Progress & Trophies ---------- */
const Progress = {
  key: 'mathu_progress_v1',
  trophyKey: 'mathu_trophies_v1',
  data: {},
  trophies: {},
  streak: 0,

  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.data = {}; }
    try { this.trophies = JSON.parse(localStorage.getItem(this.trophyKey)) || {}; } catch (e) { this.trophies = {}; }
  },
  save() {
    localStorage.setItem(this.key, JSON.stringify(this.data));
    localStorage.setItem(this.trophyKey, JSON.stringify(this.trophies));
  },
  get(g, l) { return (this.data[g] || {})[l] || 0; },
  set(g, l, s) {
    this.data[g] = this.data[g] || {};
    if (s > (this.data[g][l] || 0)) this.data[g][l] = s;
    this.checkTrophies();
    this.save();
  },
  recordAnswer(ok) {
    this.streak = ok ? this.streak + 1 : 0;
    if (this.streak >= 5) this.unlockTrophy('streak_5');
  },
  unlockTrophy(id) {
    if (this.trophies[id]) return false;
    this.trophies[id] = Date.now();
    this.save();
    const tr = I18N.t('trophies').find((x) => x.id === id);
    if (tr) {
      Sound.trophy();
      FX.toast(`🏆 ${tr.name}!`, 'good');
    }
    return true;
  },
  checkTrophies() {
    const tot = this.total();
    const fracStars = this.gameStars('frac_visual') + this.gameStars('frac_match');
    const areaStars = this.gameStars('mult_area');
    const shopStars = this.gameStars('percent_shop');

    if (tot >= 1) this.unlockTrophy('first_star');
    if (fracStars >= 6) this.unlockTrophy('frac_starter');
    if (fracStars >= 15) this.unlockTrophy('frac_master');
    if (areaStars >= 6) this.unlockTrophy('area_builder');
    if (shopStars >= 6) this.unlockTrophy('shop_pro');
    if (tot >= 20) this.unlockTrophy('stars_20');
    if (tot >= 45) this.unlockTrophy('stars_45');
  },
  gameStars(g) { return Object.values(this.data[g] || {}).reduce((a, b) => a + b, 0); },
  total() { return Object.keys(this.data).reduce((a, g) => a + this.gameStars(g), 0); },
  trophyCount() { return Object.keys(this.trophies).length; },
  unlocked(g, l) { return l === 0 || this.get(g, l - 1) > 0; }
};
