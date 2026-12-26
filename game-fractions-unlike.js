'use strict';

/* ---------- Game 8: Unlike Denominators (Wax-On Pizza Slicer + Wax-Off) ---------- */
Games.register({
  id: 'frac_unlike',
  cat: 'practice',
  icon: '🔪',
  badge: { he: 'כיתה ו׳-ז׳', en: 'Grade 6-7' },
  title: { he: 'חיבור שברים (מכנה שונה)', en: 'Unlike Fractions Lab' },
  desc: {
    he: 'חותכים פיצה לפרוסות שוות מול העיניים ומחברים שברים עם מכנה שונה בקלות!',
    en: 'Slice pizzas into matching pieces visually and add unlike fractions effortlessly!'
  },
  long: {
    he: 'אי אפשר לחבר חצי פיצה ורבע פיצה בלי לחתוך קודם לפרוסות באותו גודל! לחץ על כפתור החיתוך ותראה איך המכנה המשותף קורה מול העיניים.',
    en: 'You cannot add 1/2 and 1/4 without slicing them to the same size first! Tap the slicer button to see common denominators live.'
  },
  levels: 5,
  levelNames: [
    { he: 'מעבדת החיתוך (חצי ורבע)', en: 'Slicer Lab (Halves & Quarters)' },
    { he: 'שלישים ושישיות (ויזואלי)', en: 'Thirds & Sixths (Visual)' },
    { he: 'חיבור שברים (חצאים/רבעים/שמיניות)', en: 'Add Halves, Quarters & Eighths' },
    { he: 'חיבור שלישים, שישיות ועשיריות', en: 'Add Thirds, Sixths & Tenths' },
    { he: 'חיסור שברים במכנה שונה', en: 'Subtract Unlike Fractions' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const visualBank = [
      { n1: 1, d1: 2, n2: 1, d2: 4, ansN: 3, ansD: 4, fakes: [{ n: 2, d: 6 }, { n: 2, d: 4 }, { n: 1, d: 3 }] },
      { n1: 1, d1: 2, n2: 1, d2: 6, ansN: 4, ansD: 6, fakes: [{ n: 2, d: 8 }, { n: 2, d: 6 }, { n: 3, d: 6 }] },
      { n1: 1, d1: 3, n2: 1, d2: 6, ansN: 3, ansD: 6, fakes: [{ n: 2, d: 9 }, { n: 2, d: 6 }, { n: 4, d: 6 }] },
      { n1: 2, d1: 3, n2: 1, d2: 6, ansN: 5, ansD: 6, fakes: [{ n: 3, d: 9 }, { n: 3, d: 6 }, { n: 4, d: 6 }] },
      { n1: 1, d1: 4, n2: 3, d2: 8, ansN: 5, ansD: 8, fakes: [{ n: 4, d: 12 }, { n: 4, d: 8 }, { n: 6, d: 8 }] }
    ];

    const addBank = [
      { n1: 1, d1: 2, n2: 3, d2: 8, ansN: 7, ansD: 8, fakes: [{ n: 4, d: 10 }, { n: 5, d: 8 }, { n: 4, d: 8 }] },
      { n1: 3, d1: 4, n2: 1, d2: 8, ansN: 7, ansD: 8, fakes: [{ n: 4, d: 12 }, { n: 4, d: 8 }, { n: 5, d: 8 }] },
      { n1: 1, d1: 5, n2: 3, d2: 10, ansN: 5, ansD: 10, fakes: [{ n: 4, d: 15 }, { n: 4, d: 10 }, { n: 6, d: 10 }] },
      { n1: 2, d1: 5, n2: 1, d2: 10, ansN: 5, ansD: 10, fakes: [{ n: 3, d: 15 }, { n: 3, d: 10 }, { n: 7, d: 10 }] },
      { n1: 1, d1: 3, n2: 2, d2: 6, ansN: 4, ansD: 6, fakes: [{ n: 3, d: 9 }, { n: 3, d: 6 }, { n: 5, d: 6 }] }
    ];

    const subBank = [
      { n1: 1, d1: 2, n2: 1, d2: 4, ansN: 1, ansD: 4, fakes: [{ n: 0, d: 2 }, { n: 2, d: 4 }, { n: 1, d: 6 }] },
      { n1: 3, d1: 4, n2: 1, d2: 2, ansN: 1, ansD: 4, fakes: [{ n: 2, d: 2 }, { n: 2, d: 4 }, { n: 1, d: 8 }] },
      { n1: 5, d1: 6, n2: 1, d2: 3, ansN: 3, ansD: 6, fakes: [{ n: 4, d: 3 }, { n: 4, d: 6 }, { n: 2, d: 6 }] },
      { n1: 7, d1: 8, n2: 1, d2: 4, ansN: 5, ansD: 8, fakes: [{ n: 6, d: 4 }, { n: 6, d: 8 }, { n: 3, d: 8 }] },
      { n1: 4, d1: 5, n2: 3, d2: 10, ansN: 5, ansD: 10, fakes: [{ n: 1, d: 5 }, { n: 1, d: 10 }, { n: 7, d: 10 }] }
    ];

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      if (lvl <= 1) {
        const q = visualBank[round % visualBank.length];
        const factor = q.ansD / q.d1;
        let sliced = false;

        api.hint(I18N.lang === 'he'
          ? `לחץ על <b>"חתוך לפרוסות שוות 🔪"</b> כדי להפוך את ${U.fracHtml(q.n1, q.d1)} ל-${U.fracHtml(q.n1 * factor, q.ansD)}!`
          : `Tap <b>"Slice Equal Pieces 🔪"</b> to turn ${U.fracHtml(q.n1, q.d1)} into ${U.fracHtml(q.n1 * factor, q.ansD)}!`);

        const draw = () => {
          const curD1 = sliced ? q.ansD : q.d1;
          const curN1 = sliced ? q.n1 * factor : q.n1;
          const s1 = new Set(Array.from({ length: curN1 }, (_, i) => i));
          const s2 = new Set(Array.from({ length: q.n2 }, (_, i) => i));
          const opts = U.shuffle([{ n: q.ansN, d: q.ansD }, ...q.fakes]);

          stage.innerHTML = `
            <div class="q-prompt" dir="ltr" style="font-size:1.55rem;">
              ${U.fracHtml(curN1, curD1)} + ${U.fracHtml(q.n2, q.d2)} = ?
            </div>
            <div style="display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;margin:8px 0;">
              <div style="transform:scale(0.82);">${renderPizzaSvg(curD1, s1, false)}</div>
              <span style="font-size:1.8rem;font-weight:900;">+</span>
              <div style="transform:scale(0.82);">${renderPizzaSvg(q.d2, s2, false)}</div>
            </div>
            <div style="text-align:center;margin-bottom:10px;">
              ${!sliced
                ? `<button class="btn small" id="sliceBtn">${I18N.lang === 'he' ? 'חתוך לפרוסות שוות 🔪' : 'Slice Equal Pieces 🔪'}</button>`
                : `<span class="chip" style="color:var(--good);">✔ ${I18N.lang === 'he' ? `עכשיו לשתיהן מכנה ${q.ansD}!` : `Both have ${q.ansD} slices now!`}</span>`
              }
            </div>
            <div class="choices">
              ${opts.map((o) =>
                `<button class="choice-btn" data-ok="${o.n === q.ansN && o.d === q.ansD ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
              ).join('')}
            </div>`;

          const sliceBtn = stage.querySelector('#sliceBtn');
          if (sliceBtn) {
            sliceBtn.onclick = () => {
              sliced = true;
              Sound.slice();
              draw();
            };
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
        draw();
        return;
      }

      const isSub = lvl === 4;
      const bank = isSub ? subBank : lvl === 2 ? visualBank : addBank;
      const q = bank[round % bank.length];
      const factor = q.ansD / q.d1;

      api.hint(I18N.lang === 'he'
        ? `הרחב את ${U.fracHtml(q.n1, q.d1)} פי ${factor} -> תקבל ${U.fracHtml(q.n1 * factor, q.ansD)}. עכשיו ${isSub ? 'חסר' : 'חבר'} רק למעלה!`
        : `Expand ${U.fracHtml(q.n1, q.d1)} by ${factor} -> ${U.fracHtml(q.n1 * factor, q.ansD)}. Now ${isSub ? 'subtract' : 'add'} the tops!`);

      const opts = U.shuffle([{ n: q.ansN, d: q.ansD }, ...q.fakes]);
      stage.innerHTML = `
        <div class="q-prompt" dir="ltr" style="font-size:1.7rem;">
          ${U.fracHtml(q.n1, q.d1)} ${isSub ? '−' : '+'} ${U.fracHtml(q.n2, q.d2)} = ?
        </div>
        <div class="choices">
          ${opts.map((o) =>
            `<button class="choice-btn" data-ok="${o.n === q.ansN && o.d === q.ansD ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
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
    };

    nextRound();
  }
});
