'use strict';

/* ---------- App Controller ---------- */
const App = {
  root: null,
  cleanup: null,
  session: 0,
  view: { name: 'hub', id: null, lvl: 0 },

  start() {
    this.root = document.getElementById('app');
    Progress.load();
    FX.init();
    I18N.applyDom();

    const cfg = window.APP_CONFIG || {};
    const prev = document.getElementById('prevLink');
    const next = document.getElementById('nextLink');
    if (prev && cfg.prevUrl) prev.href = cfg.prevUrl;
    if (next && cfg.nextUrl) next.href = cfg.nextUrl;

    const mute = document.getElementById('muteBtn');
    const paintMute = () => { mute.textContent = Sound.muted ? '🔇' : '🔊'; };
    paintMute();
    mute.onclick = () => {
      Sound.setMuted(!Sound.muted);
      paintMute();
      Sound.click();
    };

    document.getElementById('langBtn').onclick = () => { Sound.click(); I18N.toggle(); };
    document.getElementById('homeBtn').onclick = () => { Sound.click(); UI.hub(); };
    document.getElementById('trophyBtn').onclick = () => { Sound.click(); UI.showTrophies(); };
    document.getElementById('shareBtn').onclick = () => { Sound.click(); UI.shareApp(); };
    document.addEventListener('pointerdown', () => Sound.init(), { once: true });

    UI.updateStats();
    UI.hub();
  },

  refresh() {
    UI.updateStats();
    if (this.view.name === 'hub') UI.hub();
    else if (this.view.name === 'levels') UI.levels(this.view.id);
    else if (this.view.name === 'play') this.play(this.view.id, this.view.lvl);
  },

  leave() {
    this.session++;
    Sound.stopSpeech();
    if (this.cleanup) {
      try { this.cleanup(); } catch (e) { console.error(e); }
      this.cleanup = null;
    }
    UI.closeModal();
    window.scrollTo({ top: 0 });
  },

  play(id, lvl) {
    this.leave();
    this.view = { name: 'play', id, lvl };
    const session = this.session;
    const g = Games.byId[id];
    const cat = UI.catOf(g);
    const lvLabel = g.levelNames ? I18N.pick(g.levelNames[lvl]) : I18N.t('levelOf', { a: lvl + 1, b: g.levels });

    this.root.innerHTML = `
      <div class="game-screen fade-in" style="--c:${cat.color}">
        <div class="game-head">
          <button class="btn small secondary" data-act="levels">↩ ${I18N.t('levels')}</button>
          <div class="game-title"><span>${g.icon}</span>${I18N.pick(g.title)}</div>
          <div class="chip">${lvLabel}</div>
        </div>
        <div class="rounds" id="rounds"></div>
        <div class="hint">
          <span class="hint-bot">🦊</span>
          <div id="hintText" style="flex:1"></div>
          <button class="btn small secondary" id="speakBtn" title="${I18N.t('readQuestion')}">🔊</button>
        </div>
        <div class="stage" id="stage"></div>
      </div>`;

    this.root.onclick = (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      Sound.click();
      if (b.dataset.act === 'levels') UI.levels(id);
      else UI.hub();
    };

    document.getElementById('speakBtn').onclick = () => {
      const promptEl = document.querySelector('#stage .q-prompt');
      const hintEl = document.getElementById('hintText');
      const qText = promptEl ? promptEl.innerHTML : '';
      const hText = hintEl ? hintEl.innerHTML : '';
      Sound.speak(`${qText}. ${hText}`);
    };

    const alive = () => session === this.session;
    let finished = false;
    const api = {
      level: lvl,
      alive,
      hint: (html) => {
        if (!alive()) return;
        const h = document.getElementById('hintText');
        h.innerHTML = html;
        FX.pop(h.parentElement);
      },
      rounds: (cur, total) => {
        if (!alive()) return;
        const el = document.getElementById('rounds');
        el.innerHTML = Array.from({ length: total },
          (_, i) => `<i class="${i < cur ? 'done' : i === cur ? 'now' : ''}"></i>`).join('');
      },
      good: (msg, el) => {
        if (!alive()) return;
        Progress.recordAnswer(true);
        UI.updateStats();
        Sound.correct();
        FX.toast('✅ ' + (msg || U.pick(I18N.t('praise'))), 'good');
        if (el) { FX.burstAt(el); FX.pop(el); }
      },
      bad: (msg, el) => {
        if (!alive()) return;
        Progress.recordAnswer(false);
        Sound.wrong();
        FX.toast('🦊 ' + (msg || U.pick(I18N.t('oops'))), 'bad');
        if (el) FX.shake(el);
      },
      win: (stars, msg) => {
        if (!alive() || finished) return;
        finished = true;
        stars = U.clamp(stars, 1, 3);
        Progress.set(id, lvl, stars);
        UI.updateStats();
        setTimeout(() => {
          if (!alive()) return;
          Sound.win();
          FX.confetti();
          UI.resultModal(g, lvl, stars, msg);
        }, 450);
      },
      fail: (msg) => {
        if (!alive() || finished) return;
        finished = true;
        setTimeout(() => {
          if (!alive()) return;
          Sound.wrong();
          UI.failModal(g, lvl, msg);
        }, 350);
      }
    };

    const stage = document.getElementById('stage');
    try {
      const ret = g.play(stage, lvl, api);
      this.cleanup = typeof ret === 'function' ? ret : null;
    } catch (e) {
      console.error(e);
    }
  }
};
