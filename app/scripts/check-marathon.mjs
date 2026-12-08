import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = (...parts) => path.join(app, "src", ...parts);
const read = (...parts) => fs.readFileSync(src(...parts), "utf8");

test("plan.md exists with было / станет / files / not-touch", () => {
  const plan = fs.readFileSync(path.join(app, "plan.md"), "utf8");
  assert.match(plan, /## Было/);
  assert.match(plan, /## Станет/);
  assert.match(plan, /## Какие файлы/);
  assert.match(plan, /## Что не трогаешь/);
});

test("content-plan and content-audit exist with required sections", () => {
  const plan = fs.readFileSync(path.join(app, "content-plan.md"), "utf8");
  const audit = fs.readFileSync(path.join(app, "content-audit.md"), "utf8");
  assert.match(plan, /Сферы/);
  assert.match(plan, /Переписать/);
  assert.match(plan, /Факты сверить/);
  assert.match(plan, /welcometoserbia.gov.rs/);
  assert.match(audit, /Числа/);
  assert.match(audit, /whyLong короче порога/);
  assert.match(audit, /Без actions/);
  assert.match(audit, /Дубли title/);
  assert.match(audit, /Иван \+ юридические слова/);
});

test("existing screens are still in the tree", () => {
  for (const file of [
    ["app", "(tabs)", "_layout.tsx"],
    ["app", "(tabs)", "index.tsx"],
    ["app", "(tabs)", "guide.tsx"],
    ["app", "(tabs)", "country.tsx"],
    ["app", "(tabs)", "search.tsx"],
    ["app", "(tabs)", "path.tsx"],
    ["app", "(tabs)", "family.tsx"],
    ["app", "(tabs)", "backpack.tsx"],
    ["app", "login.tsx"],
    ["app", "onboard.tsx"],
    ["app", "profile.tsx"],
    ["app", "vnzh.tsx"],
    ["app", "article", "[id].tsx"],
    ["app", "step", "[id].tsx"],
    ["app", "more", "[id].tsx"],
    ["app", "member", "[id].tsx"],
    ["content", "guide.ts"],
    ["content", "country.ts"],
    ["content", "facts.ts"],
    ["components", "BootScreen.tsx"],
  ]) {
    assert.ok(fs.existsSync(src(...file)), file.join("/"));
  }
});

test("tabs are four Relocant items", () => {
  const tabs = read("app", "(tabs)", "_layout.tsx");
  assert.match(tabs, /title: "Дом"/);
  assert.match(tabs, /name="path" options=\{\{ href: null \}\}/);
  assert.match(tabs, /name="family" options=\{\{ href: null \}\}/);
  assert.match(tabs, /name="backpack"/);
  assert.equal(tabs.includes('title: "Главное"'), false);
  assert.equal(tabs.includes('title: "Гайд"'), false);
  assert.match(tabs, /isNew/);
  assert.match(tabs, /tabBarBadge/);
  const root = read("app", "_layout.tsx");
  assert.match(root, /name="login"/);
  assert.match(root, /name="onboard"/);
  assert.match(root, /name="profile"/);
  assert.match(root, /fetchUpdateIfAny/);
  assert.equal(root.includes("BootScreen"), false);
  assert.equal(root.includes("setInterval"), false);
  assert.equal(root.includes("reloadAsync"), false);
  const boot = read("components", "BootScreen.tsx");
  assert.match(boot, /Продолжить/);
  assert.equal(boot.includes("setInterval"), false);
  assert.equal(boot.includes("setTimeout"), false);
  assert.equal(boot.includes("FlatList"), false);
  assert.equal(boot.includes("PagerView"), false);
  const apply = read("lib", "apply-update.ts");
  assert.match(apply, /export async function fetchUpdateIfAny/);
  assert.match(apply, /Does not reload/);
  const facts = read("content", "facts.ts");
  assert.match(facts, /export const SERBIA_FACTS/);
  assert.match(facts, /export function pickFact/);
});

test("home is one current task, not a road of steps", () => {
  const home = read("app", "(tabs)", "index.tsx");
  const task = read("components", "NowTask.tsx");
  assert.match(home, /APP_NAME|Relocant/);
  assert.match(home, /ROUTE_LABEL|Россия → Сербия/);
  assert.match(home, /homeFocus/);
  assert.match(home, /NowTask/);
  assert.match(task, /Дальше:/);
  assert.match(task, /whyShortOf/);
  assert.match(task, /Сделай так/);
  assert.match(task, /Я это сделал/);
  assert.equal(home.includes("Вся дорога"), false);
  assert.equal(home.includes("весь путь"), false);
  assert.equal(home.includes("pathFor"), false);
  assert.equal(task.includes("Вся дорога"), false);
  assert.equal(task.includes("весь путь"), false);
  assert.equal(home.includes("StageRail"), false);
  assert.equal(home.includes("STAGE_LEAD"), false);
  assert.match(home, /Пак Сербия на этом профиле пройден/);
  assert.equal(home.includes("setProfile"), false);
  assert.equal(home.includes("Закрыть шаг"), false);
  assert.equal(home.includes("Готово"), false);
  assert.equal(task.includes("Готово"), false);
  assert.equal(home.includes("setCity"), false);
  assert.equal(home.includes("CITY_OPTIONS"), false);
  assert.equal(home.includes("todayFor"), false);
});

test("step screen has whyShort, skip, Подробнее; no article card or three headings", () => {
  const step = read("app", "step", "[id].tsx");
  const task = read("components", "NowTask.tsx");
  assert.match(step, /NowTask/);
  assert.match(task, /whyShortOf/);
  assert.match(task, /canActOnStep/);
  assert.match(task, /showBasisPicker/);
  assert.match(task, /Сделай так/);
  assert.match(task, /Частая ошибка/);
  assert.equal(task.includes("Что подготовить"), false);
  assert.equal(task.includes("Сделано, идём дальше"), false);
  assert.equal(task.includes("После этого"), false);
  assert.match(task, /Приложить фото/);
  assert.match(task, /number-pad/);
  assert.match(task, /Я это сделал/);
  assert.match(task, /askPhoto/);
  assert.equal(task.includes("Сдать"), false);
  assert.equal(task.includes("Что уже сделано"), false);
  assert.equal(task.includes("где вы были"), false);
  const keyFile = read("lib", "ai-key.ts");
  assert.match(keyFile, /export const AI_KEY = "";/);
  assert.equal(keyFile.includes("tk_ai_"), false);
  assert.match(task, /closeWithProof/);
  assert.match(task, /На свой страх и риск/);
  assert.match(task, /Не согласен/);
  assert.match(task, /skipAndFlush/);
  assert.equal(task.includes("Не относится ко мне"), false);
  assert.match(task, /Подробнее/);
  assert.match(task, /closeWithProof/);
  assert.match(task, /setDepart/);
  assert.match(task, /setPassportUntil/);
  assert.match(task, /12\.06\.2026/);
  assert.equal(task.includes("ArticleCard"), false);
  assert.equal(step.includes("ArticleCard"), false);
  assert.equal(task.includes("square-outline"), false);
  assert.equal(task.includes("Зачем"), false);
  assert.equal(task.includes("Куда"), false);
  assert.equal(task.includes(">Как<") || task.includes("heading\">Как"), false);
  const more = read("app", "more", "[id].tsx");
  assert.match(more, /whyLongOf/);
  assert.match(more, /extraTips/);
  assert.match(more, /не юридическая консультация/);
  assert.equal(more.includes("Готово"), false);
  assert.equal(more.includes("{!isHead ?"), false);
  assert.match(more, /isHead \? \(/);
});

test("route is a road with four stage labels; no percent-bar recipe; no после подачи", () => {
  const pathTab = read("app", "(tabs)", "path.tsx");
  const quests = read("content", "quest.ts");
  assert.match(pathTab, /Маршрут/);
  assert.match(pathTab, /pathFor/);
  assert.match(pathTab, /главный узел — ВНЖ/);
  assert.match(pathTab, /пока недоступно/);
  assert.match(pathTab, /Сначала:/);
  assert.equal(pathTab.includes("после подачи"), false);
  assert.equal(pathTab.includes("узел этого этапа"), false);
  assert.equal(pathTab.includes("width: `${Math.round(fill * 100)}%`"), false);
  assert.match(quests, /label: "Сборы"/);
  assert.match(quests, /label: "Прилёт"/);
  assert.match(quests, /label: "ВНЖ"/);
  assert.match(quests, /label: "Основаться"/);
});

test("family subtitle is allowed; guest empty; no impersonation Готово", () => {
  const family = read("app", "(tabs)", "family.tsx");
  const member = read("app", "member", "[id].tsx");
  assert.match(family, /Кто едет/);
  assert.equal(family.includes("чужой экран открыть нельзя"), false);
  assert.equal(family.includes("setProfile"), false);
  assert.equal(family.includes("Готово"), false);
  assert.equal(member.includes("Готово"), false);
  assert.match(family, /Список подстроится сразу/);
});

test("backpack still reaches articles and uses the новое badge helper", () => {
  const backpack = read("app", "(tabs)", "backpack.tsx");
  const card = read("components", "ArticleCard.tsx");
  assert.match(backpack, /articlesByPhase/);
  assert.match(backpack, /ArticleCard/);
  assert.match(backpack, /isNew/);
  assert.match(card, /Новое/);
});

test("login, onboard, profile live locally", () => {
  const login = read("app", "login.tsx");
  const onboard = read("app", "onboard.tsx");
  const profile = read("app", "profile.tsx");
  const engine = read("lib", "marathon.ts");
  const ids = read("content", "ids.ts");
  assert.match(login, /Кто едет/);
  assert.match(login, /enter\(/);
  assert.match(onboard, /Redirect/);
  assert.equal(login.includes("пароль"), false);
  assert.match(profile, /Выйти/);
  assert.match(profile, /CITY_OPTIONS/);
  assert.match(profile, /srb.guide/);
  assert.match(engine, /guest/);
  assert.match(engine, /skipStep/);
  assert.match(ids, /PackId = "serbia"/);
});

test("guide facts about apostille, translator, criminal record still stand", () => {
  const guide = read("content", "guide.ts");
  assert.ok(guide.includes("Апостиль на российские, украинские и белорусские документы для Сербии не нужен."));
  assert.ok(guide.includes("Переводы на сербский делаются только у судебного переводчика в Сербии."));
  assert.ok(guide.includes("Справка о несудимости из другой страны для ВНЖ не нужна."));
});

test("forbidden chrome is absent from product UI", () => {
  const files = [
    read("app", "(tabs)", "index.tsx"),
    read("app", "(tabs)", "path.tsx"),
    read("app", "(tabs)", "family.tsx"),
    read("app", "step", "[id].tsx"),
    read("app", "login.tsx"),
  ].join("\n");
  assert.equal(files.includes("мини-гайд"), false);
  assert.equal(files.toLowerCase().includes("семья · сербия"), false);
  assert.equal(files.includes("чужой экран открыть нельзя"), false);
  assert.equal(files.includes("узел этого этапа"), false);
  assert.equal(files.includes("Закрыть шаг"), false);
  assert.equal(files.includes("лутбокс"), false);
  assert.equal(files.includes("стрик"), false);
});
