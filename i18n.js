'use strict';

const I18N = {
  lang: localStorage.getItem('mathu_lang') || 'he',

  dict: {
    he: {
      appName: 'MathU',
      home: 'ראשי',
      prev: 'Prev',
      next: 'Next',
      shareFriend: 'שלח לחבר',
      shareText: 'בואו לתרגל חשבון, שברים ואחוזים בכיף עם MathU! 🦊⭐',
      copied: 'הקישור הועתק! אפשר להדביק ולשלוח לחבר 📲',
      allGames: 'לכל האימונים',
      menu: 'לתפריט',
      levels: 'שלבים',
      levelOf: 'שלב {a} מתוך {b}',
      nextLevel: 'לשלב הבא ◀',
      moreGames: 'לעוד אימונים 🎮',
      again: 'שוב 🔁',
      tryAgain: 'נסו שוב 🔁',
      finishedAll: '🎓 אלוף! סיימת את כל השלבים באימון הזה!',
      trophiesTitle: '🏆 חדר הגביעים של MathU',
      trophiesSub: 'המשך לשחק ולצבור כוכבים כדי לפתוח את כל הגביעים!',
      close: 'סגור',
      check: 'בדיקה ✔',
      clear: 'נקה',
      readQuestion: 'הקרא שאלה',
      catVisual: 'Wax-On: רואים ומבינים',
      catPractice: 'Wax-Off: מתאמנים בכיף',
      catMaster: 'אתגרי מאסטר (עד ח׳)',
      winTitles: ['', 'עברת את השלב!', 'אימון מעולה!', 'מושלם! 3 כוכבים!'],
      failTitle: 'לא נורא!',
      failDefault: 'כמעט הצלחת! עוד ניסיון קטן ואתה שם 💪',
      praise: [
        'אלוף עולם! 🌟',
        'איזה ראש חד! 🔥',
        'בינגו! בול במטרה 🎯',
        'ככה בונים ביטחון! 💪',
        'וואו, איזו קליטה! 🚀',
        'סנסיי גאה בך! 🦊',
        'פשוט מעולה! ⭐'
      ],
      oops: [
        'כמעט! נסה שוב 🦊',
        'לא נורא, ככה לומדים! 💡',
        'קרוב מאוד! בדוק שוב 👀',
        'השריר מתחזק – נסה שוב! 💪'
      ],
      mascotLines: [
        'היי! אני סנסיי פוקס 🦊 ברוך הבא ל-MathU. כאן לומדים דרך הידיים והעיניים, בלי לחץ!',
        'זוכר את שיטת Wax-On, Wax-Off? אתה חותך פיצה ובונה רצפות – ופתאום שולט בשברים ובכפל!',
        'טעית? מעולה! זה אומר שהמוח בדיוק בונה חיבור חדש. נסה שוב ותראה.',
        'כל שלב נותן עד 3 כוכבים ⭐ ופותח גביעים חדשים בחדר הגביעים 🏆',
        'שברים זה פשוט חלקים שווים של שלם – כמו לחלק פיצה עם חברים 🍕',
        'לחץ עליי בכל רגע לטיפ חדש לחיים ולחשבון!'
      ],
      trophies: [
        { id: 'first_star', icon: '🌟', name: 'צעד ראשון בדוג׳ו', desc: 'השגת את הכוכב הראשון שלך!' },
        { id: 'frac_starter', icon: '🍕', name: 'שף השברים', desc: 'צברת 6 כוכבים באימוני שברים' },
        { id: 'frac_master', icon: '👑', name: 'מאסטר השברים', desc: 'צברת 15 כוכבים בשברים!' },
        { id: 'area_builder', icon: '🧱', name: 'אדריכל המלבנים', desc: 'צברת 6 כוכבים בכפל ושטחים' },
        { id: 'shop_pro', icon: '🛍️', name: 'מומחה ההנחות', desc: 'צברת 6 כוכבים באחוזים וקניות' },
        { id: 'streak_5', icon: '🔥', name: 'רצף של אש', desc: 'ענית 5 תשובות נכונות ברצף!' },
        { id: 'stars_20', icon: '🏅', name: 'אספן כוכבים', desc: 'צברת 20 כוכבים בסך הכול' },
        { id: 'stars_45', icon: '🏆', name: 'אגדת MathU', desc: 'צברת 45 כוכבים בכל הנושאים!' }
      ]
    },
    en: {
      appName: 'MathU',
      home: 'Home',
      prev: 'Prev',
      next: 'Next',
      shareFriend: 'Share with a Friend',
      shareText: 'Practice fractions, percentages, and everyday math the fun way with MathU! 🦊⭐',
      copied: 'Link copied! Ready to paste and send to a friend 📲',
      allGames: 'All Workouts',
      menu: 'Menu',
      levels: 'Levels',
      levelOf: 'Level {a} of {b}',
      nextLevel: 'Next Level ▶',
      moreGames: 'More Workouts 🎮',
      again: 'Again 🔁',
      tryAgain: 'Try Again 🔁',
      finishedAll: '🎓 Champion! You completed every level here!',
      trophiesTitle: '🏆 MathU Trophy Room',
      trophiesSub: 'Keep playing and earning stars to unlock every trophy!',
      close: 'Close',
      check: 'Check ✔',
      clear: 'Clear',
      readQuestion: 'Read Question',
      catVisual: 'Wax-On: See & Feel It',
      catPractice: 'Wax-Off: Fun Training',
      catMaster: 'Master Challenges (up to Grade 8)',
      winTitles: ['', 'Level Cleared!', 'Great Workout!', 'Flawless! 3 Stars!'],
      failTitle: 'No Worries!',
      failDefault: 'So close! One more try and you got this 💪',
      praise: [
        'World Champion! 🌟',
        'Sharp mind! 🔥',
        'Bullseye! 🎯',
        'Confidence unlocked! 💪',
        'Awesome catch! 🚀',
        'Sensei is proud! 🦊',
        'Simply brilliant! ⭐'
      ],
      oops: [
        'Almost! Try again 🦊',
        'No worries, that is how we learn! 💡',
        'Super close! Look again 👀',
        'Brain muscle growing – try once more! 💪'
      ],
      mascotLines: [
        'Hey! I am Sensei Fox 🦊 Welcome to MathU. Here we learn by seeing and doing – zero stress!',
        'Remember Wax-On, Wax-Off? Slice pizzas and tile floors – and suddenly you master fractions!',
        'Made a mistake? Great! Your brain just built a new connection. Try again!',
        'Every level awards up to 3 stars ⭐ and unlocks shiny trophies 🏆',
        'Fractions are just equal slices of a whole – like sharing a pizza with friends 🍕',
        'Tap me anytime for a fresh math tip!'
      ],
      trophies: [
        { id: 'first_star', icon: '🌟', name: 'First Dojo Step', desc: 'Earned your very first star!' },
        { id: 'frac_starter', icon: '🍕', name: 'Fraction Chef', desc: 'Earned 6 stars in Fractions' },
        { id: 'frac_master', icon: '👑', name: 'Fraction Master', desc: 'Earned 15 stars in Fractions!' },
        { id: 'area_builder', icon: '🧱', name: 'Area Architect', desc: 'Earned 6 stars in Multiplication & Area' },
        { id: 'shop_pro', icon: '🛍️', name: 'Discount Pro', desc: 'Earned 6 stars in Percentages & Shop' },
        { id: 'streak_5', icon: '🔥', name: 'On Fire Streak', desc: 'Got 5 right answers in a row!' },
        { id: 'stars_20', icon: '🏅', name: 'Star Collector', desc: 'Collected 20 total stars' },
        { id: 'stars_45', icon: '🏆', name: 'MathU Legend', desc: 'Collected 45 total stars!' }
      ]
    }
  },

  t(key, vars = {}) {
    let val = (this.dict[this.lang] && this.dict[this.lang][key]) ?? this.dict.he[key] ?? key;
    if (typeof val === 'string') {
      Object.keys(vars).forEach((k) => {
        val = val.replace(`{${k}}`, vars[k]);
      });
    }
    return val;
  },

  pick(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[this.lang] || obj.he || '';
  },

  applyDom() {
    const isHe = this.lang === 'he';
    document.documentElement.lang = this.lang;
    document.documentElement.dir = isHe ? 'rtl' : 'ltr';
    document.title = `${this.t('appName')} | TgSofts`;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = this.t(el.dataset.i18n);
    });
    const langBtn = document.getElementById('langBtn');
    if (langBtn) langBtn.textContent = isHe ? 'EN' : 'עב';
    const prevArrow = document.querySelector('#prevLink');
    const nextArrow = document.querySelector('#nextLink');
    if (prevArrow) prevArrow.innerHTML = `◀ <span>${this.t('prev')}</span>`;
    if (nextArrow) nextArrow.innerHTML = `<span>${this.t('next')}</span> ▶`;
  },

  toggle() {
    this.lang = this.lang === 'he' ? 'en' : 'he';
    localStorage.setItem('mathu_lang', this.lang);
    this.applyDom();
    if (window.App) App.refresh();
  }
};
