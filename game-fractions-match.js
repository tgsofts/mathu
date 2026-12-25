'use strict';

/* ---------- Game 2: Equivalent Fractions, Compare & Add (Wax-Off) ---------- */
Games.register({
  id: 'frac_match',
  cat: 'practice',
  icon: '⚖️',
  title: { he: 'תאומי שברים וחיבור', en: 'Fraction Twins & Sum' },
  desc: {
    he: 'מגלים למה חצי שווה שני רבעים, משווים גדלים ומחברים שברים בקלות.',
    en: 'Discover why 1/2 equals 2/4, compare slice sizes, and add fractions easily.'
  },
  long: {
    he: 'שיטת Wax-Off: כשרואים שתי פיצות זו ליד זו, קל לראות שהכמות זהה גם כשהפרוסות קטנות יותר! כך מבינים הרחבה, צמצום וחיבור שברים.',
    en: 'Wax-Off method: seeing two pizzas side by side shows the amount is identical even with smaller slices!'
  },
  levels: 5,
  levelNames: [
    { he: 'שברים שווים (ציור)', en: 'Equal Twins (Visual)' },
    { he: 'מה גדול יותר?', en: 'Which is Bigger?' },
    { he: 'חיבור שברים', en: 'Adding Fractions' },
    { he: 'חיסור שברים', en: 'Subtracting Fractions' },
    { he: 'אתגר השברים', en: 'Fraction Challenge' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const eqBank = [
      { n1: 1, d1: 2, n2: 2, d2: 4, wrong: [[1, 4], [3, 4], [1, 3]] },
      { n1: 1, d1: 2, n2: 3, d2: 6, wrong: [[2, 6], [4, 6], [2, 3]] },
      { n1: 1, d1: 3, n2: 2, d2: 6, wrong: [[1, 6], [3, 6], [2, 4]] },
      { n1: 2, d1: 3, n2: 4, d2: 6, wrong: [[3, 6], [5, 6], [2, 4]] },
      { n1: 1, d1: 4, n2: 2, d2: 8, wrong: [[1, 8], [3, 8], [2, 6]] },
      { n1: 3, d1: 4, n2: 6, d2: 8, wrong: [[4, 8], [5, 8], [2, 3]] }
    ];

    const cmpBank = [
      { a:, b: [1, 4] },
      { a:, b: [1, 6] },
      { a:, b: [2, 4] },
      { a:, b: [1, 3] },
      { a:, b: [2, 5] },
      { a:, b: [1, 8] }
    ];

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      const mode = lvl === 0 ? 'eq'
        : lvl === 1 ? 'cmp'
        : lvl === 2 ? 'add'
        : lvl === 3 ? 'sub'
        : U.pick(['eq', 'cmp', 'add', 'sub']);

      if (mode === 'eq') {
        const q = eqBank[(round + lvl) % eqBank.length];
        const s1 = new Set(Array.from({ length: q.n1 }, (_, i) => i));
        api.hint(I18N.lang === 'he'
          ? 'הסתכל על החלק הצבוע. איזה שבר מכסה בדיוק את אותו שטח?'
          : 'Look at the colored area. Which fraction covers the exact same amount?');

        const opts = U.shuffle([[q.n2, q.d2], ...q.wrong]);
        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `איזה שבר שווה ל-${U.fracHtml(q.n1, q.d1)}?`
              : `Which fraction is equal to ${U.fracHtml(q.n1, q.d1)}?`}
          </div>
          <div class="visual-box">${renderPizzaSvg(q.d1, s1, false)}</div>
          <div class="choices">
            ${opts.map(([a, b]) =>
              `<button class="choice-btn" data-ok="${a === q.n2 && b === q.d2 ? 1 : 0}">${U.fracHtml(a, b)}</button>`
            ).join('')}
          </div>`;
      } else if (mode === 'cmp') {
        const item = cmpBank[(round + lvl) % cmpBank.length];
        const swap = Math.random() < 0.5;
        const left = swap ? item.b : item.a;
        const right = swap ? item.a : item.b;
        const leftBigger = (left[0] / left[1]) > (right[0] / right[1]);

        api.hint(I18N.lang === 'he'
          ? 'טיפ של סנסיי: כשמחלקים פיצה ליותר ילדים, כל פרוסה נהיית קטנה יותר! 🍕'
          : 'Sensei tip: sharing a pizza among more friends makes each slice smaller! 🍕');

        stage.innerHTML = `
          <div class="q-prompt">${I18N.lang === 'he' ? 'איזו מנה גדולה יותר?' : 'Which portion is bigger?'}</div>
          <div style="display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin:10px 0">
            ${renderPizzaSvg(left[1], new Set(Array.from({ length: left[0] }, (_, i) => i)), false)}
            ${renderPizzaSvg(right[1], new Set(Array.from({ length: right[0] }, (_, i) => i)), false)}
          </div>
          <div class="choices">
            <button class="choice-btn" data-ok="${leftBigger ? 1 : 0}">${U.fracHtml(left[0], left[1])}</button>
            <button class="choice-btn" data-ok="${!leftBigger ? 1 : 0}">${U.fracHtml(right[0], right[1])}</button>
          </div>`;
      } else if (mode === 'add') {
        const den = U.pick([4, 5, 6, 8, 10]);
        const a = U.rand(1, Math.floor(den / 2));
        const b = U.rand(1, den - a);
        const ans = a + b;

        api.hint(I18N.lang === 'he'
          ? `המכנה (${den}) נשאר אותו דבר – מחברים רק את הפרוסות למעלה: ${a} + ${b}`
          : `Bottom number (${den}) stays the same – just add the slices on top: ${a} + ${b}`);

        const opts = U.shuffle([
          [ans, den],
          [ans, den * 2],
          [Math.max(1, ans - 1), den],
          [Math.min(den + 1, ans + 1), den]
        ].filter((v, idx, arr) => arr.findIndex((x) => x[0] === v[0] && x[1] === v[1]) === idx));

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem">
            ${U.fracHtml(a, den)} + ${U.fracHtml(b, den)} = ?
          </div>
          <div class="choices">
            ${opts.map(([x, y]) =>
              `<button class="choice-btn" data-ok="${x === ans && y === den ? 1 : 0}">${U.fracHtml(x, y)}</button>`
            ).join('')}
          </div>`;
      } else {
        const den = U.pick([4, 5, 6, 8, 10]);
        const a = U.rand(3, den);
        const b = U.rand(1, a - 1);
        const ans = a - b;

        api.hint(I18N.lang === 'he'
          ? `מחסרים רק את המונים למעלה (${a} - ${b}), והמכנה (${den}) נשאר!`
          : `Subtract only the top numbers (${a} - ${b}), keep ${den} on the bottom!`);

        const opts = U.shuffle([
          [ans, den],
          [ans + 1, den],
          [Math.max(1, ans - 1), den],
          [a + b, den]
        ].filter((v, idx, arr) => arr.findIndex((x) => x[0] === v[0] && x[1] === v[1]) === idx));

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem">
            ${U.fracHtml(a, den)} − ${U.fracHtml(b, den)} = ?
          </div>
          <div class="choices">
            ${opts.map(([x, y]) =>
              `<button class="choice-btn" data-ok="${x === ans && y === den ? 1 : 0}">${U.fracHtml(x, y)}</button>`
            ).join('')}
          </div>`;
      }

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
    };

    nextRound();
  }
});
