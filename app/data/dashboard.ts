export type Metric = {
  label: string;
  value: string;
  delta: string;
  hint: string;
  /** 12-point weekly trend behind the headline number. */
  spark: readonly number[];
};

export type ContentItem = {
  title: string;
  source: string;
  views: string;
  reactions: string;
  link: string;
};

/** Week starts across the reporting window, used as the x-axis and in tooltips. */
export const weekLabels = [
  "1 июн",
  "8 июн",
  "15 июн",
  "22 июн",
  "29 июн",
  "6 июл",
  "13 июл",
  "20 июл",
  "27 июл",
  "3 авг",
  "10 авг",
  "17 авг",
] as const;

export const appConfig = {
  updatedAt: "17 августа 2026 · 09:42",
  totalReach: "31,2 млн",
  totalDelta: "+27,6% за период",
};

export const specialData = {
  title: "Спецпроекты",
  eyebrow: "Отчёт агентства · июнь — август 2026",
  headline: {
    value: "18,4 млн",
    unit: "просмотров",
    note: "Выше плана на 24%",
  },
  plan: { done: 124, label: "План по просмотрам" },
  sentiment: { value: 74, note: "+8 п.п. к прошлому периоду" },
  metrics: [
    {
      label: "Просмотры",
      value: "18,4 млн",
      delta: "+24,8%",
      hint: "К прошлому периоду",
      spark: [2.1, 2.7, 2.55, 3.4, 3.25, 4.15, 4.7, 4.45, 5.55, 6.2, 6.85, 7.6],
    },
    {
      label: "Реакции",
      value: "642 тыс.",
      delta: "+18,3%",
      hint: "Лайки, репосты, комментарии",
      spark: [74, 88, 82, 101, 96, 118, 127, 121, 142, 151, 163, 178],
    },
    {
      label: "Публикации",
      value: "1 284",
      delta: "+96",
      hint: "Материалов за весь период",
      spark: [82, 94, 89, 103, 98, 112, 118, 109, 124, 131, 127, 140],
    },
    {
      label: "Средний ER",
      value: "5,7%",
      delta: "+1,2 п.п.",
      hint: "Вовлечённость по постам",
      spark: [4.6, 4.8, 4.7, 5.0, 4.9, 5.2, 5.4, 5.3, 5.6, 5.8, 6.0, 6.2],
    },
  ] satisfies Metric[],
  chart: {
    value: "+24,8%",
    caption: "к началу периода",
    unit: "млн",
    labels: weekLabels,
    series: [2.1, 2.7, 2.55, 3.4, 3.25, 4.15, 4.7, 4.45, 5.55, 6.2, 6.85, 7.6],
    comparison: [1.8, 2.05, 2.25, 2.5, 2.8, 3.05, 3.35, 3.65, 4.0, 4.2, 4.45, 4.7],
  },
  periods: [
    {
      id: "01-14-jun",
      label: "1–14 июня",
      short: "01—14.06",
      publications: "186",
      views: "2,4 млн",
      reactions: "84,6 тыс.",
      er: "5,1%",
      trends: [
        "Рост интереса к городским событиям",
        "Позитивная реакция на героев спецпроектов",
        "Запрос на большее количество видеоматериалов",
      ],
      content: [
        { title: "Город, который говорит", source: "Калуга 24", views: "486 тыс.", reactions: "18,4 тыс.", link: "https://example.com/post/1" },
        { title: "Люди дела: новый выпуск", source: "Ника ТВ", views: "312 тыс.", reactions: "12,1 тыс.", link: "https://example.com/post/2" },
        { title: "Выходные в области", source: "Калуга Сегодня", views: "274 тыс.", reactions: "9,8 тыс.", link: "https://example.com/post/3" },
      ] satisfies ContentItem[],
    },
    {
      id: "15-28-jun",
      label: "15–28 июня",
      short: "15—28.06",
      publications: "214",
      views: "3,1 млн",
      reactions: "106 тыс.",
      er: "5,5%",
      trends: [
        "Обсуждают заметный рост качества контента",
        "Высокая доля сохранений у полезных карточек",
        "Аудитория активнее делится локальными историями",
      ],
      content: [
        { title: "Маршрут построен", source: "Типичная Калуга", views: "522 тыс.", reactions: "21,3 тыс.", link: "https://example.com/post/4" },
        { title: "Точки притяжения", source: "Калужские новости", views: "408 тыс.", reactions: "16,8 тыс.", link: "https://example.com/post/5" },
        { title: "Сделано рядом", source: "Ника ТВ", views: "351 тыс.", reactions: "13,4 тыс.", link: "https://example.com/post/6" },
      ] satisfies ContentItem[],
    },
    {
      id: "01-14-jul",
      label: "1–14 июля",
      short: "01—14.07",
      publications: "232",
      views: "3,8 млн",
      reactions: "132 тыс.",
      er: "5,9%",
      trends: [
        "Видео с героями получают больше развёрнутых ответов",
        "Городская повестка воспринимается конструктивно",
        "Чаще отмечают практическую пользу публикаций",
      ],
      content: [
        { title: "Смена крупным планом", source: "Калуга 24", views: "638 тыс.", reactions: "24,7 тыс.", link: "https://example.com/post/7" },
        { title: "Профессии будущего", source: "Ника ТВ", views: "445 тыс.", reactions: "17,9 тыс.", link: "https://example.com/post/8" },
        { title: "Наше лето", source: "Типичная Калуга", views: "392 тыс.", reactions: "15,1 тыс.", link: "https://example.com/post/9" },
      ] satisfies ContentItem[],
    },
    {
      id: "15-28-jul",
      label: "15–28 июля",
      short: "15—28.07",
      publications: "247",
      views: "4,2 млн",
      reactions: "148 тыс.",
      er: "6,2%",
      trends: [
        "Лучше всего работают истории от первого лица",
        "Сохраняется позитивная тональность обсуждений",
        "Растёт интерес к закулисью производства",
      ],
      content: [
        { title: "За кадром большого дела", source: "Калужские новости", views: "706 тыс.", reactions: "28,6 тыс.", link: "https://example.com/post/10" },
        { title: "Время создавать", source: "Калуга Сегодня", views: "493 тыс.", reactions: "18,2 тыс.", link: "https://example.com/post/11" },
        { title: "Место силы", source: "Ника ТВ", views: "416 тыс.", reactions: "16,4 тыс.", link: "https://example.com/post/12" },
      ] satisfies ContentItem[],
    },
    {
      id: "29-jul-11-aug",
      label: "29 июля – 11 августа",
      short: "29.07—11.08",
      publications: "265",
      views: "4,9 млн",
      reactions: "171 тыс.",
      er: "6,5%",
      trends: [
        "Рекордная вовлечённость у коротких вертикальных видео",
        "Аудитория активно отмечает знакомых в комментариях",
        "Высокий интерес к продолжению серийных форматов",
      ],
      content: [
        { title: "Один день из жизни", source: "Калуга 24", views: "812 тыс.", reactions: "32,9 тыс.", link: "https://example.com/post/13" },
        { title: "Проверено на себе", source: "Типичная Калуга", views: "568 тыс.", reactions: "22,6 тыс.", link: "https://example.com/post/14" },
        { title: "Лица региона", source: "Ника ТВ", views: "474 тыс.", reactions: "19,2 тыс.", link: "https://example.com/post/15" },
      ] satisfies ContentItem[],
    },
  ],
};

export const electionsData = {
  title: "Выборы в Госдуму",
  eyebrow: "Мониторинг медиаполя · с июня 2026",
  headline: {
    value: "12,8 млн",
    unit: "просмотров",
    note: "Выше плана на 31%",
  },
  status:
    "Калужская область с июня входит в ТОП-зону рейтинга регионов по освещению деятельности ВПП «Единая Россия»",
  metrics: [
    {
      label: "Просмотры",
      value: "12,8 млн",
      delta: "+31,4%",
      hint: "Совокупный охват материалов",
      spark: [1.2, 1.48, 1.42, 1.95, 2.28, 2.16, 2.74, 3.12, 3.46, 3.31, 4.05, 4.62],
    },
    {
      label: "Реакции",
      value: "384 тыс.",
      delta: "+22,1%",
      hint: "Активность аудитории",
      spark: [22, 27, 25, 31, 35, 33, 41, 46, 50, 48, 57, 64],
    },
    {
      label: "Публикации",
      value: "856",
      delta: "+74",
      hint: "Во всех пабликах",
      spark: [48, 55, 52, 61, 58, 67, 71, 66, 78, 83, 80, 89],
    },
  ] satisfies Metric[],
  chart: {
    value: "+31,4%",
    caption: "рост просмотров",
    unit: "млн",
    labels: weekLabels,
    series: [1.2, 1.48, 1.42, 1.95, 2.28, 2.16, 2.74, 3.12, 3.46, 3.31, 4.05, 4.62],
    comparison: [0.95, 1.08, 1.21, 1.38, 1.56, 1.72, 1.9, 2.05, 2.22, 2.38, 2.52, 2.68],
  },
  sources: {
    total: "12,8",
    totalUnit: "млн просмотров",
    slices: [
      { label: "Органика", value: 58 },
      { label: "Репосты", value: 27 },
      { label: "Партнёры", value: 15 },
    ],
  },
  publics: [
    { name: "Калуга 24", handle: "@kaluga24tv", views: "3,42 млн", posts: 186, share: 92 },
    { name: "Ника ТВ", handle: "@nikatv", views: "2,87 млн", posts: 164, share: 78 },
    { name: "Типичная Калуга", handle: "@kaluga_tip", views: "2,14 млн", posts: 121, share: 64 },
    { name: "Калужские новости", handle: "@kaluganews", views: "1,76 млн", posts: 108, share: 51 },
    { name: "Калуга Сегодня", handle: "@kaluga_today", views: "1,23 млн", posts: 94, share: 39 },
  ],
  content: [
    { title: "Региональная повестка: главное", source: "Калуга 24", views: "684 тыс.", reactions: "22,4 тыс.", link: "https://example.com/elections/1" },
    { title: "Прямой разговор", source: "Ника ТВ", views: "516 тыс.", reactions: "18,7 тыс.", link: "https://example.com/elections/2" },
    { title: "Развитие территорий", source: "Калужские новости", views: "438 тыс.", reactions: "14,9 тыс.", link: "https://example.com/elections/3" },
  ] satisfies ContentItem[],
  trends: [
    { title: "Экономика региона", tone: "Позитивная", value: 78, text: "Обсуждают новые рабочие места и поддержку производств." },
    { title: "Городская среда", tone: "Нейтральная", value: 62, text: "Запрашивают конкретные сроки и адреса будущих изменений." },
    { title: "Социальные инициативы", tone: "Позитивная", value: 71, text: "Высоко оценивают адресные программы и живые истории." },
  ],
  subprojects: [
    {
      id: "sklyar",
      title: "Скляр",
      kicker: "Отдельный медиаконтур",
      metrics: [
        {
          label: "Просмотры",
          value: "4,7 млн",
          delta: "+28,2%",
          hint: "За весь период",
          spark: [0.18, 0.22, 0.21, 0.27, 0.31, 0.29, 0.36, 0.4, 0.44, 0.42, 0.5, 0.56],
        },
        {
          label: "Реакции",
          value: "146 тыс.",
          delta: "+19,6%",
          hint: "Суммарно",
          spark: [7, 9, 8, 11, 12, 11, 14, 16, 17, 16, 19, 21],
        },
        {
          label: "Публикации",
          value: "312",
          delta: "+41",
          hint: "Материалов",
          spark: [16, 19, 18, 22, 21, 25, 27, 25, 29, 31, 30, 34],
        },
      ] satisfies Metric[],
      content: [
        { title: "Открытый диалог", source: "Калуга 24", views: "396 тыс.", reactions: "13,8 тыс.", link: "https://example.com/sklyar/1" },
        { title: "Рабочая встреча", source: "Ника ТВ", views: "318 тыс.", reactions: "10,4 тыс.", link: "https://example.com/sklyar/2" },
      ] satisfies ContentItem[],
    },
    {
      id: "deg",
      title: "ДЭГ",
      kicker: "Дистанционное электронное голосование",
      metrics: [
        {
          label: "Просмотры",
          value: "2,9 млн",
          delta: "+36,7%",
          hint: "За весь период",
          spark: [0.09, 0.12, 0.11, 0.15, 0.18, 0.17, 0.21, 0.24, 0.27, 0.26, 0.31, 0.35],
        },
        {
          label: "Реакции",
          value: "92 тыс.",
          delta: "+24,1%",
          hint: "Суммарно",
          spark: [4, 5, 5, 7, 8, 7, 9, 10, 11, 11, 13, 15],
        },
        {
          label: "Публикации",
          value: "208",
          delta: "+53",
          hint: "Материалов",
          spark: [9, 11, 10, 13, 12, 15, 16, 15, 18, 19, 18, 21],
        },
      ] satisfies Metric[],
      content: [
        { title: "Как проголосовать онлайн", source: "Калуга Сегодня", views: "284 тыс.", reactions: "11,2 тыс.", link: "https://example.com/deg/1" },
        { title: "ДЭГ: пять простых шагов", source: "Типичная Калуга", views: "246 тыс.", reactions: "9,7 тыс.", link: "https://example.com/deg/2" },
      ] satisfies ContentItem[],
    },
  ],
};
