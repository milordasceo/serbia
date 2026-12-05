import {
  COUNTRY_ID,
  PACK_ID,
  VIEWERS,
  type Household,
  type PersonRole,
  type StageId,
  type CityId,
  type ViewerId,
  type VnzhBasis,
  type VnzhStatus,
} from "./ids";
import type { Effort, OfficialLink, QuestAction } from "./how";
import { RAW_STEPS } from "./serbia-steps";

export type BossKind = "file" | "grant";
export type { Effort, OfficialLink, QuestAction };

export type Quest = {
  id: string;
  title: string;
  whyShort: string;
  why: string;
  whyLong: string;
  where?: string;
  detail?: string;
  phase: StageId;
  person: PersonRole;
  articleId?: string;
  dependsOn: string[];
  actions: QuestAction[];
  steps: string[];
  extraTips: string[];
  officialLinks: OfficialLink[];
  effort: Effort;
  costHint?: string;
  blocksVnzh?: boolean;
  milestoneId?: string;
  boss?: BossKind;
};

export const PACK = {
  countryId: COUNTRY_ID,
  packId: PACK_ID,
};

/** Guide articles → marathon phase. Country cards are not in this map. */
export const ARTICLE_PHASE: Record<string, StageId> = {
  pack: "before",
  visarun: "before",
  "first-days": "arrival",
  "beli-karton": "arrival",
  rent: "arrival",
  banks: "arrival",
  vnzh: "residence",
  "vnzh-ip": "residence",
  family: "residence",
  insurance: "residence",
  daily: "life",
  "school-life": "life",
  "shops-cash": "life",
};

/** Cannot file VNZh until photos, karton on the same address, and the packet are done. */
export const FILE_REQUIRED = [
  "photo-dad",
  "photo-ivan",
  "beli",
  "family-ivan",
  "insure",
  "statement",
  "basis",
  "ip-open",
  "euprava",
] as const;

export const HOUSEHOLD_CHOICES: { id: Household; label: string; hint: string }[] = [
  { id: "solo", label: "Один", hint: "Взрослый маршрут, без школы и детских бумаг" },
  { id: "couple", label: "Вдвоём", hint: "Два взрослых. Детские шаги скрыты" },
  { id: "child", label: "С ребёнком", hint: "Плюс свидетельство, фото, рюкзак и школа" },
];

export const HOUSEHOLD_LABEL: Record<Household, string> = {
  solo: "Едете один",
  couple: "Едете вдвоём",
  child: "Едете с ребёнком",
};

export const PERSON_LABEL: Record<PersonRole | "guest", string> = {
  you: "Вы",
  group: "Вместе",
  child: "Ребёнок",
  guest: "Гость",
};

export const STAGES: { id: StageId; label: string; hint: string }[] = [
  { id: "before", label: "Сборы", hint: "До вылета" },
  { id: "arrival", label: "Прилёт", hint: "Первые сутки" },
  { id: "residence", label: "ВНЖ", hint: "главный узел — ВНЖ" },
  { id: "life", label: "Основаться", hint: "Когда заявление приняли" },
];

/** What the home screen says before any task. A person should understand the stage without opening a step. */
export const STAGE_LEAD: Record<StageId, { title: string; body: string }> = {
  before: {
    title: "Вы ещё не уехали",
    body: "Сначала не разрешение жить и не школа. Сначала дата вылета, паспорта и деньги на первый месяц. Без визы в Сербии можно быть 30 дней со дня въезда, пока заявку на пребывание не примут. Если уехать в разные дни, у каждого свой отсчёт.",
  },
  arrival: {
    title: "Первые сутки на месте",
    body: "Нужен адрес, где вы спите, и белый картон: регистрация по этому адресу в первые сутки. Это ещё не разрешение жить. Без картона банк и пакет на пребывание не двигаются.",
  },
  residence: {
    title: "Разрешение остаться дольше 30 дней",
    body: "Собирается пакет: основание (работа на себя, семья или другое), фото, страховка, подача. Сумму пошлины приложение не пишет. Её смотрят на welcometoserbia.gov.rs в день оплаты.",
  },
  life: {
    title: "Когда заявку уже приняли",
    body: "Школа, транспорт и быт. До принятия заявления этот этап закрыт: без адреса и без подачи выбирать школу рано.",
  },
};

export const CITY_OPTIONS: { id: CityId; label: string }[] = [
  { id: "belgrade", label: "Белград" },
  { id: "novi-sad", label: "Нови-Сад" },
  { id: "other", label: "Другой" },
];

export const BASIS_OPTIONS: { id: VnzhBasis; label: string }[] = [
  { id: "ip", label: "ИП" },
  { id: "family", label: "Семья" },
  { id: "other", label: "Другое" },
];

export const VNZH_STATUSES: { id: VnzhStatus; label: string }[] = [
  { id: "collecting", label: "Собираем" },
  { id: "booked", label: "Записались" },
  { id: "submitted", label: "Подали" },
  { id: "waiting", label: "Ждём" },
  { id: "granted", label: "Одобрили" },
  { id: "card", label: "Карточка" },
];

export const QUESTS: Quest[] = RAW_STEPS.map((raw) => ({
  id: raw.id,
  title: raw.title,
  whyShort: raw.whyShort,
  why: raw.whyShort,
  whyLong: raw.whyLong,
  phase: raw.phase as StageId,
  person: raw.person as PersonRole,
  articleId: raw.articleId,
  dependsOn: [...raw.dependsOn],
  actions: raw.actions.map((item) => ({ ...item })),
  steps: raw.actions.map((item) => item.label),
  extraTips: [...raw.extraTips],
  officialLinks: [...(raw.officialLinks ?? [])],
  effort: raw.effort as Effort,
  costHint: raw.costHint,
  blocksVnzh: raw.blocksVnzh,
  milestoneId: raw.milestoneId,
  boss: raw.boss as BossKind | undefined,
}));

for (const quest of QUESTS) {
  Object.freeze(quest.dependsOn);
  Object.freeze(quest.steps);
  Object.freeze(quest.actions);
  Object.freeze(quest.extraTips);
  Object.freeze(quest.officialLinks);
  Object.freeze(quest);
}
Object.freeze(QUESTS);

export function questById(id: string): Quest | undefined {
  return QUESTS.find((item) => item.id === id);
}

export function personById(id: ViewerId) {
  return { id, label: id === "guest" ? "Гость" : "Вы", hint: "" };
}

export { VIEWERS };
