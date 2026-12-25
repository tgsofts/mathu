'use strict';

/* ---------- Game 6: Fair Division, Remainders & Decimals ---------- */
Games.register({
  id: 'div_decimals',
  cat: 'master',
  icon: '🍬',
  title: { he: 'חלוקה הוגנת ועשרוניים', en: 'Fair Share & Decimals' },
  desc: {
    he: 'מחלקים ממתקים שווה בשווה, מגלים מה השארית, ומכירים שברים עשרוניים (0.5, 0.25)!',
    en: 'Share candies equally, find remainders, and connect fractions to decimals (0.5, 0.25)!'
  },
  long: {
    he: 'חילוק הוא פשוט לחלק שווה בשווה בין חברים – ומה שנשאר בצד הוא השארית! ובשברים עשרוניים תגלה ש-0.5 זה בדיוק חצי.',
    en: 'Division is simply sharing equally among friends – whatever is left over is the remainder! And 0.5 is just a half.'
  },
  levels: 5,
  levelNames: [
    { he: 'חלוקה שווה (בסיס)', en: 'Equal Sharing' },
    { he: 'חילוק עם שארית 🍬', en: 'Division with Remainder 🍬' },
    { he: 'שבר ועשרוני (0.5, 0.25)', en: 'Fractions to Decimals' },
    { he: 'חיבור עשרוניים (כסף)', en: 'Decimal Money Sum' },
    { he: 'אלוף החלוקה והעשרוניים', en: 'Division & Decimal Pro' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const decBank = [
      { n: 1, d: 2, dec: '0.5', fakes: ['0.2', '0.25', '1.2'] },
      { n: 1, d: 4, dec: '0.25', fakes: ['0.4', '0.5', '0.75'] },
      { n: 3, d: 4, dec: '0.75', fakes: ['0.34', '0.25', '0.5'] },
      { n: 1, d: 10, dec: '0.1', fakes: ['0.01', '1.0', '0.5'] },
      { n: 3, d: 10, dec: '0.3', fakes: ['0.03', '3.0', '0.13'] },
      { n: 1, d: 5, dec: '0.2', fakes: ['0.5', '0.15', '0.25'] }
    ];

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      const mode = lvl === 0 ? 'div'
        : lvl === 1 ? 'rem'
        : lvl === 2 ? 'dec'
        : lvl === 3 ? 'dec_add'
        : U.pick(['div', 'rem', 'dec', 'dec_add']);

      if (mode === 'div') {
        const friends = U.rand(3, 8);
        const each = U.rand(3, 9);
        const total = friends * each;
        api.hint(I18N.lang === 'he'
          ? `שאל את עצמך: ${friends} כפול כמה נותן ${total}?`
          : `Ask yourself: ${friends} times what equals ${total}?`);

        const opts = new Set([each]);
        while (opts.size < 4) {
          const f = each + U.pick([-3, -2, -1, 1, 2, 3]);
          if (f > 0) opts.add(f);
        }

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `מחלקים <b>${total} מדבקות</b> שווה בשווה בין <b>${friends} חברים</b>. כמה מקבל כל אחד?`
              : `Share <b>${total} stickers</b> equally among <b>${friends} friends</b>. How many does each get?`}
          </div>
          <div class="choices">
            ${U.shuffle([...opts]).map((v) =>
              `<button class="choice-btn" data-ok="${v === each ? 1 : 0}">${v}</button>`
            ).join('')}
          </div>`;
      } else if (mode === 'rem') {
        const kids = U.rand(3, 6);
        const each = U.rand(2, 6);
        const rem = U.rand(1, kids - 1);
        const total = kids * each + rem;

        api.hint(I18N.lang === 'he'
          ? `כל ילד מקבל ${each} (${kids} × ${each} = ${kids * each}). כמה נשאר עד ${total}?`
          : `Each kid gets ${each} (${kids} × ${each} = ${kids * each}). How many are left up to ${total}?`);

        const ansStr = I18N.lang === 'he' ? `${each} (שארית ${rem})` : `${each} (rem ${rem})`;
        const fakes = [
          I18N.lang === 'he' ? `${each} (שארית ${rem + 1})` : `${each} (rem ${rem + 1})`,
          I18N.lang === 'he' ? `${each + 1} (שארית ${rem})` : `${each + 1} (rem ${rem})`,
          I18N.lang === 'he' ? `${each} (ללא שארית)` : `${each} (no rem)`
        ];

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `מחלקים <b>${total} סוכריות</b> בין <b>${kids} ילדים</b>. כמה מקבל כל אחד וכמה נשאר?`
              : `Divide <b>${total} candies</b> among <b>${kids} kids</b>. How many each and what is left?`}
          </div>
          <div class="choices">
            ${U.shuffle([ansStr, ...fakes]).map((txt) =>
              `<button class="choice-btn" data-ok="${txt === ansStr ? 1 : 0}">${txt}</button>`
            ).join('')}
          </div>`;
      } else if (mode === 'dec') {
        const q = decBank[(round + lvl) % decBank.length];
        api.hint(I18N.lang === 'he'
          ? 'חשוב על כסף: חצי שקל הוא 0.50, ורבע שקל הוא 0.25! 💰'
          : 'Think of money: half a dollar is 0.50, and a quarter is 0.25! 💰');

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `איך כותבים ${U.fracHtml(q.n, q.d)} כשבר עשרוני?`
              : `How do you write ${U.fracHtml(q.n, q.d)} as a decimal?`}
          </div>
          <div class="choices" dir="ltr">
            ${U.shuffle([q.dec, ...q.fakes]).map((val) =>
              `<button class="choice-btn" data-ok="${val === q.dec ? 1 : 0}">${val}</button>`
            ).join('')}
          </div>`;
      } else {
        const pairs = [
          { a: '0.5', b: '0.5', ans: '1', fakes: ['0.10', '0.55', '1.5'] },
          { a: '1.5', b: '2.5', ans: '4', fakes: ['3.5', '3.10', '4.5'] },
          { a: '0.25', b: '0.75', ans: '1', fakes: ['0.100', '0.90', '1.25'] },
          { a: '2.5', b: '0.5', ans: '3', fakes: ['2.10', '2.55', '3.5'] },
          { a: '1.2', b: '0.8', ans: '2', fakes: ['1.10', '1.82', '2.2'] }
        ];
        const q = pairs[round % pairs.length];
        api.hint(I18N.lang === 'he'
          ? 'חבר קודם את השלמים ואז את החצאים/רבעים (למשל 0.5 + 0.5 = 1 שלם!)'
          : 'Add the wholes first, then the halves/quarters (e.g., 0.5 + 0.5 = 1 whole!)');

        stage.innerHTML = `
          <div class="q-prompt" dir="ltr" style="font-size:1.7rem">${q.a} + ${q.b} = ?</div>
          <div class="choices" dir="ltr">
            ${U.shuffle([q.ans, ...q.fakes]).map((val) =>
              `<button class="choice-btn" data-ok="${val === q.ans ? 1 : 0}">${val}</button>`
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
