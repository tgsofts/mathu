'use strict';

/* ---------- Game 11: Balance Scale & Simple Equations (Grade 6-7) ---------- */
Games.register({
  id: 'balance_equations',
  cat: 'master',
  icon: '⚖️',
  badge: { he: 'כיתה ז׳', en: 'Grade 7' },
  title: { he: 'מאזני המשוואות (x)', en: 'Equation Balance (x)' },
  desc: {
    he: 'שומרים על שיווי משקל במאזניים ומגלים כמה שווה הקופסה המסתורית x!',
    en: 'Keep the scale balanced and discover what the mystery box x equals!'
  },
  long: {
    he: 'שיטת Wax-On: משוואה היא כמו מאזניים! אם מורידים אותו משקל משתי הכפות יחד, המאזניים נשארים מאוזנים ו-x מתגלה לבד.',
    en: 'Wax-On method: an equation is a balance scale! Remove the same weight from both sides to isolate x effortlessly.'
  },
  levels: 5,
  levelNames: [
    { he: 'מאזניים בידיים (מורידים משני הצדדים)', en: 'Hands-On Balance Scale' },
    { he: 'חלוקה שווה במאזניים (2x, 3x)', en: 'Equal Groups on Scale (2x, 3x)' },
    { he: 'משוואות חיבור וחיסור (x + 5 = 12)', en: 'Add & Subtract Equations' },
    { he: 'משוואות כפל וחילוק (4x = 24)', en: 'Multiply & Divide Equations' },
    { he: 'אתגר כיתה ז׳ (2x + 3 = 11)', en: 'Grade 7 Two-Step Equations' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const makeChoices = (ans) => {
      const opts = new Set([ans]);
      while (opts.size < 4) {
        const f = ans + U.pick([-4, -2, -1, 1, 2, 3, 5]);
        if (f > 0) opts.add(f);
      }
      return `<div class="choices" dir="ltr">${U.shuffle([...opts]).map((v) =>
        `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">x = ${v}</button>`
      ).join('')}</div>`;
    };

    const bindChoices = () => {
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

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      if (lvl === 0) {
        const xVal = U.rand(2, 7);
        let extra = U.rand(2, 5);
        api.hint(I18N.lang === 'he'
          ? `לחץ על <b>"הורד 1 משני הצדדים ⚖️"</b> עד שהקופסה 📦 x תישאר לבד!`
          : `Tap <b>"Remove 1 from Both Sides ⚖️"</b> until box 📦 x is alone!`);

        const draw = () => {
          const wBadge = `<span style="background:#334155;padding:4px 8px;border-radius:8px;font-weight:800;">1</span>`;
          stage.innerHTML = `
            <div class="q-prompt" dir="ltr" style="font-size:1.6rem;">x + ${extra} = ${xVal + extra}</div>
            <div class="visual-box">
              <div style="display:flex;align-items:stretch;justify-content:center;gap:10px;width:100%;max-width:420px;">
                <div style="flex:1;background:rgba(15,23,42,0.65);border:2px solid var(--blue);border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;">
                  <span style="background:var(--accent);color:#0f172a;padding:6px 12px;border-radius:10px;font-weight:900;">📦 x</span>
                  ${wBadge.repeat(extra)}
                </div>
                <div style="display:flex;align-items:center;font-size:1.6rem;font-weight:900;color:var(--good);">=</div>
                <div style="flex:1;background:rgba(15,23,42,0.65);border:2px solid var(--good);border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;">
                  ${wBadge.repeat(xVal + extra)}
                </div>
              </div>
              ${extra > 0
                ? `<button class="btn small" id="peelBtn">${I18N.lang === 'he' ? 'הורד 1 משני הצדדים ⚖️' : 'Remove 1 from Both Sides ⚖️'}</button>`
                : `<span class="chip" style="color:var(--good);">✔ x = ${xVal}</span>`
              }
            </div>
            ${makeChoices(xVal)}`;

          const peelBtn = stage.querySelector('#peelBtn');
          if (peelBtn) peelBtn.onclick = () => { extra--; Sound.slice(); draw(); };
          bindChoices();
        };
        draw();
        return;
      }

      if (lvl === 1) {
        const boxes = U.rand(2, 4);
        const xVal = U.rand(2, 8);
        const total = boxes * xVal;
        const boxBadge = `<span style="background:var(--accent);color:#0f172a;padding:6px 11px;border-radius:10px;font-weight:900;">📦 x</span>`;

        api.hint(I18N.lang === 'he'
          ? `יש ${boxes} קופסאות x זהות שיחד שוות ${total}. חלק ${total} ב-${boxes}!`
          : `There are ${boxes} identical x boxes totaling ${total}. Divide ${total} by ${boxes}!`);

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem;">${boxes}x = ${total}</div>
          <div class="visual-box">
            <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;background:rgba(15,23,42,0.65);padding:12px 18px;border-radius:16px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">${boxBadge.repeat(boxes)}</div>
              <span style="font-size:1.6rem;font-weight:900;color:var(--good);">=</span>
              <span style="background:#334155;padding:8px 16px;border-radius:12px;font-size:1.3rem;font-weight:900;">${total}</span>
            </div>
          </div>
          ${makeChoices(xVal)}`;
        bindChoices();
        return;
      }

      let prompt = '';
      let ans = 0;

      if (lvl === 2) {
        const isPlus = Math.random() < 0.5;
        const xVal = U.rand(4, 22);
        const k = U.rand(3, 15);
        if (isPlus) {
          ans = xVal;
          prompt = `x + ${k} = ${xVal + k}`;
          api.hint(I18N.lang === 'he' ? `הפוך פלוס למינוס: ${xVal + k} − ${k}` : `Undo plus with minus: ${xVal + k} − ${k}`);
        } else {
          ans = xVal + k;
          prompt = `x − ${k} = ${xVal}`;
          api.hint(I18N.lang === 'he' ? `הורדנו ${k} ונשאר ${xVal}. חבר ${xVal} + ${k}!` : `Add ${xVal} + ${k} to find x!`);
        }
      } else if (lvl === 3) {
        const a = U.rand(2, 9);
        ans = U.rand(3, 10);
        prompt = `${a}x = ${a * ans}`;
        api.hint(I18N.lang === 'he' ? `${a}x זה ${a} כפול x. חלק ${a * ans} ב-${a}!` : `Divide ${a * ans} by ${a}!`);
      } else {
        const a = U.pick([2, 3, 4, 5]);
        ans = U.rand(2, 8);
        const b = U.rand(2, 9);
        const res = a * ans + b;
        prompt = `${a}x + ${b} = ${res}`;
        api.hint(I18N.lang === 'he'
          ? `שלב 1: הורד ${b} (${res} − ${b} = ${a * ans}). שלב 2: חלק ב-${a}!`
          : `Step 1: subtract ${b} (${res} − ${b} = ${a * ans}). Step 2: divide by ${a}!`);
      }

      stage.innerHTML = `<div class="q-prompt" dir="ltr" style="font-size:1.85rem;">${prompt}</div>${makeChoices(ans)}`;
      bindChoices();
    };

    nextRound();
  }
});
