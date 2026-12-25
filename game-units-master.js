'use strict';

/* ---------- Game 5: Lengths, Time, Average & Ratio (Up to Grade 8) ---------- */
Games.register({
  id: 'units_master',
  cat: 'master',
  icon: '📏',
  badge: { he: 'עד כיתה ח׳', en: 'Up to Gr. 8' },
  title: { he: 'מאסטר המידות והחיים', en: 'Life Math Master' },
  desc: {
    he: 'אורכים (ס״מ/מטר/ק״מ), שעות ודקות, ממוצע ציונים ויחסים מהחיים!',
    en: 'Lengths (cm/m/km), hours & minutes, grade averages, and everyday ratios!'
  },
  long: {
    he: 'כל מה שצריך בחיים האמיתיים ובחטיבה: להמיר מידות בלי להתבלבל, לחשב זמנים, למצוא ממוצע ולחלק ביחס הוגן.',
    en: 'Real-life essentials up to middle school: convert units smoothly, calculate time, find averages, and split ratios.'
  },
  levels: 5,
  levelNames: [
    { he: 'אורכים: ס״מ, מטר וק״מ', en: 'Lengths: cm, m, km' },
    { he: 'שעון, שעות ודקות', en: 'Clock, Hours & Minutes' },
    { he: 'ממוצע ציונים', en: 'Grade Averages' },
    { he: 'יחס וחלוקה (רמת ז׳-ח׳)', en: 'Ratios (Grade 7-8)' },
    { he: 'מבחן המאסטר המשולב', en: 'Mixed Master Exam' }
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

      const mode = lvl === 0 ? 'len'
        : lvl === 1 ? 'time'
        : lvl === 2 ? 'avg'
        : lvl === 3 ? 'ratio'
        : U.pick(['len', 'time', 'avg', 'ratio']);

      let prompt = '';
      let ans = 0;
      let unit = '';

      if (mode === 'len') {
        const type = U.rand(0, 2);
        if (type === 0) {
          const m = U.rand(2, 9);
          ans = m * 100;
          unit = I18N.lang === 'he' ? 'ס״מ' : 'cm';
          api.hint(I18N.lang === 'he' ? 'בכל 1 מטר יש 100 ס״מ' : 'Every 1 meter has 100 cm');
          prompt = I18N.lang === 'he'
            ? `כמה ס״מ יש ב-<b>${m} מטרים</b>?`
            : `How many cm are in <b>${m} meters</b>?`;
        } else if (type === 1) {
          const km = U.rand(2, 8);
          ans = km * 1000;
          unit = I18N.lang === 'he' ? 'מטר' : 'm';
          api.hint(I18N.lang === 'he' ? 'קילו = 1,000! בכל 1 ק״מ יש 1,000 מטר' : 'Kilo = 1,000! Every 1 km is 1,000 meters');
          prompt = I18N.lang === 'he'
            ? `כמה מטרים יש ב-<b>${km} ק״מ</b>?`
            : `How many meters are in <b>${km} km</b>?`;
        } else {
          const cm = U.pick([150, 250, 350, 400, 500]);
          ans = cm / 100;
          unit = I18N.lang === 'he' ? 'מטר' : 'm';
          api.hint(I18N.lang === 'he' ? 'מחלקים ב-100 (זזים שתי ספרות שמאלה)' : 'Divide by 100');
          prompt = I18N.lang === 'he'
            ? `חבל באורך <b>${cm} ס״מ</b> – כמה מטרים זה?`
            : `A rope is <b>${cm} cm</b> long – how many meters is that?`;
        }
      } else if (mode === 'time') {
        const hrs = U.pick([1.5, 2, 2.5, 3]);
        ans = hrs * 60;
        unit = I18N.lang === 'he' ? 'דקות' : 'min';
        api.hint(I18N.lang === 'he' ? 'שעה אחת = 60 דקות, וחצי שעה = 30 דקות' : '1 hour = 60 minutes, half hour = 30 minutes');
        prompt = I18N.lang === 'he'
          ? `סרט נמשך <b>${hrs} שעות</b>. כמה דקות זה בסך הכול?`
          : `A movie lasts <b>${hrs} hours</b>. How many minutes is that?`;
      } else if (mode === 'avg') {
        const base = U.rand(75, 92);
        const diff = U.rand(3, 8);
        const a = base - diff;
        const b = base;
        const c = base + diff;
        ans = base;
        api.hint(I18N.lang === 'he'
          ? 'ממוצע = מחברים את כל הציונים ומחלקים במספר המבחנים (3)'
          : 'Average = add all scores together and divide by the number of tests (3)');
        prompt = I18N.lang === 'he'
          ? `קיבלת במבחנים: <b>${a}, ${b}, ${c}</b>. מה הממוצע שלך?`
          : `Your test scores are: <b>${a}, ${b}, ${c}</b>. What is your average?`;
      } else {
        const r1 = U.rand(1, 3);
        const r2 = U.rand(2, 4);
        const mult = U.rand(3, 6);
        const total = (r1 + r2) * mult;
        ans = r1 * mult;
        unit = I18N.lang === 'he' ? 'גולות' : 'marbles';
        api.hint(I18N.lang === 'he'
          ? `יחס ${r1}:${r2} אומר שיש יחד ${r1 + r2} מנות שוות. חלק ${total} ב-${r1 + r2} כדי למצוא מנה אחת!`
          : `Ratio ${r1}:${r2} means ${r1 + r2} equal shares total. Divide ${total} by ${r1 + r2} for 1 share!`);
        prompt = I18N.lang === 'he'
          ? `מחלקים <b>${total} גולות</b> בין שני חברים ביחס <b>${r1}:${r2}</b>. כמה יקבל הראשון?`
          : `Split <b>${total} marbles</b> between two friends in a <b>${r1}:${r2}</b> ratio. How many does the first get?`;
      }

      const opts = new Set([ans]);
      while (opts.size < 4) {
        const step = ans >= 100 ? U.pick([-100, -50, 50, 100, 200]) : U.pick([-15, -10, -5, -2, 2, 5, 10, 15]);
        const fake = ans + step;
        if (fake > 0) opts.add(fake);
      }

      stage.innerHTML = `
        <div class="q-prompt">${prompt}</div>
        <div class="choices">
          ${U.shuffle([...opts]).map((v) =>
            `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v} ${unit}</button>`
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

