'use strict';

/* ---------- Game 10: Plus, Minus & Underground Elevator (Up to Grade 7) ---------- */
Games.register({
  id: 'plus_minus_lift',
  cat: 'master',
  icon: '🛗',
  badge: { he: 'כולל כיתה ז׳', en: 'Incl. Gr. 7' },
  title: { he: 'מעלית הפלוס והמינוס', en: 'Plus & Minus Elevator' },
  desc: {
    he: 'עולים ויורדים במעלית מעל ומתחת לאדמה – ושולטים בחיבור, חיסור ומספרים מכוונים!',
    en: 'Ride the elevator above and below ground – master addition, subtraction, and negative numbers!'
  },
  long: {
    he: 'שיטת Wax-On: כשרואים מעלית שיורדת מקומה 2 שלוש קומות למטה, ברור מיד שמגיעים לחניון -1! ככה מספרים מכוונים של כיתה ז׳ נהיים קלים.',
    en: 'Wax-On method: riding an elevator 3 floors down from floor 2 lands right on -1! Grade 7 negative numbers made crystal clear.'
  },
  levels: 5,
  levelNames: [
    { he: 'מעלית הקומות (הזזה בידיים)', en: 'Floor Elevator (Hands-On)' },
    { he: 'יורדים לחניון (-1, -2, -3)', en: 'Underground Parking (-1, -2)' },
    { he: 'חיבור וחיסור מהיר (עד 100)', en: 'Fast Plus & Minus (to 100)' },
    { he: 'השלמת המספר החסר', en: 'Find the Missing Number' },
    { he: 'מעלית המאסטר (מספרים מכוונים)', en: 'Master Lift (Signed Numbers)' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      if (lvl <= 1) {
        const minF = lvl === 0 ? 0 : -4;
        const maxF = lvl === 0 ? 6 : 4;
        const start = lvl === 0 ? U.rand(1, 5) : U.rand(-2, 3);
        let delta = U.pick([-3, -2, -1, 1, 2, 3]);
        if (start + delta < minF || start + delta > maxF) delta = -delta;
        const target = start + delta;
        let current = start;

        const dirText = delta > 0
          ? (I18N.lang === 'he' ? `עלה <b>${delta}</b> קומות למעלה (+${delta})` : `go UP <b>${delta}</b> floors (+${delta})`)
          : (I18N.lang === 'he' ? `רד <b>${Math.abs(delta)}</b> קומות למטה (${delta})` : `go DOWN <b>${Math.abs(delta)}</b> floors (${delta})`);

        api.hint(I18N.lang === 'he'
          ? `המעלית מתחילה בקומה ${start}. לחץ על החצים כדי להגיע לקומה הנכונה!`
          : `Elevator starts at floor ${start}. Tap the arrows to move to the target floor!`);

        const draw = () => {
          const floorsHtml = [];
          for (let f = maxF; f >= minF; f--) {
            const isHere = f === current;
            const isZero = f === 0;
            const label = f === 0 ? (I18N.lang === 'he' ? '0 (קרקע)' : '0 (Ground)') : (f > 0 ? `+${f}` : `${f}`);
            floorsHtml.push(`
              <div style="display:flex;align-items:center;justify-content:space-between;padding:5px 12px;border-radius:10px;
                background:${isHere ? 'rgba(6,214,160,0.28)' : isZero ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.5)'};
                border:1px solid ${isHere ? 'var(--good)' : 'rgba(255,255,255,0.1)'};width:220px;">
                <span dir="ltr" style="font-weight:800;color:${f < 0 ? '#ff9f1c' : 'var(--text)'};">${label}</span>
                <span>${isHere ? '🛗 🦊' : ''}</span>
              </div>
            `);
          }

          stage.innerHTML = `
            <div class="q-prompt">
              ${I18N.lang === 'he'
                ? `אתה בקומה <b dir="ltr">${start}</b>. ${dirText}!`
                : `You are on floor <b dir="ltr">${start}</b>. ${dirText}!`}
            </div>
            <div class="visual-box" style="gap:5px;">
              ${floorsHtml.join('')}
              <div style="display:flex;gap:12px;margin-top:10px;">
                <button class="btn secondary" id="upBtn">⬆️ +1</button>
                <button class="btn secondary" id="downBtn">⬇️ -1</button>
                <button class="btn" id="checkBtn">${I18N.t('check')}</button>
              </div>
            </div>`;

          stage.querySelector('#upBtn').onclick = () => {
            if (current < maxF) { current++; Sound.pop(); draw(); }
          };
          stage.querySelector('#downBtn').onclick = () => {
            if (current > minF) { current--; Sound.slice(); draw(); }
          };
          stage.querySelector('#checkBtn').onclick = () => {
            if (current === target) {
              api.good(`${start} ${delta >= 0 ? '+' : '−'} ${Math.abs(delta)} = ${target}`, stage.querySelector('.visual-box'));
              round++;
              setTimeout(nextRound, 650);
            } else {
              mistakes++;
              api.bad(null, stage.querySelector('.visual-box'));
            }
          };
        };
        draw();
        return;
      }

      let prompt = '';
      let ans = 0;

      if (lvl === 2) {
        const isAdd = Math.random() < 0.5;
        if (isAdd) {
          const a = U.rand(24, 68);
          const b = U.rand(12, 29);
          ans = a + b;
          prompt = `<span dir="ltr" style="font-size:1.85rem;">${a} + ${b} = ?</span>`;
          api.hint(I18N.lang === 'he' ? 'חבר קודם עשרות ואז אחדות!' : 'Add the tens first, then the ones!');
        } else {
          const a = U.rand(45, 95);
          const b = U.rand(14, 38);
          ans = a - b;
          prompt = `<span dir="ltr" style="font-size:1.85rem;">${a} − ${b} = ?</span>`;
          api.hint(I18N.lang === 'he' ? 'הורד קודם את העשרות השלמות ואז את היחידות' : 'Subtract whole tens first, then the ones');
        }
      } else if (lvl === 3) {
        const a = U.rand(15, 45);
        ans = U.rand(12, 35);
        const total = a + ans;
        prompt = `<span dir="ltr" style="font-size:1.85rem;">${a} + ? = ${total}</span>`;
        api.hint(I18N.lang === 'he'
          ? `כמה צריך להוסיף ל-${a} כדי להגיע ל-${total}?`
          : `How much do you add to ${a} to reach ${total}?`);
      } else {
        const a = U.rand(-6, 5);
        const step = U.pick([-7, -5, -4, -3, 3, 4, 5, 7]);
        ans = a + step;
        const op = step >= 0 ? `+ ${step}` : `− ${Math.abs(step)}`;
        prompt = `<span dir="ltr" style="font-size:1.85rem;">(${a}) ${op} = ?</span>`;
        api.hint(I18N.lang === 'he'
          ? 'דמיין את המעלית: פלוס עולה למעלה, מינוס יורד למטה!'
          : 'Picture the elevator: plus goes up, minus goes down!');
      }

      const opts = new Set([ans]);
      while (opts.size < 4) {
        const fake = ans + U.pick([-10, -4, -2, -1, 1, 2, 4, 10]);
        if (lvl === 4 || fake >= 0) opts.add(fake);
      }

      stage.innerHTML = `
        <div class="q-prompt">${prompt}</div>
        <div class="choices" dir="ltr">
          ${U.shuffle([...opts]).map((v) =>
            `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v}</button>`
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
