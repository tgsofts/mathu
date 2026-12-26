'use strict';

/* ---------- Game 9: Multiplication Table Dojo ---------- */
Games.register({
  id: 'times_dojo',
  cat: 'practice',
  icon: '⚡',
  title: { he: 'דוג׳ו לוח הכפל', en: 'Times Table Dojo' },
  desc: {
    he: 'שולטים בלוח הכפל עד 10×10 דרך קבוצות כוכבים, טריקים חכמים ואתגרי מהירות!',
    en: 'Master the 10×10 times table with star groups, smart tricks, and missing factors!'
  },
  long: {
    he: 'כפל הוא פשוט חיבור חוזר של קבוצות שוות! ברגע שמכירים את כפולות 2, 5, 10 ו-9, כל לוח הכפל הופך למשחק ילדים.',
    en: 'Multiplication is just repeated equal groups! Once you master 2s, 5s, 10s, and 9s, the whole table becomes easy.'
  },
  levels: 5,
  levelNames: [
    { he: 'קבוצות כוכבים (×2, ×3, ×4)', en: 'Star Groups (×2, ×3, ×4)' },
    { he: 'טריק החמישיות והעשיריות (×5, ×10)', en: '5s & 10s Power' },
    { he: 'הכפולות המאתגרות (×6, ×7, ×8, ×9)', en: 'Tricky Tables (6, 7, 8, 9)' },
    { he: 'השלמת גורם חסר (7 × ? = 56)', en: 'Missing Factor (Grade 6-7)' },
    { he: 'מאסטר לוח הכפל (עד 10×10)', en: 'Times Table Master' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 6;
    let round = 0;
    let mistakes = 0;

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      let a = 2, b = 2;
      if (lvl === 0) {
        a = U.pick([2, 3, 4]);
        b = U.rand(2, 6);
      } else if (lvl === 1) {
        a = U.pick([5, 10]);
        b = U.rand(2, 10);
      } else if (lvl === 2) {
        a = U.pick([6, 7, 8, 9]);
        b = U.rand(4, 9);
      } else {
        a = U.rand(3, 10);
        b = U.rand(3, 10);
      }

      const prod = a * b;
      const isMissing = lvl === 3 || (lvl === 4 && round % 2 === 1);
      const ans = isMissing ? b : prod;

      if (lvl === 0) {
        const groupsHtml = Array.from({ length: a }, () =>
          `<div style="background:rgba(255,255,255,0.08);padding:6px 10px;border-radius:12px;font-size:1.1rem;">${'⭐'.repeat(b)}</div>`
        ).join('');
        api.hint(I18N.lang === 'he'
          ? `יש כאן ${a} קבוצות, ובכל קבוצה ${b} כוכבים`
          : `There are ${a} groups with ${b} stars in each`);

        const opts = new Set([ans]);
        while (opts.size < 4) {
          const f = ans + U.pick([-4, -2, -1, 1, 2, 4, a]);
          if (f > 0) opts.add(f);
        }

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem;">${a} × ${b} = ?</div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">${groupsHtml}</div>
          <div class="choices">
            ${U.shuffle([...opts]).map((v) =>
              `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v}</button>`
            ).join('')}
          </div>`;
      } else {
        if (a === 9 || b === 9) {
          const other = a === 9 ? b : a;
          api.hint(I18N.lang === 'he'
            ? `טריק כפול 9: חשב ${other} × 10 = ${other * 10}, והורד ${other}!`
            : `9s trick: do ${other} × 10 = ${other * 10}, then subtract ${other}!`);
        } else if (a === 5 || b === 5) {
          const other = a === 5 ? b : a;
          api.hint(I18N.lang === 'he'
            ? `טריק כפול 5: זה בדיוק חצי מ-${other} × 10 (${other * 10})!`
            : `5s trick: it is half of ${other} × 10 (${other * 10})!`);
        } else {
          api.hint(I18N.lang === 'he'
            ? (isMissing ? `חשוב: ${a} כפול כמה שווה ${prod}?` : `אפשר להפוך: ${a} × ${b} זה בדיוק כמו ${b} × ${a}`)
            : (isMissing ? `Think: ${a} times what equals ${prod}?` : `Tip: ${a} × ${b} is the exact same as ${b} × ${a}`));
        }

        const opts = new Set([ans]);
        while (opts.size < 4) {
          const step = isMissing ? U.pick([-2, -1, 1, 2, 3]) : U.pick([-a, a, -b, b, -2, 2, 5]);
          const f = ans + step;
          if (f > 0) opts.add(f);
        }

        const promptText = isMissing ? `${a} × ? = ${prod}` : `${a} × ${b} = ?`;
        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.85rem;">${promptText}</div>
          <div class="choices">
            ${U.shuffle([...opts]).map((v) =>
              `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v}</button>`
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
          setTimeout(nextRound, 600);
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
