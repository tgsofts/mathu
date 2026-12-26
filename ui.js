'use strict';

/* ---------- Game Registry ---------- */
const Games = {
  list: [],
  byId: {},
  register(g) {
    this.list.push(g);
    this.byId[g.id] = g;
  }
};

const CATEGORIES = [
  { id: 'visual', titleKey: 'catVisual', icon: '🍕', color: '#4cc9f0' },
  { id: 'practice', titleKey: 'catPractice', icon: '🥋', color: '#ffb703' },
  { id: 'master', titleKey: 'catMaster', icon: '🏆', color: '#ff5c7a' }
];

/* ---------- UI Screens & Modals ---------- */
const UI = {
  catOf(g) {
    return CATEGORIES.find((c) => c.id === g.cat) || CATEGORIES[0];
  },

  updateStats() {
    document.getElementById('starTotal').textContent = Progress.total();
    document.getElementById('trophyTotal').textContent =
      `${Progress.trophyCount()}/${I18N.t('trophies').length}`;
  },

  async shareApp() {
    const url = window.location.href;
    const text = I18N.t('shareText');
    if (navigator.share) {
      try { await navigator.share({ title: 'MathU', text, url }); return; } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      FX.toast(I18N.t('copied'), 'good');
    } catch (e) {
      window.open('https://wa.me' + encodeURIComponent(text + ' ' + url), '_blank');
    }
  },

  showTrophies() {
    const list = I18N.t('trophies');
    this.openModal(`
      <h2>${I18N.t('trophiesTitle')}</h2>
      <p style="color:var(--muted)">${I18N.t('trophiesSub')}</p>
      <div class="trophy-grid">
        ${list.map((tr) => {
          const ok = !!Progress.trophies[tr.id];
          return `
            <div class="trophy-item ${ok ? 'unlocked' : ''}">
              <div style="font-size:2rem">${ok ? tr.icon : '🔒'}</div>
              <div style="font-weight:800;margin:4px 0">${tr.name}</div>
              <div style="font-size:0.8rem;color:var(--muted)">${tr.desc}</div>
            </div>`;
        }).join('')}
      </div>
      <div class="modal-actions">
        <button class="btn" data-m="close">${I18N.t('close')}</button>
      </div>`);
  },

  hub() {
    App.leave();
    App.view = { name: 'hub', id: null, lvl: 0 };
    const lines = I18N.t('mascotLines');
    const cats = CATEGORIES.map((cat) => {
      const games = Games.list.filter((g) => g.cat === cat.id);
      if (!games.length) return '';
      return `
        <section class="cat" style="--c:${cat.color}">
          <h2 class="cat-title"><span>${cat.icon}</span>${I18N.t(cat.titleKey)}</h2>
          <div class="cards">
            ${games.map((g) => {
              const s = Progress.gameStars(g.id);
              const max = g.levels * 3;
              const badge = I18N.pick(g.badge);
              return `
                <button class="card" data-game="${g.id}">
                  <div class="card-icon">${g.icon}</div>
                  <div class="card-body">
                    <h3>${I18N.pick(g.title)}${badge ? ` <span class="badge">${badge}</span>` : ''}</h3>
                    <p>${I18N.pick(g.desc)}</p>
                    <div class="card-stars">
                      <div class="bar"><i style="width:${(100 * s) / max}%"></i></div>
                      <span>⭐ ${s}/${max}</span>
                    </div>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </section>`;
    }).join('');

    App.root.innerHTML = `
      <div class="hub fade-in">
        <div class="hero">
          <div class="mascot" id="mascot">🦊</div>
          <div class="bubble" id="bubble">${lines[0]}</div>
        </div>
        ${cats}
      </div>`;

    let line = 0;
    App.root.querySelector('#mascot').onclick = () => {
      line = (line + 1) % lines.length;
      const b = App.root.querySelector('#bubble');
      b.textContent = lines[line];
      FX.pop(b);
      Sound.gong();
      Sound.speak(lines[line]);
    };
    App.root.onclick = (e) => {
      const card = e.target.closest('[data-game]');
      if (card) { Sound.click(); this.levels(card.dataset.game); }
    };
  },

  levels(id) {
    App.leave();
    App.view = { name: 'levels', id, lvl: 0 };
    const g = Games.byId[id];
    const cat = this.catOf(g);
    App.root.innerHTML = `
      <div class="levels-screen fade-in" style="--c:${cat.color}">
        <div class="game-head">
          <button class="btn small secondary" data-act="hub">↩ ${I18N.t('allGames')}</button>
          <div class="game-title"><span>${g.icon}</span>${I18N.pick(g.title)}</div>
        </div>
        <div class="intro-card">
          <div class="intro-bot">🦊</div>
          <p>${I18N.pick(g.long || g.desc)}</p>
        </div>
        <div class="level-grid">
          ${Array.from({ length: g.levels }, (_, i) => {
            const un = g.free || Progress.unlocked(id, i);
            const s = Progress.get(id, i);
            const lvName = g.levelNames ? I18N.pick(g.levelNames[i]) : '';
            return `
              <button class="level ${un ? '' : 'locked'} ${s ? 'done' : ''}" data-level="${i}" ${un ? '' : 'disabled'}>
                <b>${un ? (g.levelIcons ? g.levelIcons[i] : i + 1) : '🔒'}</b>
                ${lvName ? `<small class="lv-name">${lvName}</small>` : ''}
                <span class="lv-stars">${'★'.repeat(s)}<em>${'★'.repeat(3 - s)}</em></span>
              </button>`;
          }).join('')}
        </div>
      </div>`;
    App.root.onclick = (e) => {
      if (e.target.closest('[data-act="hub"]')) { Sound.click(); this.hub(); return; }
      const lv = e.target.closest('[data-level]');
      if (lv && !lv.disabled) { Sound.click(); App.play(id, +lv.dataset.level); }
    };
  },

  resultModal(g, lvl, stars, msg) {
    const hasNext = lvl + 1 < g.levels;
    const titles = I18N.t('winTitles');
    this.openModal(`
      <div class="result-emoji">${stars === 3 ? '🏆' : stars === 2 ? '🎉' : '⭐'}</div>
      <h2>${titles[stars]}</h2>
      <div class="stars-big">
        ${[0, 1, 2].map((i) => `<span class="sb ${i < stars ? 'on' : ''}">★</span>`).join('')}
      </div>
      <p>${msg || ''}</p>
      ${!hasNext ? `<p style="color:var(--good);font-weight:800">${I18N.t('finishedAll')}</p>` : ''}
      <div class="modal-actions">
        ${hasNext ? `<button class="btn" data-m="next">${I18N.t('nextLevel')}</button>` : `<button class="btn" data-m="hub">${I18N.t('moreGames')}</button>`}
        <button class="btn secondary" data-m="again">${I18N.t('again')}</button>
        <button class="btn secondary" data-m="levels">${I18N.t('levels')}</button>
      </div>`, g, lvl);
    for (let i = 0; i < stars; i++) setTimeout(() => Sound.star(i), 220 + i * 220);
  },

  failModal(g, lvl, msg) {
    this.openModal(`
      <div class="result-emoji">🦊</div>
      <h2>${I18N.t('failTitle')}</h2>
      <p>${msg || I18N.t('failDefault')}</p>
      <div class="modal-actions">
        <button class="btn" data-m="again">${I18N.t('tryAgain')}</button>
        <button class="btn secondary" data-m="levels">${I18N.t('levels')}</button>
      </div>`, g, lvl);
  },

  openModal(html, g, lvl) {
    const m = document.getElementById('modal');
    const card = document.getElementById('modalCard');
    card.innerHTML = html;
    m.classList.remove('hidden');
    FX.pop(card);
    card.onclick = (e) => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      Sound.click();
      const a = b.dataset.m;
      if (a === 'close') this.closeModal();
      else if (a === 'next') App.play(g.id, lvl + 1);
      else if (a === 'again') App.play(g.id, lvl);
      else if (a === 'levels') this.levels(g.id);
      else this.hub();
    };
  },

  closeModal() {
    const m = document.getElementById('modal');
    if (m) m.classList.add('hidden');
  }
};
