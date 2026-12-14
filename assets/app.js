/* ATour's — прототип ИИ-помощника. Сценарий заранее прописан, реального поиска нет. */
(function () {
  const IMG = 'img/'; // url() в --img считается от assets/styles.css

  const STEPS = [
    {
      key: 'type',
      text: 'Здравствуйте! Я ИИ-помощник ATour’s 👋\nПомогу подобрать тур за минуту. Какой отдых вам хочется?',
      chips: ['🏖 Пляж и море', '🌴 Экзотика', '🏙 Город и шопинг', '💍 Особый случай', '🤷 Не знаю — удивите']
    },
    {
      key: 'when',
      text: 'Отлично! Когда планируете поездку?',
      chips: ['В январе', 'В феврале', 'На майские', 'Летом', 'Даты гибкие']
    },
    {
      key: 'who',
      text: 'Кто едет?',
      chips: ['Вдвоём', 'С ребёнком', 'С двумя детьми', 'Компания друзей', 'Один / одна']
    },
    {
      key: 'budget',
      text: 'И последнее — какой бюджет на всю поездку?',
      chips: ['До 150 000 ₽', '150–250 000 ₽', '250–400 000 ₽', 'Без ограничений']
    }
  ];

  const OFFERS = {
    beach: [
      { img: 'turkey.jpg', title: 'Турция, Белек', meta: 'Отель 5★ · ультра всё включено · 7 ночей · вылет из Москвы', price: '186 400 ₽', match: 97, why: 'собственный песчаный пляж, аквапарк и тёплые бассейны — комфортно даже вне сезона' },
      { img: 'egypt.jpg', title: 'Египет, Шарм-эль-Шейх', meta: 'Отель 5★ · всё включено · 8 ночей', price: '148 900 ₽', match: 93, why: 'море +22 °C зимой, коралловый риф у отеля и короткий перелёт' },
      { img: 'uae.jpg', title: 'ОАЭ, Рас-эль-Хайма', meta: 'Отель 4★ · полупансион · 7 ночей', price: '171 300 ₽', match: 88, why: 'спокойный пляж и час до Дубая — можно совместить отдых и шопинг' }
    ],
    exotic: [
      { img: 'thailand.jpg', title: 'Таиланд, Пхукет', meta: 'Отель 4★ · завтраки · 10 ночей', price: '214 700 ₽', match: 96, why: 'сухой сезон, лучшие пляжи Андаманского моря и экскурсии на острова' },
      { img: 'vietnam.jpg', title: 'Вьетнам, Фукуок', meta: 'Отель 5★ · завтраки · 10 ночей', price: '189 500 ₽', match: 92, why: 'дешевле Таиланда при том же уровне, малолюдные пляжи' },
      { img: 'srilanka.jpg', title: 'Шри-Ланка, Бентота', meta: 'Отель 4★ · полупансион · 11 ночей', price: '198 200 ₽', match: 87, why: 'океан, аюрведа и экскурсии к чайным плантациям в одной поездке' }
    ],
    city: [
      { img: 'uae.jpg', title: 'ОАЭ, Дубай', meta: 'Отель 4★ у метро · завтраки · 6 ночей', price: '154 800 ₽', match: 95, why: 'большие торговые центры, Бурдж-Халифа и пляж в 15 минутах' },
      { img: 'turkey.jpg', title: 'Турция, Стамбул', meta: 'Отель 4★ в Султанахмете · завтраки · 5 ночей', price: '96 300 ₽', match: 91, why: 'история, гастрономия и базары — всё в пешей доступности' },
      { img: 'sochi.jpg', title: 'Россия, Сочи и Красная Поляна', meta: 'Отель 4★ · завтраки · 6 ночей', price: '82 600 ₽', match: 84, why: 'без загранпаспорта: море, горы и городская набережная' }
    ],
    special: [
      { img: 'maldives.jpg', title: 'Мальдивы, атолл Ари', meta: 'Вилла над водой · полупансион · 7 ночей', price: '389 000 ₽', match: 98, why: 'вилла над лагуной, ужин на пляже и снорклинг с мантами' },
      { img: 'philippines.jpg', title: 'Филиппины: три острова', meta: 'Авторский тур · 11 дней · перелёты включены', price: '230 000 ₽', match: 93, why: 'лагуны Палавана и закаты Боракая — путешествие, которое запомнится' },
      { img: 'thailand.jpg', title: 'Таиланд, Краби', meta: 'Отель 5★ с бассейном на вилле · 9 ночей', price: '276 400 ₽', match: 89, why: 'романтичные скалы Рейли и приватный бассейн' }
    ]
  };
  const TYPE_MAP = { 0: 'beach', 1: 'exotic', 2: 'city', 3: 'special', 4: 'beach' };

  const SCAN = [
    'Ищу у 30+ туроператоров',
    'Сравниваю 4 812 предложений',
    'Проверяю отзывы об отелях',
    'Учитываю погоду и перелёты'
  ];

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function Chat(root) {
    const body = root.querySelector('[data-body]');
    const chipsEl = root.querySelector('[data-chips]');
    const form = root.querySelector('[data-form]');
    const input = root.querySelector('[data-input]');
    let step = 0, answers = {}, typeIdx = 0, phase = 'quiz', started = false, busy = false, token = 0;

    const scroll = () => { body.scrollTop = body.scrollHeight; };
    function add(html, cls) {
      const el = document.createElement('div');
      el.className = cls;
      el.innerHTML = html;
      body.appendChild(el);
      scroll();
      return el;
    }
    const user = (t) => add(esc(t), 'msg msg--user');
    async function bot(t, delay = 700) {
      const my = token;
      const typing = add('<i></i><i></i><i></i>', 'msg msg--bot typing');
      await wait(delay);
      typing.remove();
      if (my !== token) return false;
      add(esc(t).replace(/\n/g, '<br>'), 'msg msg--bot');
      return true;
    }
    function chips(list) {
      chipsEl.innerHTML = '';
      list.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = c;
        b.onclick = () => answer(c, i);
        chipsEl.appendChild(b);
      });
      if (!body.lastElementChild?.classList.contains("offers")) scroll();
    }

    async function ask() {
      const s = STEPS[step];
      if (await bot(s.text)) chips(s.chips);
    }

    async function answer(text, idx) {
      if (busy || !text.trim()) return;
      busy = true;
      chipsEl.innerHTML = '';
      user(text);
      try {
        if (phase === 'quiz') {
          answers[STEPS[step].key] = text;
          if (step === 0) typeIdx = idx ?? guessType(text);
          step++;
          if (step < STEPS.length) await ask();
          else await results();
        } else if (phase === 'phone') {
          await bot('Спасибо! Менеджер свяжется с вами в течение 15 минут и пришлёт подборку в мессенджер.\n\n(Это демо — в рабочей версии заявка уйдёт в CRM.)');
          phase = 'done';
          chips(['Подобрать ещё тур']);
        } else {
          await followUp(text);
        }
      } finally { busy = false; }
    }

    function guessType(t) {
      t = t.toLowerCase();
      if (/мальдив|свадьб|медов|годовщин|особ/.test(t)) return 3;
      if (/таил|вьетн|бали|ланк|экзот|филип/.test(t)) return 1;
      if (/город|шопинг|дубай|стамбул|экскурс/.test(t)) return 2;
      return 0;
    }

    async function results() {
      const my = token;
      await bot('Понял вас! Подбираю варианты…', 500);
      const scan = add(SCAN.map((s) => `<div class="scan__row">${s}</div>`).join(''), 'scan');
      const rows = scan.querySelectorAll('.scan__row');
      for (const r of rows) { await wait(650); if (my !== token) return; r.classList.add('is-done'); }
      await wait(300);
      const kids = /реб|дет/i.test(answers.who || '');
      const intro = `Готово! Вот 3 лучших варианта: ${answers.when ? answers.when.toLowerCase() : ''}, ${answers.who ? answers.who.toLowerCase() : ''}, бюджет ${answers.budget ? answers.budget.toLowerCase() : 'любой'}.` + (kids ? '\nВсе отели с детским клубом и детским меню.' : '');
      if (!(await bot(intro, 600))) return;
      renderOffers(OFFERS[TYPE_MAP[typeIdx]] || OFFERS.beach);
      phase = 'results';
      chips(['💸 Есть дешевле?', '🔄 Другие направления', '📞 Забронировать с менеджером']);
    }

    function renderOffers(list) {
      const html = list.map((o, i) => `
        <div class="offer ${i === 0 ? 'offer--best' : ''}">
          <div class="offer__img" style="--img:url(${IMG}${o.img})"><span class="offer__match">${o.match}%</span></div>
          <div class="offer__body">
            ${i === 0 ? '<span class="offer__label">Лучшее совпадение</span>' : ''}
            <div class="offer__top"><h4>${o.title}</h4><span class="offer__price">${o.price}</span></div>
            <div class="offer__meta">${o.meta}</div>
            <div class="offer__why"><b>Почему подходит:</b> ${o.why}</div>
            <div class="offer__actions"><button class="is-main" data-book>Забронировать</button><button data-more>Подробнее</button></div>
          </div>
        </div>`).join('');
      const box = add(html, 'offers');
      body.scrollTop = box.offsetTop - 12;
      box.querySelectorAll('[data-book]').forEach((b, i) => b.onclick = () => answer(`Хочу забронировать: ${list[i].title}`));
      box.querySelectorAll('[data-more]').forEach((b, i) => b.onclick = () => answer(`Расскажи подробнее про ${list[i].title}`));
    }

    async function followUp(text) {
      const t = text.toLowerCase();
      if (/подобрать ещё/.test(t)) return restart();
      if (/дешевле/.test(t)) {
        await bot('Нашёл вариант дешевле на 18%: вылет на 2 дня позже и отель 4★ с тем же пляжем. Включить его в подборку?');
        return chips(['Да, покажи', '📞 Забронировать с менеджером']);
      }
      if (/покажи/.test(t)) {
        renderOffers([{ img: 'egypt.jpg', title: 'Египет, Хургада', meta: 'Отель 4★ · всё включено · 7 ночей', price: '118 600 ₽', match: 90, why: 'тот же уровень сервиса, первая линия и вылет на 2 дня позже' }]);
        return chips(['📞 Забронировать с менеджером', '🔄 Другие направления']);
      }
      if (/друг/.test(t)) {
        typeIdx = (typeIdx + 1) % 4;
        await bot('Посмотрим другие направления по вашим параметрам:');
        renderOffers(OFFERS[TYPE_MAP[typeIdx]]);
        return chips(['💸 Есть дешевле?', '🔄 Другие направления', '📞 Забронировать с менеджером']);
      }
      if (/подробнее/.test(t)) {
        await bot('В туре: перелёт Москва — туда и обратно, трансфер, проживание, питание и медицинская страховка. Отель на первой линии, рейтинг 4,8 по отзывам туристов. Могу забронировать или показать похожие отели.');
        return chips(['📞 Забронировать с менеджером', '💸 Есть дешевле?']);
      }
      if (/заброн|менеджер/.test(t)) {
        await bot('Отлично! Менеджер проверит наличие мест у туроператора и зафиксирует цену. Оставьте, пожалуйста, номер телефона:');
        phase = 'phone';
        input.placeholder = '+7 (___) ___-__-__';
        input.focus({ preventScroll: true });
        return;
      }
      await bot('Учту это! В рабочей версии я пересчитаю подборку с учётом вашего уточнения. Что сделаем дальше?');
      chips(['💸 Есть дешевле?', '🔄 Другие направления', '📞 Забронировать с менеджером']);
    }

    function restart() {
      token++;
      busy = false;
      body.innerHTML = '';
      chipsEl.innerHTML = '';
      step = 0; answers = {}; typeIdx = 0; phase = 'quiz';
      input.placeholder = root.id === 'chat-inline' ? 'Например: море в январе, двое, до 200 тыс.' : 'Напишите пожелания…';
      return ask();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value;
      input.value = '';
      if (phase === 'done') return restart();
      answer(v);
    });
    root.querySelector('[data-reset]').onclick = restart;

    return { start() { if (!started) { started = true; ask(); } } };
  }

  // inline chat starts when visible
  const inline = Chat(document.getElementById('chat-inline'));
  new IntersectionObserver((es, ob) => {
    if (es[0].isIntersecting) { inline.start(); ob.disconnect(); }
  }, { threshold: 0.3 }).observe(document.getElementById('chat-inline'));

  // drawer chat
  const drawer = document.getElementById('drawer');
  const drawerChat = Chat(document.getElementById('chat-drawer'));
  const open = () => { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll'); drawerChat.start(); };
  const close = () => { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll'); };
  document.querySelectorAll('[data-open-ai]').forEach((b) => b.addEventListener('click', open));
  document.querySelectorAll('[data-close-ai]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // burger
  const nav = document.getElementById('nav');
  document.getElementById('burger').onclick = () => nav.classList.toggle('is-open');
  nav.querySelectorAll('a').forEach((a) => a.onclick = () => nav.classList.remove('is-open'));

  // search tabs
  document.querySelectorAll('.search__tabs button').forEach((b, _, all) => b.onclick = () => {
    all.forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
  });

  // lead form
  document.getElementById('lead').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.querySelector('.lead__ok').hidden = false;
    e.target.reset();
  });
})();
