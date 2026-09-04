export type Phase = "before" | "arrival" | "residence" | "life";

export type Source = {
  label: string;
  url: string;
  date: string;
};

export type Block =
  | { type: "p"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "bullets"; items: string[] };

export type Article = {
  id: string;
  title: string;
  teaser: string;
  phase: Phase;
  kicker?: string;
  updated: string;
  sources: Source[];
  official?: Source[];
  status: "guide-only" | "check";
  warning?: string;
  fresh?: boolean;
  blocks: Block[];
};

export const PHASES: { id: Phase; label: string; hint: string }[] = [
  { id: "before", label: "До вылета", hint: "Документы и багаж" },
  { id: "arrival", label: "Прилёт", hint: "Первые сутки" },
  { id: "residence", label: "ВНЖ", hint: "Боравак" },
  { id: "life", label: "Жизнь", hint: "Быт и сервисы" },
];

export const ARTICLES: Article[] = [
  {
    id: "pack",
    title: "Что взять с собой",
    teaser: "Минимум вещей. Переводы и апостиль для Сербии — на месте.",
    phase: "before",
    updated: "2026-08-26",
    status: "guide-only",
    sources: [
      {
        label: "srb.guide — Что брать с собой",
        url: "https://www.srb.guide/guides/prologue/prepare/",
        date: "2026-08-26",
      },
    ],
    official: [
      {
        label: "Таможня RS — наличные и пассажиры",
        url: "https://www.carina.rs/putnici/prijava-prenosa-sredstava-preko-granice/prijava_prenosa_strani_drzavljani.html",
        date: "сверить при выезде",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "В Сербии почти всё есть. Тяжёлую технику в коробках и машину на российских номерах лучше не везти.",
      },
      {
        type: "bullets",
        items: [
          "Апостиль на российские, украинские и белорусские документы для Сербии не нужен.",
          "Справка о несудимости из другой страны для ВНЖ не нужна.",
          "Переводы на сербский делаются только у судебного переводчика в Сербии.",
          "Оригиналы: диплом, свидетельства о рождении и браке.",
          "Евро наличными. Свыше 10 000 € — декларация (смотри таможню).",
          "Лекарства: до 15 дней обычной терапии свободно; больше — разрешение.",
          "Доверенности в РФ: банк, симка, воинский учёт, суд, ЗАГС.",
          "Если ребёнок едет без одного родителя — доверенность и согласие на ВНЖ делать до вылета, в Сербии это уже не оформить.",
        ],
      },
    ],
  },
  {
    id: "first-days",
    title: "Первые сутки и 30 дней",
    teaser: "Жильё → бели картон → связь и банк → основание для ВНЖ.",
    phase: "arrival",
    updated: "2026-08-31",
    status: "guide-only",
    warning:
      "Без ВНЖ регистрация (бели картон) нужна, если остаётесь больше 24 часов. Штраф на границе бывает серьёзный.",
    sources: [
      {
        label: "srb.guide — Бели картон",
        url: "https://www.srb.guide/guides/personal/beli-karton/",
        date: "2026-08-31",
      },
    ],
    official: [
      {
        label: "MUP — Prijava boravišta stranca",
        url: "http://www.mup.gov.rs/wps/portal/sr/gradjani/Informacije%20za%20strance/Prijava%20boravista%20stranca",
        date: "сверить",
      },
    ],
    blocks: [
      {
        type: "steps",
        items: [
          "Заселиться (отель сделает онлайн-картон сам; квартира — с хозяином в МУП или изъява).",
          "Сделать бели картон в течение 24 часов, если нет ВНЖ/ПМЖ.",
          "Купить местную SIM.",
          "Открыть счёт в банке, который берёт иностранцев без ВНЖ.",
          "Выбрать основание ВНЖ (часто ИП или воссоединение семьи) и собрать пакет.",
          "Пока нет подачи на ВНЖ — следить за 30 днями безвиза (для паспорта РФ) и визараном.",
        ],
      },
    ],
  },
  {
    id: "beli-karton",
    title: "Бели картон",
    teaser: "Регистрация иностранца. Без ВНЖ — после каждого въезда.",
    phase: "arrival",
    updated: "2026-08-31",
    status: "guide-only",
    warning:
      "Картон не по адресу проживания ломает подачу на ВНЖ: последний картон должен быть на тот же адрес.",
    sources: [
      {
        label: "srb.guide — Белый картон",
        url: "https://www.srb.guide/guides/personal/beli-karton/",
        date: "2026-08-31",
      },
      {
        label: "srb.guide — Изъява",
        url: "https://www.srb.guide/guides/personal/izjava/",
        date: "см. гайд",
      },
    ],
    official: [
      {
        label: "eUprava — Prijava boravišta stranca",
        url: "https://euprava.gov.rs/usluge/00008?isNew=True",
        date: "сверить",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Два вида: с мокрой печатью полиции (его любят банки) и онлайн (делает хозяин с сербским паспортом или отель). Онлайн в банке могут не принять.",
      },
      {
        type: "steps",
        items: [
          "Без ВНЖ: новый картон после каждого въезда, даже на пару дней (если больше 24 ч).",
          "Смена квартиры — новый картон. Поездка в другой город на <15 дней без переезда — обычно нет.",
          "Самому в МУП: 2 заполненные формы, загран, изъява хозяина, копия его личной карты, документ на квартиру.",
          "После одобренного ВНЖ картон при въездах не нужен.",
          "Новорождённому в Сербии картон тоже нужен (до 3 месяцев).",
        ],
      },
    ],
  },
  {
    id: "rent",
    title: "Аренда квартиры",
    teaser: "Первый месяц часто 250% аренды. Сразу проси документы для картона.",
    phase: "arrival",
    updated: "2026-08-19",
    status: "guide-only",
    sources: [
      {
        label: "srb.guide — Аренда",
        url: "https://www.srb.guide/guides/personal/rent/",
        date: "2026-08-19",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "В Белграде большинство квартир через агентства, цена в евро. Комиссия агентства обычно 50%, депозит 100% — в первый месяц выходит ~250%.",
      },
      {
        type: "bullets",
        items: [
          "До депозита спросить: сделает ли хозяин бели картон / изъяву.",
          "Врачар: местный МУП может не ставить печать на картон — это мешает банку.",
          "CityExpert — без комиссии агентства с арендатора. Halo Oglasi, 4zida, nekretnine.rs — объявления.",
          "Писать агенту в WhatsApp: «Is it available?» — объявления часто уже сданы.",
          "Stan = квартира, namešten = с мебелью, CG = центральное отопление (дорого круглый год).",
        ],
      },
    ],
  },
  {
    id: "banks",
    title: "Банк иностранцу",
    teaser: "Не все банки открывают без ВНЖ. Бери картон с печатью.",
    phase: "arrival",
    updated: "2026-08-31",
    status: "check",
    warning: "Списки банков меняются. Перед походом открой актуальную статью гайда.",
    sources: [
      {
        label: "srb.guide — Кто открывает счета",
        url: "https://www.srb.guide/guides/banks/who-opens/",
        date: "2026-08-31",
      },
    ],
    official: [
      {
        label: "Нацбанк Сербии",
        url: "https://www.nbs.rs/",
        date: "сверить",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "На август 2026 в гайде: проще всего личный счёт в API банке (без ВНЖ, высокий шанс). OTP и Yettel часто хотят ВНЖ. Поштанска с августа 2026 просит российский ИНН.",
      },
      {
        type: "steps",
        items: [
          "Сначала картон с печатью полиции — онлайн-картон банки любят меньше.",
          "Сверить свежий список на srb.guide/guides/banks/who-opens/ в день похода.",
          "После ВНЖ 12+ месяцев можно сменить статус нерезидента на резидента (нужно уверење о боравку).",
        ],
      },
    ],
  },
  {
    id: "vnzh",
    title: "ВНЖ: как подавать",
    teaser: "Онлайн через eUprava / Welcome to Serbia. Не юрист — сверяй пошлины.",
    phase: "residence",
    updated: "2026-08-31",
    status: "check",
    warning:
      "Пошлины и формы плавают. Перед оплатой смотри welcometoserbia.gov.rs и статью гайда.",
    sources: [
      {
        label: "srb.guide — Онлайн-подача",
        url: "https://www.srb.guide/guides/temporary-residence/online/",
        date: "2026-08-31",
      },
    ],
    official: [
      {
        label: "Welcome to Serbia",
        url: "https://welcometoserbia.gov.rs/",
        date: "сверить в день подачи",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "На 3 года дают не всем: в гайде — недвижимость, бессрочный трудовой договор и ИП. Срок не длиннее паспорта минус 3 месяца.",
      },
      {
        type: "steps",
        items: [
          "Собрать пакет под основание (ИП, семья, работа, талант…).",
          "Фото 3,5×4,5, белый фон. Последний бели картон на тот же адрес (первая подача из Сербии).",
          "Страховка сербская или выписка со счёта (~700 € с полисом / ~1700 € без, на человека; сумма из гайда, инспектор может иначе).",
          "Выписка с личного счёта, не с бизнес. Срок ~30 дней.",
          "Оплата на сайте дина-картой.",
          "После Confirmation of request receipt / Request submitted визаран обычно не нужен.",
          "Продление: не раньше чем за 3 месяца и не позже конца срока.",
        ],
      },
    ],
  },
  {
    id: "vnzh-ip",
    title: "ВНЖ по ИП",
    teaser: "Самый частый путь. Только онлайн. ИП не замораживать на подаче.",
    phase: "residence",
    updated: "2026-09-01",
    status: "check",
    sources: [
      {
        label: "srb.guide — ВНЖ по ИП",
        url: "https://www.srb.guide/guides/temporary-residence/ip/",
        date: "2026-09-01",
      },
      {
        label: "srb.guide — Открытие ИП",
        url: "https://www.srb.guide/guides/business/open/",
        date: "см. гайд",
      },
    ],
    official: [
      {
        label: "APR",
        url: "https://www.apr.gov.rs/",
        date: "сверить",
      },
    ],
    blocks: [
      {
        type: "bullets",
        items: [
          "Срок до 3 лет. Подача только онлайн.",
          "ИП должно работать (не заморожено) в момент подачи и рассмотрения.",
          "Оборот для первой подачи не нужен; для продления гайд советует оборот за 6 месяцев до продления.",
          "Право на работу идёт с ВНЖ, но устроиться в найм «в обход» найма иностранца нельзя.",
          "Пошлины в гайде на 2026-09-01: карточка ~3 978 RSD, одобрение ~23 880 RSD + комиссия. На каждого члена семьи отдельно. Сверить при оплате.",
          "Апостиль и справка о несудимости для этого ВНЖ не нужны (РФ/УК/BY).",
        ],
      },
    ],
  },
  {
    id: "family",
    title: "Семья и воссоединение",
    teaser: "Дети и супруг — отдельное основание. Документы на ребёнка готовить до вылета.",
    phase: "residence",
    updated: "2026-08-17",
    status: "guide-only",
    sources: [
      {
        label: "srb.guide — Воссоединение семьи",
        url: "https://www.srb.guide/guides/temporary-residence/spajanje-porodice/",
        date: "2026-08-17",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Если основной заявитель уже с основанием (ИП, работа…), семья подаётся на спајање породице. Основной статус должен быть одобрен.",
      },
      {
        type: "bullets",
        items: [
          "На каждого — своя пошлина, фото, страховка или выписка.",
          "Ребёнок без одного родителя: доверенность + согласие на ВНЖ делать до выезда.",
          "Пока ребёнок не подан — его всё ещё нужно визаранить.",
          "Школы и сады гайд почти не покрывает — смотри отдельно после ВНЖ.",
        ],
      },
    ],
  },
  {
    id: "insurance",
    title: "Страховка для ВНЖ",
    teaser: "Нужен сербский полис. Туристический «путно» в Сербии не работает.",
    phase: "residence",
    updated: "2026-08-26",
    status: "guide-only",
    sources: [
      {
        label: "srb.guide — ДМС",
        url: "https://www.srb.guide/guides/temporary-residence/insurance/",
        date: "2026-08-26",
      },
    ],
    blocks: [
      {
        type: "bullets",
        items: [
          "Полис не обязателен: можно заменить выпиской со счёта (суммы — в статье подачи).",
          "Если берёте полис — только сербский, на территорию Сербии. Putno zdravstveno osiguranje для ВНЖ не подходит.",
          "На каждого члена семьи, включая детей.",
          "На практике покупают на год, даже если просите трёхлетний ВНЖ.",
        ],
      },
    ],
  },
  {
    id: "visarun",
    title: "Визаран и 30 дней",
    teaser: "Пока нет принятой заявки на ВНЖ — считать дни.",
    phase: "before",
    updated: "2026-08-04",
    status: "check",
    sources: [
      {
        label: "srb.guide — Визаран",
        url: "https://www.srb.guide/guides/personal/visa-run/",
        date: "2026-08-04",
      },
      {
        label: "Калькулятор визаранов",
        url: "https://www.srb.guide/guides/personal/visa-calculator/",
        date: "2026-08-04",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Для паспорта РФ безвиз в Сербию — 30 дней. После подачи на ВНЖ (онлайн: Confirmation of request receipt / Request submitted) визаран обычно не нужен.",
      },
      {
        type: "bullets",
        items: [
          "Выехали и въехали снова — новый бели картон, если нет ВНЖ.",
          "Отказ по ВНЖ: выехать в срок, иначе оверстей.",
          "Считать дни удобно калькулятором гайда.",
        ],
      },
    ],
  },
  {
    id: "daily",
    title: "Связь и транспорт",
    teaser: "SIM на месте. В Белграде городской транспорт с 2025 бесплатный.",
    phase: "life",
    updated: "2026-08-10",
    status: "guide-only",
    sources: [
      {
        label: "srb.guide — Мобильный интернет",
        url: "https://www.srb.guide/guides/personal/mobile/",
        date: "2026-08-10",
      },
      {
        label: "srb.guide — Транспорт",
        url: "https://www.srb.guide/guides/personal/public-transport/",
        date: "2026-08-10",
      },
    ],
    blocks: [
      {
        type: "bullets",
        items: [
          "Операторы: Yettel, MTS, A1, Globaltel (сеть MTS). eSIM есть.",
          "Тарифы в гайде обновлялись 8 августа 2026 — сверяй на сайте оператора.",
          "С 1 января 2025 автобус/трамвай/троллейбус в Белграде бесплатные, кроме части экспрессов (E1, E2, E6, E9 и A1 — платные).",
          "Такси: Yandex Go работает, видна цена, можно наличными.",
        ],
      },
    ],
  },
];

export function articleById(id: string): Article | undefined {
  return ARTICLES.find((item) => item.id === id);
}

export function articlesByPhase(phase: Phase): Article[] {
  return ARTICLES.filter((item) => item.phase === phase);
}

export function searchArticles(query: string): Article[] {
  const q = query.trim().toLowerCase();
  if (!q) return ARTICLES;
  return ARTICLES.filter((item) => {
    const hay = `${item.title} ${item.teaser} ${item.blocks.map(blockText).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
}

function blockText(block: Block): string {
  if (block.type === "p") return block.text;
  return block.items.join(" ");
}
