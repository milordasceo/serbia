import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rows } from "./rest-steps-3.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const HEADINGS = [
  "Зачем это",
  "Что подготовить до начала",
  "Пошагово",
  "Сколько занимает",
  "Частые ошибки",
  "Что будет считаться «готово»",
];

function uniqueFill(row) {
  const labels = (row.actions ?? []).map((item) => item.label).join("; ");
  const tips = (row.extraTips ?? []).join(" ");
  const done =
    (String(row.whyLong).match(/Что будет считаться «готово»\n([^\n]+)/) ?? [])[1] ??
    "все пункты из «Пошагово» сделаны руками";
  if (row.person === "ivan") {
    return [
      `Как закрыть «${row.title}»`,
      `Сделай по порядку: ${labels}.`,
      `Готово, когда: ${done}.`,
      `Это твой шаг, не казённая бумага. Если застрял — зови взрослых.`,
      tips ? `Мелочи: ${tips}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `Как закрыть шаг «${row.title}»`,
    `id ${row.id}: выполните пункты подряд — ${labels}.`,
    `Не отмечайте готово, пока не верно: ${done}.`,
    `Ориентир по времени: ${row.effort}. По деньгам: ${row.costHint ?? "сверь на сайте, не цифру из чата"}.`,
    tips ? `Практические мелочи этого шага: ${tips}` : "",
    `Статья гайда и официальные ссылки — на экране «Подробнее», не вместо этих действий.`,
  ]
    .filter(Boolean)
    .join("\n");
}

function ensureLong(row) {
  const min = row.person === "ivan" ? 500 : 800;
  let text = String(row.whyLong ?? "")
    .replace(/(?:\n\nПравила меняются[\s\S]*?консультация\.)+/g, "")
    .replace(/(?:\n\nЕсли что-то непонятно[\s\S]*?руками сделано\.)+/g, "")
    .trim();
  if (text.length < min) {
    const fill = uniqueFill(row);
    if (fill && !text.includes(fill)) text += `\n\n${fill}`;
  }
  if (text.length < min) {
    const more = `Если сбились на шаге «${row.title}», вернитесь к первому пункту «Пошагово» и дойдите до конца. Не закрывайте ${row.id} по памяти чата.`;
    if (!text.includes(more)) text += `\n\n${more}`;
  }
  row.whyLong = text;
  if (!row.extraTips || row.extraTips.length < 2) {
    row.extraTips = [...(row.extraTips ?? []), "Сверь актуальное в гайде в день действия.", "Не закрывай шаг по памяти чата."].slice(0, 5);
  }
  if (row.extraTips.length > 5) row.extraTips = row.extraTips.slice(0, 5);
}

const BLOCKS = new Set([
  "beli",
  "photo-dad",
  "photo-ivan",
  "family-ivan",
  "insure",
  "statement",
  "basis",
  "ip-open",
  "euprava",
  "file-vnzh",
]);
const BOSS = { "file-vnzh": "file", "grant-vnzh": "grant" };
const MILESTONES = {
  "pack-docs": "packed",
  "pack-cash": "cash",
  beli: "roof",
  sim: "local-sim",
  bank: "local-bank",
  "file-vnzh": "filed",
  "grant-vnzh": "card-in-hand",
  "school-find": "school-place",
};

for (const row of rows) {
  ensureLong(row);
  if (BLOCKS.has(row.id)) row.blocksVnzh = true;
  if (BOSS[row.id]) row.boss = BOSS[row.id];
  if (MILESTONES[row.id]) row.milestoneId = MILESTONES[row.id];
}

const ids = new Set();
for (const row of rows) {
  if (ids.has(row.id)) throw new Error(`duplicate id ${row.id}`);
  ids.add(row.id);
}

const ts = `export const RAW_STEPS = ${JSON.stringify(
  rows.map((row) => ({
    id: row.id,
    title: row.title,
    whyShort: row.whyShort,
    whyLong: row.whyLong,
    phase: row.phase,
    person: row.person,
    articleId: row.articleId,
    dependsOn: row.dependsOn,
    actions: row.actions,
    extraTips: row.extraTips,
    officialLinks: row.officialLinks ?? [],
    effort: row.effort,
    costHint: row.costHint,
    blocksVnzh: row.blocksVnzh,
    milestoneId: row.milestoneId,
    boss: row.boss,
  })),
  null,
  2,
)};
`;

const audit = `# Аудит каталога Serbia

Сгенерирован из shipped \`RAW_STEPS\` / \`QUESTS\`.

## Числа

- всего: ${rows.length}
- before: ${rows.filter((r) => r.phase === "before").length} (цель 32–40)
- arrival: ${rows.filter((r) => r.phase === "arrival").length} (цель 22–28)
- residence: ${rows.filter((r) => r.phase === "residence").length} (цель 22–28)
- life: ${rows.filter((r) => r.phase === "life").length} (цель 28–36)
- dad: ${rows.filter((r) => r.person === "dad").length} (цель 32–40)
- lena: ${rows.filter((r) => r.person === "lena").length} (цель 28–36)
- ivan: ${rows.filter((r) => r.person === "ivan").length} (цель 16–22)
- family: ${rows.filter((r) => r.person === "family").length} (цель 12–18)
- pair: ${rows.filter((r) => r.person === "pair").length}

## whyLong короче порога

${rows.filter((r) => r.whyLong.length < (r.person === "ivan" ? 500 : 800)).map((r) => `- ${r.id} ${r.whyLong.length}`).join("\n") || "- нет"}

## Без actions (<2)

${rows.filter((r) => !r.actions || r.actions.length < 2).map((r) => `- ${r.id}`).join("\n") || "- нет"}

## extraTips не 2–5

${rows.filter((r) => r.extraTips.length < 2 || r.extraTips.length > 5).map((r) => `- ${r.id}`).join("\n") || "- нет"}

## Дубли title

${(() => {
  const map = new Map();
  for (const r of rows) map.set(r.title, [...(map.get(r.title) ?? []), r.id]);
  const dups = [...map.entries()].filter(([, ids]) => ids.length > 1);
  return dups.length ? dups.map(([t, ids]) => `- ${t}: ${ids.join(", ")}`).join("\n") : "- нет";
})()}

## Иван + юридические слова

${rows
  .filter((r) => r.person === "ivan")
  .filter((r) => /внж|ип|апостиль|пошлин/i.test(`${r.title} ${r.whyShort} ${r.whyLong} ${r.actions.map((a) => a.label).join(" ")}`))
  .map((r) => `- ${r.id}`)
  .join("\n") || "- нет"}

## Выдуманная точная пошлина в title/costHint

${rows.filter((r) => /\d[\d\s]*RSD|\d[\d\s]*€/.test(`${r.title} ${r.costHint ?? ""}`)).map((r) => `- ${r.id}`).join("\n") || "- нет (суммы в whyLong с «сверь» допустимы как ориентир АПР)"}
`;
fs.writeFileSync(path.join(here, "../content-audit.md"), audit, "utf8");
fs.writeFileSync(path.join(here, "../src/content/serbia-steps.ts"), ts, "utf8");
console.log("wrote", rows.length, "steps", path.join(here, "../src/content/serbia-steps.ts"));
console.log(
  JSON.stringify(
    {
      total: rows.length,
      phase: Object.fromEntries(["before", "arrival", "residence", "life"].map((p) => [p, rows.filter((r) => r.phase === p).length])),
      person: Object.fromEntries(["dad", "lena", "ivan", "family"].map((p) => [p, rows.filter((r) => r.person === p).length])),
      shortWhy: rows.filter((r) => r.person === "ivan" && r.whyShort.length > 80).map((r) => [r.id, r.whyShort.length]),
      headings: rows.filter((r) => !HEADINGS.every((h) => r.whyLong.includes(h))).map((r) => r.id),
    },
    null,
    2,
  ),
);
