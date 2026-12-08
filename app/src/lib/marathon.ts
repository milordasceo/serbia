import {
  VIEWERS,
  VNZH_BASIS,
  VNZH_FLOW,
  CITIES,
  type CityId,
  type Household,
  type Place,
  type StageId,
  type ViewerId,
  type VnzhBasis,
  type VnzhStatus,
} from "../content/ids";
import { FILE_REQUIRED, PERSON_LABEL, QUESTS, STAGES, type Quest } from "../content/quest";

export type QuestStatus = "todo" | "doing" | "stuck" | "done" | "skipped";

export const QUEST_STATUSES: { id: QuestStatus; label: string }[] = [
  { id: "todo", label: "Надо" },
  { id: "doing", label: "Делаем" },
  { id: "stuck", label: "Застряли" },
  { id: "done", label: "Сделано" },
];

/** Runtime only. Device file, no account, no cloud. Never written into quest.ts. */
export type Progress = {
  profile: ViewerId;
  /** Signed-in viewer. Null = login screen. Locked for the session. */
  session: ViewerId | null;
  /** Who is moving. Child steps exist only for "child". */
  household: Household;
  /** Null until the opening questions are answered. */
  place: Place | null;
  vnzh: VnzhStatus;
  basis: VnzhBasis | null;
  city: CityId | null;
  quests: Record<string, QuestStatus>;
  notes: Record<string, string>;
  checks: Record<string, boolean[]>;
  familyOn: boolean;
  onboarded: boolean;
  /** Flight day, YYYY-MM-DD. The 30 visa-free days are counted from this. */
  departAt: string | null;
  /** Foreign-passport expiry, YYYY-MM-DD. Must cover the 30 days after arrival. */
  passportUntil: string | null;
  /** Model said this exact note is enough to close the step. */
  proofs: Record<string, Proof>;
  milestones: Record<string, string>;
  /** Bumped while the route is still in review. An older save starts again at step 1. */
  review: string;
};

export type Proof = { note: string; model: string; reason: string };

export const MIN_NOTE = 12;

export const APP_NAME = "Relocant";
export const ROUTE_LABEL = "Россия → Сербия";

export const DEMO_LOGINS: { username: string; password: string; viewer: ViewerId }[] = [];

export type Session = { viewer: ViewerId };

export type Achievement = {
  id: string;
  title: string;
  hint: string;
};

/** Pack milestones, not a badge per checkbox. */
export const PACK_ACHIEVEMENTS: Achievement[] = [
  { id: "packed", title: "Собраны", hint: "Папка документов" },
  { id: "cash", title: "Наличные", hint: "Наличные посчитаны" },
  { id: "landed", title: "На месте", hint: "До вылета закрыт" },
  { id: "roof", title: "Крыша", hint: "Жильё с картоном" },
  { id: "local-sim", title: "Связь", hint: "Местная SIM" },
  { id: "local-bank", title: "Счёт", hint: "Счёт в банке" },
  { id: "basis-set", title: "Основание", hint: "Выбрано основание" },
  { id: "filed", title: "Подали", hint: "Заявка ВНЖ ушла" },
  { id: "card-in-hand", title: "Карточка", hint: "ВНЖ на руках" },
  { id: "school-place", title: "Школа", hint: "Школа выбрана" },
  { id: "settled", title: "Жизнь", hint: "Этап жизни закреплён" },
];

export const LOCAL_STORE_FILE = "quest-status.json";
/** Until you say the app is ready, a save from another build opens on step 1. */
export const REVIEW = "1.1.11";

const VNZH: VnzhStatus[] = VNZH_FLOW;
const QUEST_STATUS_SET: QuestStatus[] = ["todo", "doing", "stuck", "done", "skipped"];
export const STAGE_ORDER: StageId[] = ["before", "arrival", "residence", "life"];

export function todayStamp(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function emptyProgress(): Progress {
  return {
    profile: "you",
    session: null,
    household: "solo",
    place: null,
    vnzh: "collecting",
    basis: null,
    city: null,
    quests: {},
    notes: {},
    checks: {},
    familyOn: true,
    onboarded: false,
    departAt: null,
    passportUntil: null,
    proofs: {},
    milestones: {},
    review: REVIEW,
  };
}

/** Old progress is not a head start. Profile stays. The route starts at the first step. */
export function startAtFirst(progress: Progress): Progress {
  if (progress.review === REVIEW) return progress;
  return {
    ...progress,
    review: REVIEW,
    vnzh: "collecting",
    basis: null,
    quests: {},
    notes: {},
    checks: {},
    departAt: null,
    passportUntil: null,
    proofs: {},
    milestones: {},
  };
}

const MONTHS_RU = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

/** Day.month.year or YYYY-MM-DD. Anything else is not a date. */
export function parseUserDate(raw: string): string | null {
  const text = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const ru = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text);
  const year = iso ? Number(iso[1]) : ru ? Number(ru[3]) : 0;
  const month = iso ? Number(iso[2]) : ru ? Number(ru[2]) : 0;
  const day = iso ? Number(iso[3]) : ru ? Number(ru[1]) : 0;
  if (!iso && !ru) return null;
  if (year < 2024 || year > 2040 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const at = new Date(Date.UTC(year, month - 1, day));
  if (at.getUTCFullYear() !== year || at.getUTCMonth() !== month - 1 || at.getUTCDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatRuDate(iso: string): string {
  const parsed = parseUserDate(iso);
  if (!parsed) return iso;
  const [year, month, day] = parsed.split("-").map(Number);
  return `${day} ${MONTHS_RU[month - 1]} ${year}`;
}

/** Last of the 30 visa-free days if entry is on `iso`. */
export function visaFreeUntil(iso: string): string {
  const parsed = parseUserDate(iso);
  if (!parsed) return iso;
  const [year, month, day] = parsed.split("-").map(Number);
  const at = new Date(Date.UTC(year, month - 1, day + 30));
  const y = at.getUTCFullYear();
  const m = String(at.getUTCMonth() + 1).padStart(2, "0");
  const d = String(at.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function stayCovered(depart: string, passport: string): boolean {
  return passport >= visaFreeUntil(depart);
}

/** Steps that are a recorded fact, not a tap. Skip still works for "already there". */
export function factOk(quest: Quest, progress: Progress): boolean {
  if (quest.id === "family-depart-date") {
    if (!progress.departAt) return false;
    if (progress.passportUntil && !stayCovered(progress.departAt, progress.passportUntil)) return false;
    return true;
  }
  if (quest.id === "pack-passports") {
    if (!progress.passportUntil) return false;
    if (progress.departAt && !stayCovered(progress.departAt, progress.passportUntil)) return false;
    return true;
  }
  return true;
}

/** Dates and the residence basis are checked in code. Everything else needs the model. */
export function isScriptStep(quest: Quest): boolean {
  return quest.id === "family-depart-date" || quest.id === "pack-passports" || quest.id === "basis";
}

export function stepConfirmed(quest: Quest, progress: Progress): boolean {
  if (quest.id === "family-depart-date" || quest.id === "pack-passports") return factOk(quest, progress);
  if (quest.id === "basis") return progress.basis !== null;
  const note = (progress.notes[quest.id] ?? "").trim();
  const proof = progress.proofs[quest.id];
  return Boolean(proof && note.length >= MIN_NOTE && proof.note === note);
}

export function factHint(quest: Quest, progress: Progress): string | null {
  if (quest.id === "family-depart-date") {
    if (!progress.departAt) {
      return "День, когда садитесь в самолёт. Например, 12.06.2026.";
    }
    const stay = formatRuDate(visaFreeUntil(progress.departAt));
    const flight = `Вылет ${formatRuDate(progress.departAt)}. Если въехать в этот день, 30 дней без визы кончаются ${stay}.`;
    if (progress.passportUntil && !stayCovered(progress.departAt, progress.passportUntil)) {
      return `${flight} Загран до ${formatRuDate(progress.passportUntil)} этого не покрывает. Сдвиньте вылет или поправьте срок на шаге «Срок заграна».`;
    }
    return flight;
  }
  if (quest.id === "pack-passports") {
    if (!progress.passportUntil) {
      return "Последний день действия заграна. Например, 12.06.2028.";
    }
    const until = formatRuDate(progress.passportUntil);
    if (!progress.departAt) return `Загран до ${until}. Дату вылета запишите отдельно, чтобы сверить эти 30 дней.`;
    const stay = formatRuDate(visaFreeUntil(progress.departAt));
    if (!stayCovered(progress.departAt, progress.passportUntil)) {
      return `Загран до ${until}. 30 дней после вылета ${formatRuDate(progress.departAt)} кончаются ${stay}. Этот срок короче: шаг закроется, когда загран дотянет хотя бы до ${stay}.`;
    }
    return `Загран до ${until}. Это дольше, чем 30 дней после вылета.`;
  }
  return null;
}

export function isLifeAnchored(vnzh: VnzhStatus): boolean {
  return vnzh === "submitted" || vnzh === "waiting" || vnzh === "granted" || vnzh === "card";
}

export function vnzhNeedsPacket(vnzh: VnzhStatus): boolean {
  return isLifeAnchored(vnzh);
}

export function isStageAnchored(stage: StageId, vnzh: VnzhStatus): boolean {
  return stage !== "life" || isLifeAnchored(vnzh);
}

export function questStatus(progress: Progress, id: string): QuestStatus {
  return progress.quests[id] ?? "todo";
}

export function isStepDone(progress: Progress, id: string): boolean {
  return questStatus(progress, id) === "done";
}

export function isStepPassed(progress: Progress, id: string): boolean {
  const status = questStatus(progress, id);
  return status === "done" || status === "skipped";
}

export function actingViewer(_viewer: ViewerId): ViewerId {
  return "you";
}

export function whyShortOf(quest: Quest): string {
  return (quest.whyShort ?? quest.why).trim();
}

export function whyLongOf(quest: Quest): string | undefined {
  const raw = quest.whyLong?.trim();
  if (raw) {
    const human = raw.split(/\n\nКак закрыть шаг/)[0]?.trim();
    return human || undefined;
  }
  const parts = [quest.detail, quest.where].filter((item): item is string => Boolean(item && item.trim()));
  return parts.length ? parts.join("\n\n") : undefined;
}

export type StepBrief = {
  prep: string;
  time: string;
  mistake: string;
  done: string;
};

/** The parts a person needs on the step itself. The long page is the same text, not a second task. */
export function briefOf(quest: Quest): StepBrief {
  const long = whyLongOf(quest) ?? "";
  const take = (title: string) => {
    const start = long.indexOf(`${title}\n`);
    if (start < 0) return "";
    const body = long.slice(start + title.length + 1);
    const end = body.indexOf("\n\n");
    return (end < 0 ? body : body.slice(0, end)).trim();
  };
  return {
    prep: take("Что подготовить до начала"),
    time: take("Сколько занимает"),
    mistake: take("Частые ошибки"),
    done: take("Что будет считаться «готово»"),
  };
}

export function actionsOf(quest: Quest): string[] {
  if (Array.isArray(quest.actions) && quest.actions.length > 0 && typeof quest.actions[0] === "object") {
    return quest.actions.map((item) => item.label);
  }
  return quest.steps ?? [];
}

export function matchesViewer(quest: Quest, _viewer: ViewerId): boolean {
  return quest.person === "you" || quest.person === "group" || quest.person === "child";
}

export function showGuideTo(_viewer: ViewerId): boolean {
  return true;
}

const BELGRADE_QUESTS = new Set(["bus-free", "tram-free", "two-rivers"]);

export function questApplies(quest: Quest, progress: Progress): boolean {
  if (quest.person === "child" && progress.household !== "child") return false;
  if (quest.person === "group" && progress.household === "solo") return false;
  if (quest.id === "ip-open" && progress.basis !== null && progress.basis !== "ip") return false;
  if (BELGRADE_QUESTS.has(quest.id) && progress.city !== null && progress.city !== "belgrade") {
    return false;
  }
  return true;
}

export function depsFor(quest: Quest, progress: Progress): string[] {
  return quest.dependsOn.filter((id) => {
    const dep = QUESTS.find((item) => item.id === id);
    return !dep || questApplies(dep, progress);
  });
}

export function depsMet(quest: Quest, progress: Progress): boolean {
  return depsFor(quest, progress).every((id) => isStepPassed(progress, id));
}

export function packetQuests(progress: Progress): Quest[] {
  const items: Quest[] = [];
  for (const id of FILE_REQUIRED) {
    const item = QUESTS.find((quest) => quest.id === id);
    if (item && questApplies(item, progress)) items.push(item);
  }
  return items;
}

export function missingDeps(quest: Quest, progress: Progress): Quest[] {
  return depsFor(quest, progress)
    .filter((id) => !isStepPassed(progress, id))
    .map((id) => QUESTS.find((item) => item.id === id))
    .filter((item): item is Quest => Boolean(item));
}

export function pathFor(viewer: ViewerId, progress: Progress, phase?: StageId): Quest[] {
  return QUESTS.filter((quest) => {
    if (!questApplies(quest, progress) || !matchesViewer(quest, viewer)) return false;
    if (phase && quest.phase !== phase) return false;
    return true;
  });
}

export type FamilyWait = {
  waiter: Quest;
  blocker: Quest;
};

export function familyWaits(progress: Progress): FamilyWait[] {
  const waits: FamilyWait[] = [];
  for (const quest of QUESTS) {
    if (!questApplies(quest, progress) || isStepPassed(progress, quest.id)) continue;
    for (const blocker of missingDeps(quest, progress)) {
      waits.push({ waiter: quest, blocker });
    }
  }
  return waits;
}

function parseViewer(raw: unknown): ViewerId {
  return raw === "guest" ? "guest" : "you";
}

function parseHousehold(raw: unknown): Household {
  return raw === "couple" || raw === "child" ? raw : "solo";
}

function parsePlace(raw: unknown): Place | null {
  return raw === "home" || raw === "there" ? raw : null;
}

function parseVnzh(raw: unknown): VnzhStatus {
  if (raw === "none") return "collecting";
  if (raw === "filed") return "submitted";
  return VNZH.includes(raw as VnzhStatus) ? (raw as VnzhStatus) : "collecting";
}

export function parseProgress(raw: unknown): Progress {
  const base = emptyProgress();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Record<string, unknown>;
  const vnzh = parseVnzh(value.vnzh);
  const quests: Record<string, QuestStatus> = {};
  if (value.quests && typeof value.quests === "object") {
    for (const [id, status] of Object.entries(value.quests as Record<string, unknown>)) {
      if (
        QUEST_STATUS_SET.includes(status as QuestStatus) &&
        status !== "todo" &&
        QUESTS.some((quest) => quest.id === id)
      ) {
        quests[id] = status as QuestStatus;
      }
    }
  } else if (value.done && typeof value.done === "object") {
    for (const [id, at] of Object.entries(value.done as Record<string, unknown>)) {
      if (typeof at === "string" && QUESTS.some((quest) => quest.id === id)) quests[id] = "done";
    }
  }
  const session = parseSession(value.session);
  const profile = session ?? parseViewer(value.profile ?? value.role);
  return reopenEmptyFacts({
    profile,
    session,
    household: parseHousehold(value.household),
    place: parsePlace(value.place),
    vnzh,
    basis: parseBasis(value.basis),
    city: parseCity(value.city),
    quests,
    notes: parseNotes(value.notes),
    checks: parseChecks(value.checks),
    familyOn: value.familyOn === false ? false : true,
    onboarded: value.onboarded === true,
    departAt: typeof value.departAt === "string" ? parseUserDate(value.departAt) : null,
    passportUntil: typeof value.passportUntil === "string" ? parseUserDate(value.passportUntil) : null,
    proofs: parseProofs(value.proofs),
    milestones: parseMilestones(value.milestones),
    review: typeof value.review === "string" ? value.review : "",
  });
}

function parseProofs(raw: unknown): Record<string, Proof> {
  if (!raw || typeof raw !== "object") return {};
  const proofs: Record<string, Proof> = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!QUESTS.some((quest) => quest.id === id) || !value || typeof value !== "object") continue;
    const row = value as Record<string, unknown>;
    const note = typeof row.note === "string" ? row.note.trim().slice(0, NOTE_MAX) : "";
    const model = typeof row.model === "string" ? row.model.trim().slice(0, 60) : "";
    const reason = typeof row.reason === "string" ? row.reason.trim().slice(0, NOTE_MAX) : "";
    if (note.length < MIN_NOTE || !model || !reason) continue;
    proofs[id] = { note, model, reason };
  }
  return proofs;
}

/** A closed date step with an empty field is not a fact. Already-in-Serbia skips stay closed. */
function reopenEmptyFacts(progress: Progress): Progress {
  const quests = { ...progress.quests };
  const drop = (id: string, missing: boolean) => {
    if (missing && (quests[id] === "done" || quests[id] === "skipped")) delete quests[id];
  };
  if (progress.place !== "there") {
    drop("family-depart-date", !progress.departAt);
    drop("pack-passports", !progress.passportUntil);
  }
  for (const quest of QUESTS) {
    if (isScriptStep(quest)) continue;
    const status = quests[quest.id];
    if (status !== "done" && status !== "skipped") continue;
    if (progress.place === "there" && quest.phase === "before" && status === "skipped") continue;
    const note = (progress.notes[quest.id] ?? "").trim();
    const proof = progress.proofs[quest.id];
    if (proof && note.length >= MIN_NOTE && proof.note === note) continue;
    delete quests[quest.id];
  }
  return { ...progress, quests };
}

function parseSession(raw: unknown): ViewerId | null {
  if (raw === "you" || raw === "dad" || raw === "lena" || raw === "ivan" || raw === "papa") return "you";
  if (raw === "guest") return "guest";
  return null;
}

function parseMilestones(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, string> = {};
  for (const [id, at] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof at === "string" && at.length >= 8) out[id] = at.slice(0, 10);
  }
  return out;
}

function parseBasis(raw: unknown): VnzhBasis | null {
  return VNZH_BASIS.includes(raw as VnzhBasis) ? (raw as VnzhBasis) : null;
}

function parseCity(raw: unknown): CityId | null {
  return CITIES.includes(raw as CityId) ? (raw as CityId) : null;
}

const NOTE_MAX = 400;

function parseNotes(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object") return {};
  const notes: Record<string, string> = {};
  for (const [id, text] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof text !== "string") continue;
    const trimmed = text.trim().slice(0, NOTE_MAX);
    if (trimmed && QUESTS.some((quest) => quest.id === id)) notes[id] = trimmed;
  }
  return notes;
}

export function questNote(progress: Progress, id: string): string {
  return progress.notes[id] ?? "";
}

function parseChecks(raw: unknown): Record<string, boolean[]> {
  if (!raw || typeof raw !== "object") return {};
  const checks: Record<string, boolean[]> = {};
  for (const [id, list] of Object.entries(raw as Record<string, unknown>)) {
    const quest = QUESTS.find((item) => item.id === id);
    if (!quest || !Array.isArray(list)) continue;
    const flags = actionsOf(quest).map((_, index) => list[index] === true);
    if (flags.some(Boolean)) checks[id] = flags;
  }
  return checks;
}

export function checksFor(progress: Progress, quest: Quest): boolean[] {
  const saved = progress.checks[quest.id] ?? [];
  return actionsOf(quest).map((_, index) => Boolean(saved[index]));
}

export function toggleCheck(progress: Progress, quest: Quest, index: number): Progress {
  if (index < 0 || index >= actionsOf(quest).length) return progress;
  const flags = checksFor(progress, quest);
  flags[index] = !flags[index];
  const checks = { ...progress.checks };
  if (flags.some(Boolean)) checks[quest.id] = flags;
  else delete checks[quest.id];
  return { ...progress, checks };
}

export function setQuestNote(progress: Progress, id: string, text: string): Progress {
  if (!QUESTS.some((quest) => quest.id === id)) return progress;
  const trimmed = text.trim().slice(0, NOTE_MAX);
  const current = progress.notes[id] ?? "";
  if (trimmed === current) return progress;
  const notes = { ...progress.notes };
  if (!trimmed) delete notes[id];
  else notes[id] = trimmed;
  const proofs = { ...progress.proofs };
  if (proofs[id] && proofs[id].note !== trimmed) delete proofs[id];
  return { ...progress, notes, proofs };
}

export function setProof(progress: Progress, id: string, proof: Proof): Progress {
  if (!QUESTS.some((quest) => quest.id === id)) return progress;
  const note = proof.note.trim().slice(0, NOTE_MAX);
  const model = proof.model.trim().slice(0, 60);
  const reason = proof.reason.trim().slice(0, NOTE_MAX);
  if (note.length < MIN_NOTE || !model || !reason) return progress;
  if ((progress.notes[id] ?? "") !== note) return progress;
  return { ...progress, proofs: { ...progress.proofs, [id]: { note, model, reason } } };
}

export function acceptProof(progress: Progress, id: string, proof: Proof): Progress {
  return setProof(setQuestNote(progress, id, proof.note), id, proof);
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify({
    profile: progress.profile,
    session: progress.session,
    household: progress.household,
    place: progress.place,
    vnzh: progress.vnzh,
    basis: progress.basis,
    city: progress.city,
    quests: progress.quests,
    notes: progress.notes,
    checks: progress.checks,
    familyOn: progress.familyOn,
    onboarded: progress.onboarded,
    departAt: progress.departAt,
    passportUntil: progress.passportUntil,
    proofs: progress.proofs,
    milestones: progress.milestones,
    review: progress.review,
  });
}

export function loadProgress(raw: string): Progress {
  try {
    return parseProgress(JSON.parse(raw) as unknown);
  } catch {
    return emptyProgress();
  }
}

function bossQuest(kind: "file" | "grant"): Quest | undefined {
  return QUESTS.find((quest) => quest.boss === kind);
}

function withQuests(progress: Progress, quests: Record<string, QuestStatus>): Progress {
  return { ...progress, quests, vnzh: vnzhFromQuests(progress.vnzh, quests) };
}

function vnzhFromQuests(current: VnzhStatus, quests: Record<string, QuestStatus>): VnzhStatus {
  const file = bossQuest("file");
  const grant = bossQuest("grant");
  if (grant && quests[grant.id] === "done") return "card";
  if (file && quests[file.id] === "done") {
    if (current === "waiting" || current === "granted" || current === "card") return current;
    return "submitted";
  }
  if (current === "booked") return "booked";
  return "collecting";
}

export function completeStep(progress: Progress, quest: Quest, at = todayStamp()): Progress {
  const next = setQuestStatus(progress, quest, "done");
  if (next === progress) return progress;
  if (!quest.milestoneId) return next;
  return { ...next, milestones: { ...next.milestones, [quest.milestoneId]: at } };
}

export function skipStep(progress: Progress, quest: Quest, _at = todayStamp()): Progress {
  return setQuestStatus(progress, quest, "skipped");
}

export function setBasis(progress: Progress, basis: VnzhBasis): Progress {
  if (progress.basis === basis) return progress;
  return { ...progress, basis };
}

export function setCity(progress: Progress, city: CityId): Progress {
  if (progress.city === city) return progress;
  return { ...progress, city };
}

export function setQuestStatus(progress: Progress, quest: Quest, status: QuestStatus): Progress {
  if (status === "done" && !stepConfirmed(quest, progress)) return progress;
  if ((status === "done" || status === "skipped") && !depsMet(quest, progress) && !isStepPassed(progress, quest.id)) {
    return progress;
  }
  if ((status === "doing" || status === "stuck") && !depsMet(quest, progress) && questStatus(progress, quest.id) === "todo") {
    return progress;
  }
  const quests = { ...progress.quests };
  if (status === "todo") delete quests[quest.id];
  else quests[quest.id] = status;
  if (status === "done" && quest.boss === "grant") {
    const file = bossQuest("file");
    if (file) quests[file.id] = "done";
  }
  return withQuests(progress, quests);
}

function canMarkFile(progress: Progress): boolean {
  const file = bossQuest("file");
  if (!file) return false;
  return isStepDone(progress, file.id) || depsMet(file, progress);
}

export function setVnzh(progress: Progress, vnzh: VnzhStatus, _at = todayStamp()): Progress {
  const quests = { ...progress.quests };
  const file = bossQuest("file");
  const grant = bossQuest("grant");
  if (vnzh === "collecting") {
    if (file) delete quests[file.id];
    if (grant) delete quests[grant.id];
    return { ...progress, vnzh, quests };
  }
  if (vnzh === "booked") {
    return { ...progress, vnzh };
  }
  if (!canMarkFile(progress)) return progress;
  if (file) quests[file.id] = "done";
  if (vnzh === "card") {
    if (grant) quests[grant.id] = "done";
  } else if (grant) {
    delete quests[grant.id];
  }
  return { ...progress, vnzh, quests };
}

export function selectProfile(progress: Progress, profile: ViewerId): Progress {
  if (progress.session) return progress;
  if (progress.profile === profile) return progress;
  return { ...progress, profile };
}

export function matchCredentials(username: string, password: string): ViewerId | null {
  const user = username.trim().toLowerCase();
  const pass = password.trim();
  const row = DEMO_LOGINS.find((item) => item.username === user && item.password === pass);
  return row?.viewer ?? null;
}

export function createSession(username: string, password: string): Session | null {
  const viewer = matchCredentials(username, password);
  return viewer ? { viewer } : null;
}

/** One tap: who is moving. No accounts. */
export function enterAs(progress: Progress, household: Household): Progress {
  return finishOnboarding(
    { ...progress, session: "you", profile: "you", household, familyOn: household !== "solo" },
    household !== "solo",
  );
}

export function setHousehold(progress: Progress, household: Household): Progress {
  if (progress.household === household) return progress;
  return { ...progress, household, familyOn: household !== "solo" };
}

function passPhase(progress: Progress, phase: StageId): Progress {
  let next = progress;
  for (let guard = 0; guard < 8; guard++) {
    let moved = false;
    for (const quest of QUESTS) {
      if (quest.phase !== phase || !questApplies(quest, next) || isStepPassed(next, quest.id)) continue;
      const after = skipStep(next, quest);
      if (after === next) continue;
      next = after;
      moved = true;
    }
    if (!moved) break;
  }
  return next;
}

/** Opening answers. Already in Serbia skips the packing stage. */
export function openRoute(
  progress: Progress,
  brief: { place: Place; household: Household; city: CityId },
): Progress {
  const started = finishOnboarding(
    {
      ...progress,
      session: "you",
      profile: "you",
      household: brief.household,
      place: brief.place,
      city: brief.city,
      familyOn: brief.household !== "solo",
    },
    brief.household !== "solo",
  );
  return brief.place === "there" ? passPhase(started, "before") : started;
}

export function loginProgress(progress: Progress, username: string, password: string): Progress | null {
  const user = username.trim();
  const pass = password.trim();
  if (!user || !pass) return null;
  const demo = matchCredentials(user, pass);
  const viewer: ViewerId = demo ?? "guest";
  return {
    ...progress,
    session: viewer,
    profile: viewer,
    familyOn: progress.onboarded ? progress.familyOn : viewer !== "guest",
  };
}

export function finishOnboarding(progress: Progress, withFamily: boolean): Progress {
  const guest = progress.session === "guest";
  return { ...progress, onboarded: true, familyOn: guest ? false : withFamily };
}

export function setDepartAt(progress: Progress, departAt: string | null): Progress {
  const next = departAt ? parseUserDate(departAt) : null;
  if (progress.departAt === next) return progress;
  return { ...progress, departAt: next };
}

export function setPassportUntil(progress: Progress, passportUntil: string | null): Progress {
  const next = passportUntil ? parseUserDate(passportUntil) : null;
  if (progress.passportUntil === next) return progress;
  return { ...progress, passportUntil: next };
}

export function daysToDepart(progress: Progress, now = new Date()): number | null {
  if (!progress.departAt) return null;
  const at = Date.parse(progress.departAt);
  if (Number.isNaN(at)) return null;
  return Math.ceil((at - now.getTime()) / 86400000);
}

export function resetViewerProgress(progress: Progress): Progress {
  const viewer = actingViewer(progress.session ?? progress.profile);
  const quests = { ...progress.quests };
  const checks = { ...progress.checks };
  const notes = { ...progress.notes };
  for (const quest of QUESTS) {
    if (!matchesViewer(quest, viewer)) continue;
    delete quests[quest.id];
    delete checks[quest.id];
    delete notes[quest.id];
  }
  return { ...progress, quests, checks, notes };
}

export function logoutProgress(progress: Progress): Progress {
  if (progress.session === null) return progress;
  return { ...progress, session: null };
}

export function signedViewer(progress: Progress): ViewerId | null {
  return progress.session;
}

function pendingInStage(viewer: ViewerId, progress: Progress, stage: StageId): Quest[] {
  return QUESTS.filter(
    (quest) =>
      quest.phase === stage &&
      questApplies(quest, progress) &&
      matchesViewer(quest, viewer) &&
      depsMet(quest, progress) &&
      !isStepPassed(progress, quest.id),
  );
}

function pendingQueue(viewer: ViewerId, progress: Progress): Quest[] {
  const queue: Quest[] = [];
  const stage = openStage(progress, viewer);
  const start = STAGE_ORDER.indexOf(stage);
  for (const later of STAGE_ORDER.slice(start)) {
    if (later === "life" && !isLifeAnchored(progress.vnzh)) continue;
    queue.push(...pendingInStage(viewer, progress, later));
    if (queue.length >= 2) return queue.slice(0, 2);
  }
  return queue.slice(0, 2);
}

export type HomeFocus = {
  current: Quest | null;
  next: Quest | null;
};

/** Queue as it will look once `id` is closed. Same effect as a successful Готово, without the confirmation gate. */
function progressIfPassed(progress: Progress, id: string): Progress {
  const quests = { ...progress.quests, [id]: "done" as const };
  const quest = QUESTS.find((item) => item.id === id);
  if (quest?.boss === "grant") {
    const file = bossQuest("file");
    if (file) quests[file.id] = "done";
  }
  return withQuests(progress, quests);
}

/** One open step plus the step that becomes current right after this one is closed. Never a feed. */
export function homeFocus(viewer: ViewerId, progress: Progress): HomeFocus {
  const current = pendingQueue(viewer, progress)[0] ?? null;
  if (!current) return { current: null, next: null };
  const ahead = pendingQueue(viewer, progressIfPassed(progress, current.id));
  const next = ahead.find((quest) => quest.id !== current.id) ?? null;
  return { current, next };
}

export type FamilyStatusRow = {
  id: ViewerId;
  label: string;
  stage: StageId;
  stageLabel: string;
  nextStep: Quest | null;
  you: boolean;
};

/** One phone, one route. Household is a filter, not three accounts. */
export function familyStatus(progress: Progress): FamilyStatusRow[] {
  if (!progress.familyOn || progress.session === "guest" || progress.household === "solo") return [];
  const { current, next } = homeFocus("you", progress);
  const step = current ?? next;
  const stage = current?.phase ?? openStage(progress, "you");
  const stageMeta = STAGES.find((item) => item.id === stage);
  return [
    {
      id: "you",
      label: progress.household === "child" ? "С ребёнком" : "Вдвоём",
      stage,
      stageLabel: stageMeta?.label ?? stage,
      nextStep: step,
      you: true,
    },
  ];
}

export function stageNumber(stage: StageId): number {
  return STAGE_ORDER.indexOf(stage) + 1;
}

export function isAchievementUnlocked(progress: Progress, id: string): boolean {
  switch (id) {
    case "packed":
      return isStepDone(progress, "pack-docs");
    case "cash":
      return isStepDone(progress, "pack-cash");
    case "landed":
      return QUESTS.filter((quest) => quest.phase === "before" && questApplies(quest, progress)).every((quest) =>
        isStepDone(progress, quest.id),
      );
    case "roof":
      return isStepDone(progress, "beli");
    case "local-sim":
      return isStepDone(progress, "sim");
    case "local-bank":
      return isStepDone(progress, "bank");
    case "basis-set":
      return progress.basis !== null && isStepDone(progress, "basis");
    case "filed":
      return isStepDone(progress, "file-vnzh");
    case "card-in-hand":
      return isStepDone(progress, "grant-vnzh") || progress.vnzh === "card";
    case "school-place":
      return isStepDone(progress, "school-find");
    case "settled":
      return isLifeAnchored(progress.vnzh);
    default:
      return false;
  }
}

export function unlockedAchievements(progress: Progress): string[] {
  return PACK_ACHIEVEMENTS.filter((item) => isAchievementUnlocked(progress, item.id)).map((item) => item.id);
}

export function apostilleRequired(): boolean {
  return QUESTS.some(
    (quest) =>
      quest.id.includes("apostil") ||
      /сделать апостиль|получить апостиль|апостилировать/i.test(`${quest.title} ${whyShortOf(quest)} ${quest.why}`),
  );
}

export function openStage(progress: Progress, viewer: ViewerId): StageId {
  const who = actingViewer(viewer);
  for (const stage of STAGE_ORDER) {
    const open = QUESTS.some(
      (quest) =>
        quest.phase === stage &&
        questApplies(quest, progress) &&
        matchesViewer(quest, who) &&
        !isStepPassed(progress, quest.id),
    );
    if (!open) continue;
    if (stage === "life" && !isLifeAnchored(progress.vnzh)) return "residence";
    return stage;
  }
  return "life";
}

export function showBasisPicker(quest: Quest, progress: Progress, viewer: ViewerId): boolean {
  return quest.id === "basis" && matchesViewer(quest, viewer) && depsMet(quest, progress);
}

export function canActOnStep(quest: Quest, progress: Progress): boolean {
  if (!depsMet(quest, progress)) return false;
  return stepConfirmed(quest, progress);
}

export function todayFor(viewer: ViewerId, progress: Progress, limit = 3): Quest[] {
  const pending = (stage: StageId) =>
    QUESTS.filter(
      (quest) =>
        quest.phase === stage &&
        questApplies(quest, progress) &&
        matchesViewer(quest, viewer) &&
        depsMet(quest, progress) &&
        !isStepPassed(progress, quest.id),
    );

  const stage = openStage(progress, viewer);
  const fromOpen = pending(stage);
  if (fromOpen.length) return fromOpen.slice(0, limit);

  const start = STAGE_ORDER.indexOf(stage);
  for (const later of STAGE_ORDER.slice(start + 1)) {
    if (later === "life" && !isLifeAnchored(progress.vnzh)) continue;
    const list = pending(later);
    if (list.length) return list.slice(0, limit);
  }

  return [];
}

export function stageStats(progress: Progress, stage: StageId, viewer: ViewerId) {
  const who = actingViewer(viewer);
  const items = QUESTS.filter(
    (quest) => quest.phase === stage && questApplies(quest, progress) && matchesViewer(quest, who),
  );
  return {
    done: items.filter((quest) => isStepPassed(progress, quest.id)).length,
    total: items.length,
    anchored: isStageAnchored(stage, progress.vnzh),
  };
}

export function counts(progress: Progress) {
  const items = QUESTS.filter((quest) => questApplies(quest, progress));
  return {
    done: items.filter((quest) => isStepDone(progress, quest.id)).length,
    total: items.length,
  };
}

export function roleDone(progress: Progress, viewer: ViewerId) {
  const items = QUESTS.filter((quest) => matchesViewer(quest, viewer) && questApplies(quest, progress));
  return {
    done: items.filter((quest) => isStepPassed(progress, quest.id)).length,
    total: items.length,
  };
}

export function stepCursor(viewer: ViewerId, progress: Progress, quest: Quest): { n: number; m: number } {
  const list = pathFor(actingViewer(viewer), progress, quest.phase);
  const index = list.findIndex((item) => item.id === quest.id);
  return { n: index >= 0 ? index + 1 : 1, m: Math.max(list.length, 1) };
}

export function familyBlocker(progress: Progress): string | null {
  if (!progress.familyOn || progress.session === "guest") return null;
  const open = QUESTS.filter(
    (quest) =>
      quest.blocksVnzh === true &&
      questApplies(quest, progress) &&
      !isStepPassed(progress, quest.id),
  );
  if (!open.length) return null;
  if (open.some((quest) => quest.id === "beli")) return "Нет адреса — картон у всех стоит";
  return open[0]?.title ?? null;
}

export function roleOwnQuests(person: "you" | "group" | "child"): Quest[] {
  return QUESTS.filter((quest) => quest.person === person);
}

export const PACK_ORIGIN = "RU";
export const PACK_DESTINATION = "RS";
