'use strict';

/* ---------- Game 3: Multiplication, Area & Perimeter ---------- */
Games.register({
  id: 'mult_area',
  cat: 'visual',
  icon: '🧱',
  title: { he: 'אדריכל המלבנים והכפל', en: 'Area & Multiply Builder' },
  desc: {
    he: 'מרצפים מלבנים מאריחים, לומדים לוח הכפל דרך שטח ומחשבים היקף!',
    en: 'Tile rectangles with blocks, master multiplication via area, and find perimeters!'
  },
  long: {
    he: 'שיטת Wax-On: כשמרצפים רצפה של 3 שורות ו-4 טורים, רואים מיד שיש 12 אריחים! כך שטח ולוח הכפל הופכים לדבר אחד ברור.',
    en: 'Wax-On method: tiling a 3 by 4 floor shows 12 tiles immediately! Area and multiplication become one clear picture.'
  },
  levels: 5,
  levelNames: [
    { he: 'ריצוף מלבנים (בנייה)', en: 'Tile Builder' },
    { he: 'שטח מלבן וריבוע', en: 'Rectangle & Square Area' },
    { he: 'היקף מסביב למגרש', en: 'Perimeter Walk' },
    { he: 'לוח הכפל המהיר', en: 'Quick Times Table' },
    { he: 'אתגר האדריכל', en: 'Architect Challenge' }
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

      const mode = lvl === 0 ? 'build'
        : lvl === 1 ? 'area'
        : lvl === 2 ? 'perim'
        : lvl === 3 ? 'mult'
        : U.pick(['area', 'perim', 'mult']);

      if (mode === 'build') {
        const rows = U.rand(2, 5);
        const cols = U.rand(2, 6);
        const target = rows * cols;
        const active = new Set();

        api.hint(I18N.lang === 'he'
          ? `לחץ על אריחים כדי למלא מלבן של <b>${rows}</b> שורות על <b>${cols}</b> טורים (${rows} × ${cols})`
          : `Tap tiles to fill a <b>${rows}</b> by <b>${cols}</b> rectangle (${rows} × ${cols})`);

        const draw = () => {
          stage.innerHTML = `
            <div class="q-prompt">
              ${I18N.lang === 'he'
                ? `רצף שטח של ${rows} × ${cols} אריחים`
                : `Tile an area of ${rows} × ${cols} blocks`}
            </div>
            <div class="visual-box">
              <div class="grid-board" style="grid-template-columns: repeat(${cols}, 36px);">
                ${Array.from({ length: rows * cols }, (_, idx) =>
                  `<div class="grid-cell ${active.has(idx) ? 'active' : ''}" data-c="${idx}"></div>`
                ).join('')}
              </div>
              <div class="chip">${active.size} / ${target}</div>
              <div style="display:flex;gap:10px">
                <button class="btn" id="checkBtn">${I18N.t('check')}</button>
                <button class="btn secondary" id="fillRowBtn">${I18N.lang === 'he' ? 'מלא שורה ⚡' : 'Fill Row ⚡'}</button>
              </div>
            </div>`;

          stage.querySelectorAll('[data-c]').forEach((el) => {
            el.onclick = () => {
              const id = +el.dataset.c;
              if (active.has(id)) active.delete(id);
              else active.add(id);
              Sound.pop();
              draw();
            };
          });

          stage.querySelector('#fillRowBtn').onclick = () => {
            for (let r = 0; r < rows; r++) {
              let rowFull = true;
              for (let c = 0; c < cols; c++) {
                if (!active.has(r * cols + c)) rowFull = false;
              }
              if (!rowFull) {
                for (let c = 0; c < cols; c++) active.add(r * cols + c);
                Sound.slice();
                draw();
                return;
              }
            }
          };

          stage.querySelector('#checkBtn').onclick = () => {
            if (active.size === target) {
              api.good(`${rows} × ${cols} = ${target}!`, stage.querySelector('.grid-board'));
              round++;
              setTimeout(nextRound, 650);
            } else {
              mistakes++;
              api.bad(null, stage.querySelector('.grid-board'));
            }
          };
        };
        draw();
        return;
      }

      const w = U.rand(3, 9);
      const h = U.rand(2, 8);
      let prompt = '';
      let ans = 0;
      let unit = '';

      if (mode === 'area') {
        ans = w * h;
        unit = I18N.lang === 'he' ? 'סמ״ר' : 'sq cm';
        api.hint(I18N.lang === 'he'
          ? 'שטח מלבן = אורך × רוחב (פשוט כופלים את שתי הצלעות)'
          : 'Rectangle Area = Length × Width (just multiply the two sides)');
        prompt = I18N.lang === 'he'
          ? `מה השטח של מלבן שאורכו <b>${w} ס״מ</b> ורוחבו <b>${h} ס״מ</b>?`
          : `What is the area of a <b>${w} cm</b> by <b>${h} cm</b> rectangle?`;
      } else if (mode === 'perim') {
        ans = 2 * (w + h);
        unit = I18N.lang === 'he' ? 'ס״מ' : 'cm';
        api.hint(I18N.lang === 'he'
          ? `היקף זה ללכת מסביב לגדר: ${w} + ${h} + ${w} + ${h}`
          : `Perimeter is walking all the way around: ${w} + ${h} + ${w} + ${h}`);
        prompt = I18N.lang === 'he'
          ? `מה ההיקף של מלבן עם צלעות <b>${w} ס״מ</b> ו-<b>${h} ס״מ</b>?`
          : `What is the perimeter of a rectangle with sides <b>${w} cm</b> and <b>${h} cm</b>?`;
      } else {
        ans = w * h;
        api.hint(I18N.lang === 'he'
          ? `חשוב על ${w} קבוצות שבכל אחת יש ${h} פריטים`
          : `Think of ${w} groups with ${h} items in each`);
        prompt = `<span dir="ltr" style="font-size:1.8rem">${w} × ${h} = ?</span>`;
      }

      const opts = new Set([ans]);
      while (opts.size < 4) {
        const fake = ans + U.pick([-6, -4, -2, -1, 1, 2, 4, 6, w, h]);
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

