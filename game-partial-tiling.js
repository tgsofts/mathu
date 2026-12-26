'use strict';

/* ---------- Game 7: Partial Tiling & L-Shapes (Wax-On / Wax-Off) ---------- */
Games.register({
  id: 'partial_tiling',
  cat: 'visual',
  icon: '🧩',
  title: { he: 'רצף הצורות והחסרים', en: 'Partial Tiling & Shapes' },
  desc: {
    he: 'מרצפים חלקים מהלוח (חצי, רבע, שליש), בונים מדרגות וצורות ר׳ – ומגלים כמה אריחים חסרים!',
    en: 'Tile fractions of a board (half, quarter, third), build stairs & L-shapes, and spot missing tiles!'
  },
  long: {
    he: 'שיטת Wax-On: כשמרצפים חצי או רבע מתוך לוח אריחים, רואים בעיניים איך שברים ושטח מתחברים יחד!',
    en: 'Wax-On method: tiling a half or quarter of a grid connects fractions and area right before your eyes!'
  },
  levels: 5,
  levelNames: [
    { he: 'ריצוף חלק מהלוח (חצי, רבע, שליש)', en: 'Tile a Fraction of the Board' },
    { he: 'בניית מדרגות 🪜', en: 'Staircase Builder 🪜' },
    { he: 'בניית צורת ר׳ (L-Shape)', en: 'L-Shape Builder' },
    { he: 'כמה אריחים חסרים?', en: 'How Many Missing?' },
    { he: 'שטח צורות מורכבות (ו׳-ז׳)', en: 'Compound Shapes (Gr. 6-7)' }
  ],

  play(stage, lvl, api) {
    const ROUNDS = 5;
    let round = 0;
    let mistakes = 0;

    const bindInteractiveBoard = (onCheck) => {
      stage.querySelectorAll('[data-c]').forEach((el) => {
        el.onclick = () => {
          el.classList.toggle('active');
          Sound.pop();
          const count = stage.querySelectorAll('.grid-cell.active').length;
          const chip = stage.querySelector('#tileChip');
          if (chip) chip.textContent = `${count} / ${chip.dataset.total}`;
        };
      });
      stage.querySelector('#checkBtn').onclick = () => {
        const picked = new Set(
          [...stage.querySelectorAll('.grid-cell.active')].map((el) => +el.dataset.c)
        );
        onCheck(picked);
      };
    };

    const fractionTasks = [
      { rows: 2, cols: 4, n: 1, d: 2, he: 'חצי', en: 'half' },
      { rows: 3, cols: 4, n: 1, d: 4, he: 'רבע', en: 'a quarter' },
      { rows: 3, cols: 4, n: 3, d: 4, he: 'שלושת-רבעי', en: 'three-quarters' },
      { rows: 3, cols: 3, n: 1, d: 3, he: 'שליש', en: 'a third' },
      { rows: 3, cols: 4, n: 2, d: 3, he: 'שני-שלישים', en: 'two-thirds' },
      { rows: 2, cols: 5, n: 1, d: 5, he: 'חמישית', en: 'a fifth' },
      { rows: 4, cols: 4, n: 1, d: 2, he: 'חצי', en: 'half' }
    ];

    const nextRound = () => {
      if (!api.alive()) return;
      if (round >= ROUNDS) {
        api.win(U.starsByMistakes(mistakes));
        return;
      }
      api.rounds(round, ROUNDS);

      if (lvl === 0) {
        const task = fractionTasks[(round + U.rand(0, 2)) % fractionTasks.length];
        const total = task.rows * task.cols;
        const target = (total * task.n) / task.d;

        api.hint(I18N.lang === 'he'
          ? `בלוח יש ${total} אריחים בסך הכול. חלק ${total} ב-${task.d} (מכנה)${task.n > 1 ? ` וכפול ב-${task.n}` : ''} כדי לדעת כמה לרצף!`
          : `There are ${total} tiles total. Divide ${total} by ${task.d}${task.n > 1 ? ` and multiply by ${task.n}` : ''}!`);

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `רצף <b>${task.he}</b> (${U.fracHtml(task.n, task.d)}) מהלוח`
              : `Tile <b>${task.en}</b> (${U.fracHtml(task.n, task.d)}) of the board`}
          </div>
          <div class="visual-box">
            <div class="grid-board" style="grid-template-columns: repeat(${task.cols}, 38px);">
              ${Array.from({ length: total }, (_, idx) =>
                `<div class="grid-cell" data-c="${idx}"></div>`
              ).join('')}
            </div>
            <div class="chip" id="tileChip" data-total="${total}">0 / ${total}</div>
            <button class="btn" id="checkBtn">${I18N.t('check')}</button>
          </div>`;

        bindInteractiveBoard((picked) => {
          if (picked.size === target) {
            api.good(`${target} / ${total} = ${task.n}/${task.d}!`, stage.querySelector('.grid-board'));
            round++;
            setTimeout(nextRound, 650);
          } else {
            mistakes++;
            api.bad(
              I18N.lang === 'he'
                ? `ריצפת ${picked.size} מתוך ${total} אריחים, נסה שוב!`
                : `You tiled ${picked.size} out of ${total} tiles, try again!`,
              stage.querySelector('.grid-board')
            );
          }
        });
        return;
      }

      if (lvl === 1 || lvl === 2) {
        const isStairs = lvl === 1;
        const size = isStairs ? U.rand(3, 5) : 4;
        const guide = new Set();

        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (isStairs ? c <= r : (c < 2 || r >= 2)) {
              guide.add(r * size + c);
            }
          }
        }

        api.hint(I18N.lang === 'he'
          ? `מלא את כל המשבצות המסומנות בקו מקווקו (${guide.size} אריחים)`
          : `Fill all the dashed outline slots (${guide.size} tiles total)`);

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? (isStairs ? `בנה גרם מדרגות של <b>${size} קומות</b>` : 'רצף את צורת ה-ר׳ המסומנת')
              : (isStairs ? `Build a staircase of <b>${size} steps</b>` : 'Tile the outlined L-shape')}
          </div>
          <div class="visual-box">
            <div class="grid-board" style="grid-template-columns: repeat(${size}, 36px);">
              ${Array.from({ length: size * size }, (_, idx) => {
                const dashed = guide.has(idx) ? 'style="border:2px dashed #ffb703;"' : '';
                return `<div class="grid-cell" data-c="${idx}" ${dashed}></div>`;
              }).join('')}
            </div>
            <div class="chip" id="tileChip" data-total="${guide.size}">0 / ${guide.size}</div>
            <button class="btn" id="checkBtn">${I18N.t('check')}</button>
          </div>`;

        bindInteractiveBoard((picked) => {
          const exact = picked.size === guide.size && [...guide].every((x) => picked.has(x));
          if (exact) {
            api.good(null, stage.querySelector('.grid-board'));
            round++;
            setTimeout(nextRound, 650);
          } else {
            mistakes++;
            api.bad(null, stage.querySelector('.grid-board'));
          }
        });
        return;
      }

      if (lvl === 3) {
        const rows = 4, cols = 5;
        const total = rows * cols;
        const missing = U.rand(3, 8);
        const emptySet = new Set(U.shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, missing));

        api.hint(I18N.lang === 'he'
          ? `בלוח שלם יש ${rows} × ${cols} = ${total} אריחים. ספור כמה משבצות נשארו כהות!`
          : `A full board has ${rows} × ${cols} = ${total} tiles. Count the dark empty slots!`);

        const opts = new Set([missing]);
        while (opts.size < 4) {
          const f = missing + U.pick([-2, -1, 1, 2, 3]);
          if (f > 0 && f < total) opts.add(f);
        }

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? 'כמה אריחים חסרים כדי להשלים למלבן מלא?'
              : 'How many tiles are missing to complete the rectangle?'}
          </div>
          <div class="visual-box">
            <div class="grid-board" style="grid-template-columns: repeat(${cols}, 32px);">
              ${Array.from({ length: total }, (_, idx) =>
                `<div class="grid-cell ${emptySet.has(idx) ? '' : 'active'}" style="width:32px;height:32px;cursor:default;"></div>`
              ).join('')}
            </div>
          </div>
          <div class="choices">
            ${U.shuffle([...opts]).map((v) =>
              `<button class="choice-btn" data-ok="${v === missing ? 1 : 0}">${v}</button>`
            ).join('')}
          </div>`;
      } else {
        const w1 = U.rand(3, 5), h1 = U.rand(4, 6);
        const w2 = U.rand(3, 5), h2 = U.rand(2, 3);
        const ans = w1 * h1 + w2 * h2;
        const unit = I18N.lang === 'he' ? 'מ״ר' : 'sq m';

        api.hint(I18N.lang === 'he'
          ? `פרק לשני מלבנים: (${w1} × ${h1} = ${w1 * h1}) + (${w2} × ${h2} = ${w2 * h2})`
          : `Split into two rectangles: (${w1} × ${h1} = ${w1 * h1}) + (${w2} × ${h2} = ${w2 * h2})`);

        const opts = new Set([ans]);
        while (opts.size < 4) {
          const f = ans + U.pick([-6, -4, -2, 2, 4, 6]);
          if (f > 0) opts.add(f);
        }

        stage.innerHTML = `
          <div class="q-prompt">
            ${I18N.lang === 'he'
              ? `חדר בצורת ר׳ מורכב ממלבן <b>${w1}×${h1} מ׳</b> ומלבן <b>${w2}×${h2} מ׳</b>. מה השטח הכולל?`
              : `An L-shaped room combines a <b>${w1}×${h1} m</b> and a <b>${w2}×${h2} m</b> rectangle. Total area?`}
          </div>
          <div class="choices">
            ${U.shuffle([...opts]).map((v) =>
              `<button class="choice-btn" data-ok="${v === ans ? 1 : 0}">${v} ${unit}</button>`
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
