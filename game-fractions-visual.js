'use strict';

/* ---------- Pizza SVG Helper ---------- */
function renderPizzaSvg(total, selectedSet, interactive = true) {
  const cx = 105, cy = 105, r = 92;
  if (total === 1) {
    const active = selectedSet.has(0);
    return `
      <svg class="pizza-svg" viewBox="0 0 210 210">
        <circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#d97706" />
        <circle cx="${cx}" cy="${cy}" r="${r}"
          fill="${active ? '#ffb703' : '#334155'}"
          stroke="#0f172a" stroke-width="3"
          class="${interactive ? 'slice-clickable' : ''}" data-slice="0" />
        ${active ? `<circle cx="80" cy="85" r="8" fill="#ef476f"/><circle cx="130" cy="110" r="8" fill="#ef476f"/><circle cx="95" cy="135" r="8" fill="#ef476f"/>` : ''}
      </svg>`;
  }

  let paths = `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#b45309" />`;
  for (let i = 0; i < total; i++) {
    const a1 = (i * 2 * Math.PI) / total - Math.PI / 2;
    const a2 = ((i + 1) * 2 * Math.PI) / total - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const largeArc = (a2 - a1) > Math.PI ? 1 : 0;
    const active = selectedSet.has(i);
    const mid = (a1 + a2) / 2;
    const px = cx + (r * 0.55) * Math.cos(mid);
    const py = cy + (r * 0.55) * Math.sin(mid);

    paths += `
      <g class="${interactive ? 'slice-clickable' : ''}" data-slice="${i}">
        <path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z"
          fill="${active ? '#ffb703' : '#334155'}"
          stroke="#0f172a" stroke-width="3" />
        ${active ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#ef476f" pointer-events="none"/>` : ''}
      </g>`;
  }
  return `<svg class="pizza-svg" viewBox="0 0 210 210">${paths}</svg>`;
}

/* ---------- Game 1: Visual Fractions (Wax-On) ---------- */
Games.register({
  id: 'frac_visual',
  cat: 'visual',
  icon: '🍕',
  badge: { he: 'התחל כאן!', en: 'Start Here!' },
  title: { he: 'פיצריית השברים', en: 'Fraction Pizzeria' },
  desc: {
    he: 'חותכים וצובעים פרוסות פיצה אמיתיות – מבינים חצי, רבע ושליש בידיים!',
    en: 'Tap and serve real pizza slices – feel halves, quarters, and thirds visually!'
  },
  long: {
    he: 'שיטת Wax-On: לפני נוסחאות, פשוט מסתכלים ולוחצים על הפרוסות. המכנה (למטה) אומר לכמה חלקים שווים חילקנו, והמונה (למעלה) אומר כמה לקחנו.',
    en: 'Wax-On method: before formulas, just look and tap slices. Bottom number = equal parts, top number = slices taken.'
  },
  levels: 6,
  levelNames: [
    { he: 'חצאים ורבעים', en: 'Halves & Quarters' },
    { he: 'שלישים ושישיות', en: 'Thirds & Sixths' },
    { he: 'שמיניות ועשיריות', en: 'Eighths & Tenths' },
    { he: 'זיהוי מהיר', en: 'Quick Spot' },
    { he: 'השלמה לשלם', en: 'Complete the Whole' },
    { he: 'שף ראשי!', en: 'Master Chef!' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const pools = [
      [[1, 2], [1, 4], [2, 4], [3, 4], [2, 2]],
      [[1, 3], [2, 3], [1, 6], [3, 6], [5, 6]],
      [[1, 8], [3, 8], [5, 8], [7, 8], [3, 10]],
      [[1, 2], [2, 3], [3, 4], [3, 5], [4, 6]],
      [[1, 4], [2, 5], [3, 8], [2, 6], [4, 10]],
      [[2, 3], [3, 4], [5, 6], [5, 8], [7, 10]]
    ];
    const tasks = U.shuffle(pools[lvl] || pools[0]);

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);
      const [num, den] = tasks[round];
      const mode = lvl === 3 ? 'spot' : lvl === 4 ? 'complete' : 'build';

      if (mode === 'build') {
        const picked = new Set();
        api.hint(I18N.lang === 'he'
          ? `המכנה הוא <b>${den}</b> (יש ${den} פרוסות). לחץ על <b>${num}</b> פרוסות כדי להרכיב ${U.fracHtml(num, den)}!`
          : `Bottom number is <b>${den}</b> (${den} slices). Tap <b>${num}</b> slices to make ${U.fracHtml(num, den)}!`);

        const draw = () => {
          stage.innerHTML = `
            <div class="q-prompt">
              ${I18N.lang === 'he' ? `הכן הזמנה של ${U.fracHtml(num, den)} פיצה` : `Serve ${U.fracHtml(num, den)} of a pizza`}
            </div>
            <div class="visual-box">
              ${renderPizzaSvg(den, picked, true)}
              <div class="chip">${picked.size} / ${den}</div>
              <button class="btn" id="checkBtn">${I18N.t('check')}</button>
            </div>`;

          stage.querySelectorAll('[data-slice]').forEach((el) => {
            el.onclick = () => {
              const idx = +el.dataset.slice;
              if (picked.has(idx)) picked.delete(idx);
              else picked.add(idx);
              Sound.slice();
              draw();
            };
          });

          stage.querySelector('#checkBtn').onclick = () => {
            if (picked.size === num) {
              api.good(null, stage.querySelector('.pizza-svg'));
              round++;
              setTimeout(nextRound, 650);
            } else {
              mistakes++;
              api.bad(
                I18N.lang === 'he'
                  ? `בחרת ${picked.size} פרוסות, ואנחנו צריכים ${num} מתוך ${den}`
                  : `You picked ${picked.size} slices, we need ${num} out of ${den}`,
                stage.querySelector('.pizza-svg')
              );
            }
          };
        };
        draw();
      } else if (mode === 'spot') {
        const pre = new Set(U.shuffle(Array.from({ length: den }, (_, i) => i)).slice(0, num));
        api.hint(I18N.lang === 'he'
          ? 'ספור כמה פרוסות צבועות וכמה פרוסות יש בסך הכול 👀'
          : 'Count the colored slices and total slices 👀');

        const opts = U.shuffle([
          [num, den],
          [den - num || 1, den],
          [num, den + 2],
          [Math.min(den, num + 1), den]
        ].filter((v, idx, arr) => arr.findIndex((x) => x[0] === v[0] && x[1] === v[1]) === idx));
        while (opts.length < 3) opts.push([U.rand(1, den), den + 1]);

        stage.innerHTML = `
          <div class="q-prompt">${I18N.lang === 'he' ? 'איזה שבר צבוע בפיצה?' : 'Which fraction is colored?'}</div>
          <div class="visual-box">${renderPizzaSvg(den, pre, false)}</div>
          <div class="choices">
            ${U.shuffle(opts).map(([a, b]) =>
              `<button class="choice-btn" data-ok="${a === num && b === den ? 1 : 0}">${U.fracHtml(a, b)}</button>`
            ).join('')}
          </div>`;

        stage.querySelector('.choices').onclick = (e) => {
          const btn = e.target.closest('.choice-btn');
          if (!btn) return;
          if (btn.dataset.ok === '1') {
            btn.classList.add('right');
            api.good(null, btn);
            round++;
            setTimeout(nextRound, 650);
          } else {
            mistakes++;
            btn.classList.add('wrong');
            api.bad(null, btn);
          }
        };
      } else {
        const missing = den - num;
        const pre = new Set(Array.from({ length: num }, (_, i) => i));
        api.hint(I18N.lang === 'he'
          ? `שלם אחד הוא ${U.fracHtml(den, den)}. כמה פרוסות חסרות כדי להשלים את הפיצה?`
          : `One whole is ${U.fracHtml(den, den)}. How many slices are missing to finish the pizza?`);

        const opts = U.shuffle([
          [missing, den],
          [num, den],
          [Math.max(1, missing - 1), den],
          [missing, den + 1]
        ].filter((v, idx, arr) => arr.findIndex((x) => x[0] === v[0] && x[1] === v[1]) === idx));

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `יש על המגש ${U.fracHtml(num, den)}. כמה חסר לשלם?`
              : `There is ${U.fracHtml(num, den)} on the tray. How much completes 1 whole?`}
          </div>
          <div class="visual-box">${renderPizzaSvg(den, pre, false)}</div>
          <div class="choices">
            ${opts.map(([a, b]) =>
              `<button class="choice-btn" data-ok="${a === missing && b === den ? 1 : 0}">${U.fracHtml(a, b)}</button>`
            ).join('')}
          </div>`;

        stage.querySelector('.choices').onclick = (e) => {
          const btn = e.target.closest('.choice-btn');
          if (!btn) return;
          if (btn.dataset.ok === '1') {
            btn.classList.add('right');
            api.good(null, btn);
            round++;
            setTimeout(nextRound, 650);
          } else {
            mistakes++;
            btn.classList.add('wrong');
            api.bad(null, btn);
          }
        };
      }
    };

    nextRound();
  }
});
