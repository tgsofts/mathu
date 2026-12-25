'use strict';

/* ---------- Game 4: Percentages & Smart Shopping ---------- */
Games.register({
  id: 'percent_shop',
  cat: 'practice',
  icon: '🛍️',
  title: { he: 'חנות האחוזים והכסף', en: 'Percent & Money Shop' },
  desc: {
    he: '50% זה חצי, 25% זה רבע, 10% זה עשירית – מחשבים הנחות ועודף בחנות!',
    en: '50% is half, 25% is a quarter, 10% is a tenth – master discounts and change!'
  },
  long: {
    he: 'אחוזים זה בעצם שברים שמתחפשים למספרים מתוך 100! כשלומדים ש-50% = חצי ו-10% = לחלק ב-10, כל מבצע בחנות הופך לקל.',
    en: 'Percentages are just fractions out of 100! Once you know 50% = half and 10% = divide by 10, every store sale is easy.'
  },
  levels: 5,
  levelNames: [
    { he: 'סוללה ואחוזי בסיס', en: 'Battery & Basic %' },
    { he: 'מבצע 50% (חצי מחיר)', en: '50% Off (Half Price)' },
    { he: 'הנחת 10% ו-20%', en: '10% & 20% Discounts' },
    { he: 'הנחת 25% (רבע מחיר)', en: '25% Off (Quarter)' },
    { he: 'קופאי ראשי (עודף והנחה)', en: 'Master Cashier' }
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

      let prompt = '';
      let ans = 0;
      const suffix = '₪';

      if (lvl === 0) {
        const cases = [
          { n: 1, d: 2, he: 'סוללה ב-50% היא בדיוק איזה שבר?', en: 'A 50% battery is exactly which fraction?' },
          { n: 1, d: 4, he: '25% מתוך 100 זה איזה שבר?', en: '25% out of 100 is which fraction?' },
          { n: 3, d: 4, he: '75% מתוך 100 זה איזה שבר?', en: '75% out of 100 is which fraction?' },
          { n: 1, d: 10, he: '10% מתוך 100 זה איזה שבר?', en: '10% out of 100 is which fraction?' },
          { n: 1, d: 5, he: '20% מתוך 100 זה איזה שבר?', en: '20% out of 100 is which fraction?' }
        ];
        const q = cases[round % cases.length];
        api.hint(I18N.lang === 'he'
          ? 'אחוז (%) פירושו "מתוך 100". חשוב איזה חלק מתוך 100 זה!'
          : 'Percent (%) means "out of 100". Think what part of 100 that is!');

        const raw = [
          { n: q.n, d: q.d },
          { n: 1, d: 3 },
          { n: 2, d: 5 },
          { n: 3, d: 10 }
        ];
        const opts = U.shuffle(raw.filter((v, idx, arr) => arr.findIndex((x) => x.n === v.n && x.d === v.d) === idx));

        stage.innerHTML = `
          <div class="q-prompt">🔋 ${I18N.lang === 'he' ? q.he : q.en}</div>
          <div class="choices">
            ${opts.map((o) =>
              `<button class="choice-btn" data-ok="${o.n === q.n && o.d === q.d ? 1 : 0}">${U.fracHtml(o.n, o.d)}</button>`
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
        return;
      }

      if (lvl === 1) {
        const price = U.pick([20, 40, 60, 80, 100, 120, 160]);
        ans = price / 2;
        api.hint(I18N.lang === 'he'
          ? `50% הנחה = חצי מחיר! פשוט מחלקים ${price} ב-2`
          : `50% off = half price! Just divide ${price} by 2`);
        prompt = I18N.lang === 'he'
          ? `משחק עולה <b>${price} ₪</b> ויש <b>50% הנחה</b>. כמה משלמים?`
          : `A game costs <b>${price} ₪</b> with <b>50% off</b>. How much do you pay?`;
      } else if (lvl === 2) {
        const price = U.pick([30, 50, 70, 80, 90, 100, 200]);
        const pct = U.pick([10, 20]);
        const disc = (price * pct) / 100;
        ans = price - disc;
        api.hint(I18N.lang === 'he'
          ? `10% מ-${price} זה ${price / 10} (מורידים אפס!). ואז מורידים מהמחיר`
          : `10% of ${price} is ${price / 10} (drop a zero!). Then subtract from price`);
        prompt = I18N.lang === 'he'
          ? `חולצה עולה <b>${price} ₪</b> ויש <b>${pct}% הנחה</b>. מה המחיר החדש?`
          : `A shirt costs <b>${price} ₪</b> with <b>${pct}% off</b>. What is the new price?`;
      } else if (lvl === 3) {
        const price = U.pick([40, 80, 100, 120, 200]);
        const disc = price / 4;
        ans = price - disc;
        api.hint(I18N.lang === 'he'
          ? `25% זה רבע (${price} ÷ 4 = ${disc}). מורידים ${disc} מ-${price}`
          : `25% is a quarter (${price} ÷ 4 = ${disc}). Subtract ${disc} from ${price}`);
        prompt = I18N.lang === 'he'
          ? `כדורגל עולה <b>${price} ₪</b> ויש <b>25% הנחה</b>. כמה משלמים?`
          : `A soccer ball costs <b>${price} ₪</b> with <b>25% off</b>. How much do you pay?`;
      } else {
        const bill = U.pick([35, 42, 58, 65, 73, 84]);
        const paid = 100;
        ans = paid - bill;
        api.hint(I18N.lang === 'he'
          ? `השלם קודם לעשרת הקרובה מ-${bill}, ואז תוסיף עד 100`
          : `Count up from ${bill} to the next ten, then up to 100`);
        prompt = I18N.lang === 'he'
          ? `קנית ב-<b>${bill} ₪</b> ושילמת בשטר של <b>100 ₪</b>. כמה עודף תקבל?`
          : `Your total is <b>${bill} ₪</b> and you pay with <b>100 ₪</b>. What is your change?`;
      }

      const opts = new Set([ans]);
      while (opts.size < 4) {
        const fake = ans + U.pick([-15, -10, -5, 5, 10, 15, 20]);
        if (fake > 0) opts.add(fake);
      }

      stage.innerHTML = `
        <div class="q-prompt">${prompt}</div>
        <div class="choices">
          ${U.shuffle([...opts]).map((v) =>
            `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v} ${suffix}</button>`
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
