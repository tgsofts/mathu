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
      { n1: 1, d1: 2, n2: 2, d2: 4, wrong: [{ n: 1, d: 4 }, { n: 3, d: 4 }, { n: 1, d: 3 }] },
      { n1: 1, d1: 2, n2: 3, d2: 6, wrong: [{ n: 2, d: 6 }, { n: 4, d: 6 }, { n: 2, d: 3 }] },
      { n1: 1, d1: 3, n2: 2, d2: 6, wrong: [{ n: 1, d: 6 }, { n: 3, d: 6 }, { n: 2, d: 4 }] },
      { n1: 2, d1: 3, n2: 4, d2: 6, wrong: [{ n: 3, d: 6 }, { n: 5, d: 6 }, { n: 2, d: 4 }] },
      { n1: 1, d1: 4, n2: 2, d2: 8, wrong: [{ n: 1, d: 8 }, { n: 3, d: 8 }, { n: 2, d: 6 }] },
      { n1: 3, d1: 4, n2: 6, d2: 8, wrong: [{ n: 4, d: 8 }, { n: 5, d: 8 }, { n: 2, d: 3 }] }
    ];

    const cmpBank = [
      { an: 1, ad: 2, bn: 1, bd: 4 },
      { an: 1, ad: 3, bn: 1, bd: 6 },
      { an: 3, ad: 4, bn: 2, bd: 4 },
      { an: 2, ad: 3, bn: 1, bd: 3 },
      { an: 4, ad: 5, bn: 2, bd: 5 },
      { an: 1, ad: 4, bn: 1, bd: 8 }
    ];

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      const modes = ['eq', 'cmp', 'add', 'sub'];
      const mode = lvl < 4 ? modes[lvl] : U.pick(modes);

      if (mode === 'eq') {
        const q = eqBank[(round + lvl) % eqBank.length];
        const s1 = new Set(Array.from({ length: q.n1 }, (_, i) => i));
        api.hint(I18N.lang === 'he'
          ? 'הסתכל על החלק הצבוע. איזה שבר מכסה בדיוק את אותו שטח?'
          : 'Look at the colored area. Which fraction covers the exact same amount?');

        const opts = U.shuffle([{ n: q.n2, d: q.d2 }, ...q.wrong]);
        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `איזה שבר שווה ל-${U.fracHtml(q.n1, q.d1)}?`
              : `Which fraction is equal to ${U.fracHtml(q.n1, q.d1)}?`}
          </div>
          <div class="visual-box">${renderPizzaSvg(q.d1, s1, false)}</div>
          <div class="choices">
            ${opts.map((o) =>
              `<button class="choice-btn" data-ok="${o.n === q.n2 && o.d === q.d2 ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
            ).join('')}
          </div>`;
      } else if (mode === 'cmp') {
        const item = cmpBank[(round + lvl) % cmpBank.length];
        const swap = Math.random() < 0.5;
        const left = swap ? { n: item.bn, d: item.bd } : { n: item.an, d: item.ad };
        const right = swap ? { n: item.an, d: item.ad } : { n: item.bn, d: item.bd };
        const leftBigger = (left.n / left.d) > (right.n / right.d);

        api.hint(I18N.lang === 'he'
          ? 'טיפ של סנסיי: כשמחלקים פיצה ליותר ילדים, כל פרוסה נהיית קטנה יותר! 🍕'
          : 'Sensei tip: sharing a pizza among more friends makes each slice smaller! 🍕');

        stage.innerHTML = `
          <div class="q-prompt">${I18N.lang === 'he' ? 'איזו מנה גדולה יותר?' : 'Which portion is bigger?'}</div>
          <div style="display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin:10px 0">
            ${renderPizzaSvg(left.d, new Set(Array.from({ length: left.n }, (_, i) => i)), false)}
            ${renderPizzaSvg(right.d, new Set(Array.from({ length: right.n }, (_, i) => i)), false)}
          </div>
          <div class="choices">
            <button class="choice-btn" data-ok="${leftBigger ? 1 : 0}">${U.fracHtml(left.n, left.d)}</button>
            <button class="choice-btn" data-ok="${!leftBigger ? 1 : 0}">${U.fracHtml(right.n, right.d)}</button>
          </div>`;
      } else if (mode === 'add') {
        const den = U.pick([4, 5, 6, 8, 10]);
        const a = U.rand(1, Math.floor(den / 2));
        const b = U.rand(1, den - a);
        const ans = a + b;

        api.hint(I18N.lang === 'he'
          ? `המכנה (${den}) נשאר אותו דבר – מחברים רק את הפרוסות למעלה: ${a} + ${b}`
          : `Bottom number (${den}) stays the same – just add the slices on top: ${a} + ${b}`);

        const raw = [
          { n: ans, d: den },
          { n: ans, d: den * 2 },
          { n: Math.max(1, ans - 1), d: den },
          { n: Math.min(den + 1, ans + 1), d: den }
        ];
        const opts = U.shuffle(raw.filter((v, idx, arr) => arr.findIndex((x) => x.n === v.n && x.d === v.d) === idx));

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem">
            ${U.fracHtml(a, den)} + ${U.fracHtml(b, den)} = ?
          </div>
          <div class="choices">
            ${opts.map((o) =>
              `<button class="choice-btn" data-ok="${o.n === ans && o.d === den ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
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

        const raw = [
          { n: ans, d: den },
          { n: ans + 1, d: den },
          { n: Math.max(1, ans - 1), d: den },
          { n: a + b, d: den }
        ];
        const opts = U.shuffle(raw.filter((v, idx, arr) => arr.findIndex((x) => x.n === v.n && x.d === v.d) === idx));

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem">
            ${U.fracHtml(a, den)} − ${U.fracHtml(b, den)} = ?
          </div>
          <div class="choices">
            ${opts.map((o) =>
              `<button class="choice-btn" data-ok="${o.n === ans && o.d === den ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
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
