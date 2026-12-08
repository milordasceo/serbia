import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out =
  process.env.MARATHON_OUT ?? fs.mkdtempSync(path.join(os.tmpdir(), "marathon-"));
fs.mkdirSync(out, { recursive: true });

const tscJs = path.join(app, "node_modules", "typescript", "bin", "tsc");
const files = [
  "src/content/ids.ts",
  "src/content/quest.ts",
  "src/content/how.ts",
  "src/content/serbia-steps.ts",
  "src/content/guide.ts",
  "src/content/country.ts",
  "src/content/facts.ts",
  "src/lib/marathon.ts",
].map((file) => path.join(app, file));

const compiled = spawnSync(
  process.execPath,
  [
    tscJs,
    "--pretty",
    "false",
    "--ignoreConfig",
    "--ignoreDeprecations",
    "6.0",
    "--outDir",
    out,
    "--rootDir",
    path.join(app, "src"),
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--esModuleInterop",
    "--skipLibCheck",
    "--strict",
    "--target",
    "es2022",
    ...files,
  ],
  { cwd: app, stdio: "inherit" },
);

if (compiled.status) process.exit(compiled.status);

const require = createRequire(import.meta.url);
const questMod = require(path.join(out, "content/quest.js"));
const guideMod = require(path.join(out, "content/guide.js"));
const countryMod = require(path.join(out, "content/country.js"));
const { QUESTS, PACK, ARTICLE_PHASE, FILE_REQUIRED } = questMod;
const { articleById, ARTICLES } = guideMod;
const { countryById } = countryMod;
const factsMod = require(path.join(out, "content/facts.js"));
const { SERBIA_FACTS, pickFact } = factsMod;
const {
  completeStep,
  counts,
  depsMet,
  depsFor,
  emptyProgress,
  missingDeps,
  isLifeAnchored,
  isStageAnchored,
  isStepDone,
  matchesViewer,
  questApplies,
  setQuestStatus,
  openStage,
  parseProgress,
  loadProgress,
  LOCAL_STORE_FILE,
  questNote,
  questStatus,
  serializeProgress,
  setBasis,
  setCity,
  setQuestNote,
  checksFor,
  toggleCheck,
  setVnzh,
  showGuideTo,
  todayFor,
  pathFor,
  familyWaits,
  packetQuests,
  createSession,
  loginProgress,
  logoutProgress,
  selectProfile,
  homeFocus,
  familyStatus,
  PACK_ACHIEVEMENTS,
  isAchievementUnlocked,
  unlockedAchievements,
  apostilleRequired,
  DEMO_LOGINS,
  APP_NAME,
  ROUTE_LABEL,
  skipStep,
  isStepPassed,
  finishOnboarding,
  familyBlocker,
  canActOnStep,
  showBasisPicker,
  stageStats,
  roleOwnQuests,
  PACK_ORIGIN,
  PACK_DESTINATION,
  whyShortOf,
  briefOf,
  actingViewer,
  enterAs,
  openRoute,
  startAtFirst,
  REVIEW,
  setHousehold,
  setDepartAt,
  setPassportUntil,
  setProof,
  parseUserDate,
  visaFreeUntil,
} = require(path.join(out, "lib/marathon.js"));

function withFacts(progress) {
  return setPassportUntil(setDepartAt(progress, "2026-10-01"), "2028-01-01");
}

test("progress survives a restart through the same JSON the store writes", () => {
  assert.equal(LOCAL_STORE_FILE, "quest-status.json");
  const first = completeStep(withFacts(setCity(setBasis(emptyProgress(), "ip"), "belgrade")), QUESTS[0]);
  const noted = setQuestNote(first, QUESTS[0].id, "кабинет 3");
  const disk = serializeProgress(noted);
  const restarted = loadProgress(disk);
  assert.equal(restarted.profile, "you");
  assert.equal(restarted.basis, "ip");
  assert.equal(restarted.city, "belgrade");
  assert.equal(questStatus(restarted, QUESTS[0].id), "done");
  assert.equal(questNote(restarted, QUESTS[0].id), "кабинет 3");
  assert.equal(JSON.parse(disk).user, undefined);
});

test("local store round-trips without an account", () => {
  assert.equal(LOCAL_STORE_FILE, "quest-status.json");
  const saved = serializeProgress(
    completeStep(withFacts(emptyProgress()), QUESTS[0], "2026-09-05"),
  );
  const loaded = loadProgress(saved);
  assert.equal(loaded.profile, "you");
  assert.equal(JSON.parse(saved).profile, "you");
  assert.equal(loaded.vnzh, "collecting");
  assert.equal(loaded.basis, null);
  assert.equal(loaded.city, null);
  assert.equal(JSON.parse(saved).basis, null);
  assert.equal(JSON.parse(saved).city, null);
  assert.deepEqual(JSON.parse(saved).notes, {});
  assert.equal(loaded.quests[QUESTS[0].id], "done");
  assert.equal(JSON.parse(saved).email, undefined);
  assert.equal(JSON.parse(saved).user, undefined);
  assert.equal(loadProgress("not-json").profile, "you");
});

test("quest status is in progress store, not on content objects", () => {
  const snapshot = JSON.stringify(QUESTS);
  const first = QUESTS[0];
  assert.equal("status" in first, false);
  assert.equal("done" in first, false);
  assert.equal(questStatus(emptyProgress(), first.id), "todo");
  const progress = emptyProgress();
  const next = completeStep(withFacts(progress), first, "2026-09-05");
  assert.equal(questStatus(progress, first.id), "todo");
  assert.equal(questStatus(next, first.id), "done");
  const doing = setQuestStatus(emptyProgress(), first, "doing");
  assert.equal(questStatus(doing, first.id), "doing");
  const stuck = setQuestStatus(doing, first, "stuck");
  assert.equal(questStatus(stuck, first.id), "stuck");
  assert.equal(JSON.stringify(QUESTS), snapshot);
});

test("shipped quest module is not the article catalog", () => {
  assert.ok(Array.isArray(QUESTS));
  assert.equal(PACK.countryId, "rs");
  assert.equal(PACK.packId, "serbia");
  assert.equal(questMod.ARTICLES, undefined);
  assert.ok(Array.isArray(ARTICLES));
  assert.equal(guideMod.QUESTS, undefined);
  assert.equal(countryMod.QUESTS, undefined);
});

test("life is not anchored until submitted or later", () => {
  assert.equal(isLifeAnchored("collecting"), false);
  assert.equal(isLifeAnchored("booked"), false);
  assert.equal(isLifeAnchored("submitted"), true);
  assert.equal(isLifeAnchored("waiting"), true);
  assert.equal(isLifeAnchored("granted"), true);
  assert.equal(isLifeAnchored("card"), true);
  assert.equal(isStageAnchored("life", "collecting"), false);
  assert.equal(isStageAnchored("life", "submitted"), true);
  assert.equal(isStageAnchored("before", "collecting"), true);
});

test("path feed filters by profile and phase; family waits show who blocks whom", () => {
  const before = pathFor("you", emptyProgress(), "before");
  assert.ok(before.length > 0);
  assert.ok(before.every((quest) => quest.phase === "before" && matchesViewer(quest, "you")));
  const waits = familyWaits(emptyProgress());
  assert.ok(waits.some((wait) => wait.waiter.id === "bank" && wait.blocker.id === "beli"));
  let progress = setBasis(emptyProgress(), "ip");
  progress = completeMatching(
    progress,
    (quest) =>
      quest.phase === "before" ||
      quest.id === "heat-ask" ||
      quest.id === "rent-karton" ||
      quest.id === "airport-city" ||
      quest.id === "family-first-night" ||
      quest.id === "beli",
  );
  assert.equal(
    familyWaits(progress).some((wait) => wait.waiter.id === "bank" && wait.blocker.id === "beli"),
    false,
  );
});

test("today for dad is an action in before, not a table of contents", () => {
  const today = todayFor("you", emptyProgress());
  assert.ok(today.length > 0);
  assert.equal(today[0].phase, "before");
  assert.ok(today.every((quest) => matchesViewer(quest, "you")));
  assert.ok("why" in today[0] && "person" in today[0] && "phase" in today[0]);
  assert.notEqual(today[0].id, "pack");
});

test("child copy is short and not legal", () => {
  const banned = /внж|боравак|апостиль|пошлин|еуправа|несудимост|изъяв|confirmation|privremeni|депозит|комисси/i;
  const child = QUESTS.filter((quest) => quest.person === "child");
  assert.ok(child.length >= 4 && child.length <= 8, String(child.length));
  for (const quest of child) {
    assert.ok(quest.title.length <= 40, quest.title);
    assert.ok(quest.why.length <= 80, quest.why);
    assert.equal(banned.test(`${quest.title} ${quest.why} ${quest.steps.join(" ")} ${quest.whyLong}`), false, quest.id);
  }
  assert.equal(showGuideTo("you"), true);
  assert.equal(showGuideTo("guest"), true);
});

test("child steps are not bank, karton, or VNZh bosses", () => {
  const forbidden = new Set(["bank", "beli", "basis", "file-vnzh", "grant-vnzh", "insure"]);
  const child = QUESTS.filter((quest) => quest.person === "child");
  assert.ok(child.length >= 4);
  assert.ok(child.every((quest) => !forbidden.has(quest.id)));
  assert.ok(child.every((quest) => quest.boss === undefined));
});

test("solo and a couple share the adult route; a child adds child steps", () => {
  const beli = QUESTS.find((quest) => quest.id === "beli");
  const photo = QUESTS.find((quest) => quest.id === "photo-ivan");
  const pack = QUESTS.find((quest) => quest.id === "pack-ivan");
  assert.equal(beli?.person, "you");
  assert.equal(photo?.person, "child");
  assert.equal(questApplies(pack, emptyProgress()), false);
  assert.equal(questApplies(pack, setHousehold(emptyProgress(), "couple")), false);
  assert.equal(questApplies(pack, setHousehold(emptyProgress(), "child")), true);
  const soloIds = pathFor("you", emptyProgress()).map((quest) => quest.id);
  const coupleIds = pathFor("you", setHousehold(emptyProgress(), "couple")).map((quest) => quest.id);
  assert.deepEqual(soloIds, coupleIds);
  assert.equal(soloIds.includes("pack-ivan"), false);
  assert.equal(
    pathFor("you", setHousehold(emptyProgress(), "child")).some((quest) => quest.id === "pack-ivan"),
    true,
  );
});

test("guide articles bind to the right phase", () => {
  assert.equal(ARTICLE_PHASE.pack, "before");
  assert.equal(ARTICLE_PHASE.visarun, "before");
  assert.equal(ARTICLE_PHASE["first-days"], "arrival");
  assert.equal(ARTICLE_PHASE["beli-karton"], "arrival");
  assert.equal(ARTICLE_PHASE.rent, "arrival");
  assert.equal(ARTICLE_PHASE.banks, "arrival");
  assert.equal(ARTICLE_PHASE.vnzh, "residence");
  assert.equal(ARTICLE_PHASE["vnzh-ip"], "residence");
  assert.equal(ARTICLE_PHASE.family, "residence");
  assert.equal(ARTICLE_PHASE.insurance, "residence");
  assert.equal(ARTICLE_PHASE.daily, "life");
  assert.equal(ARTICLE_PHASE["school-life"], "life");
  assert.equal(ARTICLE_PHASE["shops-cash"], "life");
  for (const quest of QUESTS) {
    if (!quest.articleId || ARTICLE_PHASE[quest.articleId] === undefined) continue;
    assert.equal(quest.phase, ARTICLE_PHASE[quest.articleId], `${quest.id} → ${quest.articleId}`);
  }
});

test("every quest has articleId pointer, dependsOn ids, and steps", () => {
  const ids = new Set(QUESTS.map((quest) => quest.id));
  const seen = new Set();
  for (const quest of QUESTS) {
    assert.ok(Array.isArray(quest.dependsOn), quest.id);
    assert.ok(Array.isArray(quest.steps) && quest.steps.length > 0, quest.id);
    for (const dep of quest.dependsOn) {
      assert.notEqual(dep, quest.id, quest.id);
      assert.ok(ids.has(dep), `${quest.id} depends on missing ${dep}`);
      assert.ok(seen.has(dep), `${quest.id} listed before ${dep}`);
    }
    seen.add(quest.id);
    if (quest.articleId) {
      const card = articleById(quest.articleId) ?? countryById(quest.articleId);
      assert.ok(card, `${quest.id} → ${quest.articleId}`);
    }
  }
});

test("bank stays locked until beli is done", () => {
  const bank = QUESTS.find((quest) => quest.id === "bank");
  const beli = QUESTS.find((quest) => quest.id === "beli");
  assert.ok(bank);
  assert.ok(beli);
  const empty = emptyProgress();
  assert.equal(depsMet(bank, empty), false);
  assert.equal(isStepDone(completeStep(empty, beli, "2026-09-05"), "beli"), false);
  let progress = completeMatching(
    empty,
    (quest) =>
      quest.phase === "before" ||
      quest.id === "heat-ask" ||
      quest.id === "rent-karton" ||
      quest.id === "airport-city" ||
      quest.id === "family-first-night" ||
      quest.id === "beli",
  );
  assert.ok(isStepDone(progress, "beli"));
  assert.equal(depsMet(bank, progress), true);
  assert.ok(todayFor("you", progress).some((quest) => quest.id === "bank"));
});

test("completing all before steps opens arrival", () => {
  const progress = completeMatching(emptyProgress(), (item) => item.phase === "before");
  assert.equal(openStage(progress, "you"), "arrival");
  assert.equal(todayFor("you", progress)[0]?.phase, "arrival");
});

test("a child's bag keeps Сборы open; solo packing opens Прилёт", () => {
  const withChild = completeMatching(
    setHousehold(emptyProgress(), "child"),
    (quest) => quest.phase === "before" && quest.person !== "child",
  );
  assert.equal(openStage(withChild, "you"), "before");
  assert.equal(homeFocus("you", withChild).current?.id, "pack-ivan");
  const solo = completeMatching(emptyProgress(), (quest) => quest.phase === "before");
  assert.equal(openStage(solo, "you"), "arrival");
  assert.equal(pathFor("you", solo, "before").some((quest) => quest.person === "child"), false);
  const stats = stageStats(solo, "before", "you");
  assert.equal(stats.done, stats.total);
});

function prove(progress) {
  let next = withFacts(progress);
  const note = "Проверено: шаг сделан, документ на руках.";
  for (const quest of QUESTS) {
    if (quest.id === "family-depart-date" || quest.id === "pack-passports" || quest.id === "basis") continue;
    next = setQuestNote(next, quest.id, note);
    next = setProof(next, quest.id, { note, model: "test", reason: "тест" });
  }
  return next;
}

function completeMatching(progress, pred) {
  progress = prove(progress);
  let moved = true;
  while (moved) {
    moved = false;
    for (const quest of QUESTS) {
      if (!pred(quest) || isStepPassed(progress, quest.id)) continue;
      const next = completeStep(progress, quest, "2026-09-05");
      if (isStepPassed(next, quest.id)) {
        progress = next;
        moved = true;
      }
    }
  }
  return progress;
}

function completeInOrder(untilId) {
  let progress = setBasis(emptyProgress(), "ip");
  progress = completeMatching(progress, (quest) => quest.id !== untilId);
  return completeStep(progress, QUESTS.find((quest) => quest.id === untilId), "2026-09-05");
}

test("checklist checks persist on a quest and do not live in content", () => {
  const quest = QUESTS[0];
  assert.ok(quest.steps.length > 0);
  const once = toggleCheck(emptyProgress(), quest, 0);
  assert.deepEqual(checksFor(once, quest)[0], true);
  const json = JSON.parse(serializeProgress(once));
  assert.equal(json.checks[quest.id][0], true);
  const back = toggleCheck(once, quest, 0);
  assert.equal(back.checks[quest.id], undefined);
  assert.equal("checks" in quest, false);
});

test("quest notes live in the store, not in content", () => {
  const id = QUESTS[0].id;
  const noted = setQuestNote(emptyProgress(), id, "  кабинет 12  ");
  assert.equal(questNote(noted, id), "кабинет 12");
  assert.equal(JSON.parse(serializeProgress(noted)).notes[id], "кабинет 12");
  assert.equal(setQuestNote(noted, id, "   ").notes[id], undefined);
  assert.equal(setQuestNote(emptyProgress(), "nope", "x").notes.nope, undefined);
  assert.equal("notes" in QUESTS[0], false);
});

test("city is belgrade, novi-sad or other; Novi Sad skips Belgrade buses", () => {
  const bus = QUESTS.find((quest) => quest.id === "bus-free");
  assert.ok(bus);
  assert.equal(setCity(emptyProgress(), "belgrade").city, "belgrade");
  assert.equal(questApplies(bus, setCity(emptyProgress(), "belgrade")), true);
  assert.equal(questApplies(bus, setCity(emptyProgress(), "novi-sad")), false);
  assert.equal(questApplies(bus, setCity(emptyProgress(), "other")), false);
  assert.equal(questApplies(bus, emptyProgress()), true);
});

test("VNZh packet skips IP on a family basis and child docs unless a child travels", () => {
  const ipPacket = packetQuests(setBasis(emptyProgress(), "ip")).map((quest) => quest.id);
  const familyPacket = packetQuests(setBasis(emptyProgress(), "family")).map((quest) => quest.id);
  const withChild = packetQuests(
    setBasis(setHousehold(emptyProgress(), "child"), "family"),
  ).map((quest) => quest.id);
  assert.ok(ipPacket.includes("ip-open"));
  assert.equal(ipPacket.includes("photo-ivan"), false);
  assert.equal(familyPacket.includes("ip-open"), false);
  assert.equal(familyPacket.includes("photo-ivan"), false);
  assert.ok(familyPacket.includes("beli"));
  assert.ok(withChild.includes("photo-ivan"));
  assert.ok(withChild.includes("family-ivan"));
  assert.equal(withChild.includes("ip-open"), false);
});

test("after the applicable packet is complete, submitted is accepted and life is anchored", () => {
  const ready = completeInOrder("euprava");
  for (const quest of packetQuests(ready)) {
    assert.ok(isStepDone(ready, quest.id), quest.id);
  }
  const submitted = setVnzh(ready, "submitted");
  assert.equal(submitted.vnzh, "submitted");
  assert.equal(isLifeAnchored(submitted.vnzh), true);
  assert.equal(setVnzh(emptyProgress(), "submitted").vnzh, "collecting");
  assert.equal(setVnzh(emptyProgress(), "granted").vnzh, "collecting");
  assert.equal(setVnzh(emptyProgress(), "booked").vnzh, "booked");
});

test("VNZh basis is ip, family or other and family skips IP", () => {
  const file = QUESTS.find((quest) => quest.id === "file-vnzh");
  const basis = QUESTS.find((quest) => quest.id === "basis");
  assert.ok(file);
  assert.ok(basis);
  assert.equal(questStatus(completeStep(emptyProgress(), basis), "basis"), "todo");
  const withIp = setBasis(emptyProgress(), "ip");
  assert.equal(withIp.basis, "ip");
  assert.ok(depsFor(file, withIp).includes("ip-open"));
  const family = setBasis(emptyProgress(), "family");
  assert.equal(family.basis, "family");
  assert.equal(depsFor(file, family).includes("ip-open"), false);
  assert.equal(questApplies(QUESTS.find((quest) => quest.id === "ip-open"), family), false);
});

test("cannot file VNZh without photos, same-address karton, and packet", () => {
  const file = QUESTS.find((quest) => quest.id === "file-vnzh");
  assert.ok(file);
  for (const id of FILE_REQUIRED) {
    assert.ok(file.dependsOn.includes(id), id);
  }
  assert.ok(file.dependsOn.includes("photo-dad"));
  assert.ok(file.dependsOn.includes("photo-ivan"));
  assert.ok(file.dependsOn.includes("beli"));
  assert.ok(file.dependsOn.includes("family-ivan"));
  assert.equal(depsMet(file, emptyProgress()), false);
  assert.equal(setVnzh(emptyProgress(), "submitted").vnzh, "collecting");
  assert.equal(setVnzh(emptyProgress(), "granted").vnzh, "collecting");
  assert.equal(setVnzh(emptyProgress(), "booked").vnzh, "booked");
  for (const skip of ["photo-ivan", "beli", "family-ivan"]) {
    const skipSet = new Set([skip, "file-vnzh", "grant-vnzh"]);
    let progress = setHousehold(setBasis(emptyProgress(), "ip"), "child");
    let moved = true;
    while (moved) {
      moved = false;
      for (const quest of QUESTS) {
        if (skipSet.has(quest.id) || isStepDone(progress, quest.id)) continue;
        const next = completeStep(progress, quest, "2026-09-05");
        if (isStepDone(next, quest.id)) {
          progress = next;
          moved = true;
        }
      }
    }
    assert.equal(depsMet(file, progress), false, skip);
    assert.equal(isStepDone(completeStep(progress, file, "2026-09-05"), "file-vnzh"), false, skip);
    assert.ok(missingDeps(file, progress).some((quest) => quest.id === skip), skip);
    assert.equal(
      todayFor("you", progress).some((quest) => quest.id === "file-vnzh"),
      false,
      skip,
    );
  }
});

test("file boss sets vnzh submitted and anchors life", () => {
  const progress = completeInOrder("file-vnzh");
  assert.equal(progress.vnzh, "submitted");
  assert.equal(isLifeAnchored(progress.vnzh), true);
  assert.equal(questStatus(progress, "file-vnzh"), "done");
});

test("grant boss also marks file and sets card", () => {
  const progress = completeInOrder("grant-vnzh");
  assert.equal(progress.vnzh, "card");
  assert.equal(questStatus(progress, "file-vnzh"), "done");
  assert.equal(isLifeAnchored(progress.vnzh), true);
});

test("residence without file keeps life unanchored and stage on residence", () => {
  const progress = completeMatching(
    setBasis(emptyProgress(), "ip"),
    (item) => item.boss !== "file" && item.boss !== "grant",
  );
  assert.equal(progress.vnzh, "collecting");
  assert.equal(isLifeAnchored(progress.vnzh), false);
  assert.equal(openStage(progress, "you"), "residence");
  assert.equal(todayFor("you", progress)[0]?.id, "file-vnzh");
});

test("setVnzh card completes both bosses", () => {
  const ready = completeInOrder("euprava");
  const progress = setVnzh(ready, "card");
  assert.equal(progress.vnzh, "card");
  assert.equal(questStatus(progress, "file-vnzh"), "done");
  assert.equal(questStatus(progress, "grant-vnzh"), "done");
  assert.equal(isStageAnchored("life", progress.vnzh), true);
});

test("setVnzh granted is approval without the card quest", () => {
  const progress = setVnzh(completeInOrder("euprava"), "granted");
  assert.equal(progress.vnzh, "granted");
  assert.equal(questStatus(progress, "file-vnzh"), "done");
  assert.equal(questStatus(progress, "grant-vnzh"), "todo");
});

test("setVnzh collecting clears bosses and unanchors life", () => {
  const granted = setVnzh(completeInOrder("euprava"), "card");
  const reset = setVnzh(granted, "collecting");
  assert.equal(reset.vnzh, "collecting");
  assert.equal(questStatus(reset, "file-vnzh"), "todo");
  assert.equal(isLifeAnchored(reset.vnzh), false);
});

test("parseProgress ignores junk and maps an old family save onto one traveler", () => {
  const parsed = parseProgress({
    profile: "papa",
    vnzh: "filed",
    done: { "words-3": "2026-09-01", nope: "x", "pack-docs": 1 },
  });
  assert.equal(parsed.profile, "you");
  assert.equal(parsed.household, "solo");
  assert.equal(parseProgress({ role: "lena" }).profile, "you");
  assert.equal(parseProgress({ household: "child" }).household, "child");
  assert.equal(parseProgress({ household: "couple" }).household, "couple");
  assert.equal(parseProgress({ quests: { "words-3": "stuck" } }).quests["words-3"], "stuck");
  assert.equal(parsed.vnzh, "submitted");
  assert.equal(parseProgress({ vnzh: "none" }).vnzh, "collecting");
  assert.equal(parseProgress({ vnzh: "waiting" }).vnzh, "waiting");
  assert.equal(questStatus(parsed, "words-3"), "todo");
  assert.equal(questStatus(parsed, "nope"), "todo");
  assert.equal(questStatus(parsed, "pack-docs"), "todo");
});

test("with a child, the first arrival step can be the three phrases", () => {
  const progress = completeMatching(
    setHousehold(emptyProgress(), "child"),
    (item) => item.phase === "before",
  );
  const today = todayFor("you", progress);
  assert.equal(today[0]?.id, "words-3");
  assert.equal(today[0]?.person, "child");
});

test("catalog is a short route, not a hundred scraped steps", () => {
  const you = QUESTS.filter((quest) => quest.person === "you");
  const child = QUESTS.filter((quest) => quest.person === "child");
  const group = QUESTS.filter((quest) => quest.person === "group");
  assert.ok(QUESTS.length >= 24 && QUESTS.length <= 40, String(QUESTS.length));
  assert.ok(you.length >= 20 && you.length <= 30, String(you.length));
  assert.ok(child.length >= 4 && child.length <= 8, String(child.length));
  assert.equal(group.length, 0);
});

test("counts move when a step is closed", () => {
  const base = withFacts(emptyProgress());
  const before = counts(base);
  const after = counts(completeStep(base, QUESTS[0], "2026-09-05"));
  assert.equal(after.done, before.done + 1);
  assert.equal(after.total, before.total);
  assert.ok(after.total >= 24 && after.total <= 40);
});

test("there are no family passwords; household is one tap", () => {
  assert.equal(APP_NAME, "Relocant");
  assert.equal(ROUTE_LABEL, "Россия → Сербия");
  assert.equal(PACK_ORIGIN, "RU");
  assert.equal(PACK_DESTINATION, "RS");
  assert.equal(PACK.packId, "serbia");
  assert.deepEqual(DEMO_LOGINS, []);
  assert.equal(createSession("papa", "serbia"), null);
  const solo = enterAs(emptyProgress(), "solo");
  assert.equal(solo.session, "you");
  assert.equal(solo.profile, "you");
  assert.equal(solo.household, "solo");
  assert.equal(solo.onboarded, true);
  assert.equal(solo.familyOn, false);
  assert.equal(familyStatus(solo).length, 0);
  const couple = enterAs(emptyProgress(), "couple");
  assert.equal(couple.household, "couple");
  assert.equal(familyStatus(couple).length, 1);
  assert.equal(familyStatus(couple)[0].label, "Вдвоём");
  assert.equal(familyStatus(couple)[0].you, true);
  const withChild = enterAs(emptyProgress(), "child");
  assert.equal(familyStatus(withChild)[0].label, "С ребёнком");
  const guest = loginProgress(emptyProgress(), "anna", "secret");
  assert.equal(guest.session, "guest");
  assert.equal(actingViewer(guest.session), "you");
  assert.equal(guest.familyOn, false);
  assert.equal(familyStatus(guest).length, 0);
  assert.equal(loginProgress(emptyProgress(), "", "serbia"), null);
  assert.equal(loadProgress(serializeProgress(withChild)).household, "child");
  assert.equal(logoutProgress(solo).session, null);
});

test("homeFocus returns at most one current step plus a distinct next", () => {
  const focus = homeFocus("you", emptyProgress());
  assert.ok(focus.current);
  assert.notEqual(focus.current.id, focus.next?.id);
  const ids = [focus.current.id, focus.next?.id].filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(matchesViewer(focus.current, "you"));
  if (focus.next) assert.ok(matchesViewer(focus.next, "you"));
});

test("homeFocus next is the task that becomes current after this one is closed", () => {
  let progress = prove(
    openRoute(emptyProgress(), { place: "home", household: "child", city: "belgrade" }),
  );
  let sawPassports = false;
  for (let guard = 0; guard < QUESTS.length + 2; guard++) {
    const focus = homeFocus("you", progress);
    if (!focus.current) {
      assert.equal(focus.next, null);
      assert.equal(sawPassports, true);
      return;
    }
    if (focus.current.id === "pack-passports") sawPassports = true;
    const ready = focus.current.id === "basis" ? setBasis(progress, "ip") : progress;
    const closed = completeStep(ready, focus.current);
    assert.equal(isStepPassed(closed, focus.current.id), true, focus.current.id);
    const after = homeFocus("you", closed);
    assert.equal(focus.next?.id ?? null, after.current?.id ?? null, focus.current.id);
    progress = closed;
  }
  assert.fail("route did not finish");
});

test("completeStep on the current step changes what Home would show next", () => {
  const base = withFacts(emptyProgress());
  const before = homeFocus("you", base);
  assert.ok(before.current);
  const progress = completeStep(base, before.current);
  const after = homeFocus("you", progress);
  assert.notEqual(after.current?.id ?? null, before.current.id);
  if (before.next && after.current) {
    assert.ok(after.current.id === before.next.id || after.current.id !== before.current.id);
  }
});

test("household status is one shared route, not three logins", () => {
  const couple = enterAs(emptyProgress(), "couple");
  const rows = familyStatus(couple);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, "you");
  assert.equal(rows[0].you, true);
  assert.ok(rows[0].nextStep);
  assert.equal(rows[0].nextStep.person, "you");
  const switched = setHousehold(couple, "child");
  assert.equal(familyStatus(switched)[0].label, "С ребёнком");
  assert.equal(questApplies(QUESTS.find((quest) => quest.id === "school-find"), switched), true);
  assert.equal(questApplies(QUESTS.find((quest) => quest.id === "school-find"), couple), false);
});

test("pack achievements are 8-12 milestones, not per-checkbox quest steps", () => {
  assert.ok(PACK_ACHIEVEMENTS.length >= 8);
  assert.ok(PACK_ACHIEVEMENTS.length <= 12);
  const questIds = new Set(QUESTS.map((quest) => quest.id));
  const checkboxes = new Set(QUESTS.flatMap((quest) => quest.steps));
  for (const item of PACK_ACHIEVEMENTS) {
    assert.equal(questIds.has(item.id), false, item.id);
    assert.equal(checkboxes.has(item.id), false, item.id);
  }
  assert.equal(isAchievementUnlocked(emptyProgress(), "packed"), false);
  const packed = completeMatching(
    emptyProgress(),
    (quest) => quest.id === "pack-passports" || quest.id === "pack-docs",
  );
  assert.equal(isAchievementUnlocked(packed, "packed"), true);
  assert.ok(unlockedAchievements(packed).includes("packed"));
  assert.equal(unlockedAchievements(emptyProgress()).includes("packed"), false);
});

test("adult quests have where or detail; ivan has no legal detail", () => {
  for (const quest of QUESTS) {
    assert.ok(quest.whyLong && quest.whyLong.length > 0, quest.id);
    if (quest.person === "child") {
      assert.equal(/внж|ип|апостиль|пошлин/i.test(quest.whyLong), false, quest.id);
    }
  }
});

test("basis picker is visible when depsMet; completeStep no-ops until setBasis", () => {
  const basis = QUESTS.find((quest) => quest.id === "basis");
  assert.ok(basis);
  const empty = emptyProgress();
  assert.equal(depsMet(basis, empty), true);
  assert.equal(showBasisPicker(basis, empty, "you"), true);
  assert.equal(showBasisPicker(basis, setHousehold(empty, "child"), "you"), true);
  assert.equal(canActOnStep(basis, empty), false);
  const blocked = completeStep(empty, basis);
  assert.equal(questStatus(blocked, "basis"), "todo");
  const chosen = setBasis(empty, "ip");
  assert.equal(canActOnStep(basis, chosen), true);
  assert.equal(showBasisPicker(basis, chosen, "you"), true);
  const done = completeStep(chosen, basis);
  assert.equal(questStatus(done, "basis"), "done");
  assert.equal(isStepPassed(done, "basis"), true);
});

test("skip advances the queue like done; Готово ignores unchecked actions", () => {
  const before = homeFocus("you", emptyProgress());
  assert.ok(before.current);
  const checks = checksFor(emptyProgress(), before.current);
  assert.ok(checks.every((flag) => flag === false));
  const skipped = skipStep(emptyProgress(), before.current);
  assert.equal(isStepPassed(skipped, before.current.id), true);
  assert.equal(isStepDone(skipped, before.current.id), false);
  const afterSkip = homeFocus("you", skipped);
  assert.notEqual(afterSkip.current?.id ?? null, before.current.id);
  const base = withFacts(emptyProgress());
  const open = homeFocus("you", base);
  const done = completeStep(base, open.current);
  assert.equal(isStepDone(done, open.current.id), true);
  assert.notEqual(homeFocus("you", done).current?.id ?? null, before.current.id);
});

test("guest family stays off; choosing a household is the route", () => {
  const guest = finishOnboarding(loginProgress(emptyProgress(), "x", "y"), true);
  assert.equal(guest.onboarded, true);
  assert.equal(guest.familyOn, false);
  assert.equal(familyStatus(guest).length, 0);
  const withChild = enterAs(emptyProgress(), "child");
  assert.equal(withChild.familyOn, true);
  assert.equal(familyStatus(withChild).length, 1);
  const alone = setHousehold(withChild, "solo");
  assert.equal(alone.household, "solo");
  assert.equal(alone.familyOn, false);
  assert.equal(questApplies(QUESTS.find((quest) => quest.id === "pack-ivan"), alone), false);
});

test("role step counts sit in the pack bands; child copy has no legal sheet", () => {
  const you = roleOwnQuests("you");
  const child = roleOwnQuests("child");
  const group = roleOwnQuests("group");
  assert.ok(you.length >= 20 && you.length <= 30, String(you.length));
  assert.ok(child.length >= 4 && child.length <= 8, String(child.length));
  assert.equal(group.length, 0);
  const ban = /основание внж|апостиль|доверенност|ип/i;
  for (const quest of child) {
    assert.equal(ban.test(`${quest.title} ${whyShortOf(quest)} ${quest.why}`), false, quest.id);
  }
});

test("life stays unanchored at collecting/booked; stage-4 is not «после подачи»", () => {
  assert.equal(isLifeAnchored("collecting"), false);
  assert.equal(isLifeAnchored("booked"), false);
  assert.equal(isLifeAnchored("submitted"), true);
  const life = questMod.STAGES.find((item) => item.id === "life");
  assert.equal(life.label, "Основаться");
  assert.equal(/после подачи/i.test(life.hint), false);
  assert.equal(questMod.STAGES.find((item) => item.id === "before").label, "Сборы");
  assert.equal(questMod.STAGES.find((item) => item.id === "residence").label, "ВНЖ");
});

test("boot facts are many and pickFact returns one of them", () => {
  assert.ok(SERBIA_FACTS.length >= 20);
  assert.ok(SERBIA_FACTS.every((item) => typeof item === "string" && item.length > 20));
  const a = pickFact(0);
  const b = pickFact(1);
  assert.equal(SERBIA_FACTS.includes(a), true);
  assert.equal(SERBIA_FACTS.includes(b), true);
  assert.equal(a, SERBIA_FACTS[0]);
  assert.notEqual(a, b);
});

test("serbia pack is a short two-layer route", () => {
  const headings = [
    "Зачем это",
    "Что подготовить до начала",
    "Пошагово",
    "Сколько занимает",
    "Частые ошибки",
    "Что будет считаться «готово»",
  ];
  assert.ok(QUESTS.length >= 24 && QUESTS.length <= 40, String(QUESTS.length));
  const titles = new Set();
  const phase = { before: 0, arrival: 0, residence: 0, life: 0 };
  const person = { you: 0, group: 0, child: 0 };
  for (const quest of QUESTS) {
    assert.ok(quest.whyShort && quest.whyShort.length > 0, quest.id);
    assert.ok(quest.whyLong && quest.whyLong.length > 0, quest.id);
    assert.ok(Array.isArray(quest.actions) && quest.actions.length >= 2, quest.id);
    assert.ok(quest.actions.every((item) => item.label), quest.id);
    for (const heading of headings) assert.ok(quest.whyLong.includes(heading), `${quest.id} ${heading}`);
    assert.ok(quest.extraTips.length >= 2 && quest.extraTips.length <= 5, quest.id);
    assert.ok(["15min", "1h", "halfday", "multiday"].includes(quest.effort), quest.id);
    assert.ok(quest.whyLong.length >= 80 && quest.whyLong.length <= 1200, `${quest.id} ${quest.whyLong.length}`);
    assert.equal(titles.has(quest.title), false, quest.title);
    titles.add(quest.title);
    phase[quest.phase] += 1;
    person[quest.person] += 1;
  }
  assert.ok(phase.before >= 8 && phase.before <= 12, String(phase.before));
  assert.ok(phase.arrival >= 6 && phase.arrival <= 10, String(phase.arrival));
  assert.ok(phase.residence >= 8 && phase.residence <= 12, String(phase.residence));
  assert.ok(phase.life >= 4 && phase.life <= 8, String(phase.life));
  assert.ok(person.you >= 20 && person.you <= 30, String(person.you));
  assert.equal(person.group, 0);
  assert.ok(person.child >= 4 && person.child <= 8, String(person.child));
  const file = QUESTS.find((quest) => quest.id === "file-vnzh");
  assert.ok(file);
  assert.equal(depsMet(file, emptyProgress()), false);
  assert.equal(isStepDone(completeStep(emptyProgress(), file), "file-vnzh"), false);
  const focus = homeFocus("you", emptyProgress());
  assert.ok(focus.current);
  assert.notEqual(focus.current.id, focus.next?.id);
});

test("an older save opens on the first step and keeps who is travelling", () => {
  const folder = QUESTS.find((quest) => quest.id === "pack-docs");
  const old = completeStep(withFacts(setCity({ ...emptyProgress(), review: "1.1.6" }, "belgrade")), folder);
  const fresh = startAtFirst(old);
  assert.equal(fresh.review, REVIEW);
  assert.equal(questStatus(fresh, "pack-docs"), "todo");
  assert.equal(fresh.departAt, null);
  assert.equal(fresh.city, "belgrade");
  const kept = startAtFirst(completeStep(withFacts(fresh), QUESTS[0]));
  assert.equal(questStatus(kept, QUESTS[0].id), "done");
});

test("apostille is not a required quest", () => {
  assert.equal(apostilleRequired(), false);
  assert.equal(
    QUESTS.some((quest) => quest.id.includes("apostil") || quest.id === "apostille"),
    false,
  );
  assert.ok(QUESTS.some((quest) => /Апостиль не нужен/i.test(quest.why)));
});

test("departure and passport are dates, and Готово does nothing until they cover the 30 days", () => {
  const date = QUESTS.find((quest) => quest.id === "family-depart-date");
  const pass = QUESTS.find((quest) => quest.id === "pack-passports");
  assert.equal(canActOnStep(date, emptyProgress()), false);
  assert.equal(questStatus(completeStep(emptyProgress(), date), date.id), "todo");
  const dated = setDepartAt(emptyProgress(), "12.06.2026");
  assert.equal(dated.departAt, "2026-06-12");
  assert.equal(visaFreeUntil(dated.departAt), "2026-07-12");
  assert.equal(canActOnStep(date, dated), true);
  assert.equal(questStatus(completeStep(dated, date), date.id), "done");
  const short = setPassportUntil(dated, "20.06.2026");
  assert.equal(canActOnStep(date, short), false);
  assert.equal(canActOnStep(pass, short), false);
  assert.equal(questStatus(completeStep(short, pass), pass.id), "todo");
  const covered = setPassportUntil(dated, "01.01.2028");
  assert.equal(canActOnStep(pass, covered), true);
  assert.equal(questStatus(completeStep(covered, pass), pass.id), "done");
  assert.equal(parseUserDate("31.02.2026"), null);
  assert.equal(loadProgress(serializeProgress(covered)).passportUntil, "2028-01-01");
  const mashed = parseProgress({ place: "home", quests: { "family-depart-date": "done", "pack-passports": "done" } });
  assert.equal(questStatus(mashed, "family-depart-date"), "todo");
  assert.equal(questStatus(mashed, "pack-passports"), "todo");
  const already = parseProgress({ place: "there", quests: { "family-depart-date": "skipped" } });
  assert.equal(questStatus(already, "family-depart-date"), "skipped");
  const open = QUESTS.find((quest) => quest.dependsOn.length === 0 && quest.id !== "family-depart-date" && quest.id !== "pack-passports" && quest.id !== "basis");
  assert.ok(open);
  assert.equal(questStatus(completeStep(emptyProgress(), open), open.id), "todo");
  const note = "Сходил и забрал бумагу, она лежит в папке.";
  const told = setQuestNote(emptyProgress(), open.id, note);
  assert.equal(questStatus(completeStep(told, open), open.id), "todo");
  const proven = setProof(told, open.id, { note, model: "test", reason: "похоже на дело" });
  assert.equal(questStatus(completeStep(proven, open), open.id), "done");
  const changed = setQuestNote(proven, open.id, "Другой рассказ, уже не про этот шаг.");
  assert.equal(canActOnStep(open, changed), false);
  const mashedStep = parseProgress({ place: "home", quests: { [open.id]: "done" } });
  assert.equal(questStatus(mashedStep, open.id), "todo");
  assert.equal(skipStep(emptyProgress(), date) === emptyProgress() ? false : isStepPassed(skipStep(emptyProgress(), date), date.id), true);
});

test("opening answers set the route: still home stays in packing, already there skips it", () => {
  const home = openRoute(emptyProgress(), { place: "home", household: "solo", city: "belgrade" });
  assert.equal(home.place, "home");
  assert.equal(home.city, "belgrade");
  assert.equal(home.onboarded, true);
  assert.equal(openStage(home, "you"), "before");
  assert.equal(isStepPassed(home, "family-depart-date"), false);
  const there = openRoute(emptyProgress(), { place: "there", household: "child", city: "novi-sad" });
  assert.equal(there.place, "there");
  assert.equal(there.household, "child");
  assert.equal(openStage(there, "you"), "arrival");
  assert.equal(isStepPassed(there, "family-depart-date"), true);
  assert.equal(isStepPassed(there, "pack-ivan"), true);
  assert.equal(parseProgress({ onboarded: true, session: "you" }).place, null);
});

test("every step has a visible brief: prep, time, mistake, done", () => {
  for (const quest of QUESTS) {
    const brief = briefOf(quest);
    assert.ok(brief.prep.length > 0, quest.id);
    assert.ok(brief.time.length > 0, quest.id);
    assert.ok(brief.mistake.length > 0, quest.id);
    assert.ok(brief.done.length > 0, quest.id);
  }
});

test("action labels are complete bullets, not sliced prefixes of whyLong steps", () => {
  for (const quest of QUESTS) {
    const numbered = [...quest.whyLong.matchAll(/^\d+\.\s+(.+)$/gm)].map((match) => match[1]);
    assert.ok(quest.actions.length >= 2, quest.id);
    for (const action of quest.actions) {
      assert.ok(action.label.length >= 8, `${quest.id} ${action.id}`);
      assert.match(action.label, /\S$/);
      for (const step of numbered) {
        assert.equal(
          step.startsWith(action.label) && action.label !== step,
          false,
          `${quest.id} truncated «${action.label}» of «${step}»`,
        );
      }
    }
  }
});

test("whyLong has no repeated paragraph and no padded legal footer", () => {
  for (const quest of QUESTS) {
    const paras = quest.whyLong
      .split(/\n\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    const seen = new Set();
    for (const para of paras) {
      assert.equal(seen.has(para), false, `${quest.id} duplicate para`);
      seen.add(para);
    }
    const legal = quest.whyLong.match(/Правила меняются/g) ?? [];
    assert.ok(legal.length <= 1, `${quest.id} legal x${legal.length}`);
    assert.equal((quest.whyLong.match(/Это не юридическая консультация/g) ?? []).length, 0, quest.id);
  }
});

test("homeFocus and todayFor never return life until vnzh is submitted", () => {
  const collecting = completeMatching(
    emptyProgress(),
    (quest) => quest.phase !== "life" && quest.id !== "file-vnzh" && quest.id !== "grant-vnzh",
  );
  assert.equal(isLifeAnchored(collecting.vnzh), false);
  for (const viewer of ["you", "you", "child"]) {
    const focus = homeFocus(viewer, collecting);
    assert.notEqual(focus.current?.phase, "life", `${viewer} ${focus.current?.id}`);
    assert.notEqual(focus.next?.phase, "life", `${viewer} ${focus.next?.id}`);
    assert.equal(
      todayFor(viewer, collecting).some((quest) => quest.phase === "life"),
      false,
      viewer,
    );
  }
  assert.notEqual(homeFocus("child", collecting).current?.id, "signs-cyr");

  const filed = completeMatching(setBasis(emptyProgress(), "ip"), (quest) => quest.phase !== "life");
  assert.equal(isLifeAnchored(filed.vnzh), true);
  const ivanLife = homeFocus("child", filed);
  assert.equal(ivanLife.current?.phase, "life", ivanLife.current?.id);
});
