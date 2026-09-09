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
  actingViewer,
} = require(path.join(out, "lib/marathon.js"));

test("progress survives a restart through the same JSON the store writes", () => {
  assert.equal(LOCAL_STORE_FILE, "quest-status.json");
  const first = completeStep(setCity(setBasis(emptyProgress(), "ip"), "belgrade"), QUESTS[0]);
  const noted = setQuestNote(first, QUESTS[0].id, "кабинет 3");
  const disk = serializeProgress(noted);
  const restarted = loadProgress(disk);
  assert.equal(restarted.profile, "dad");
  assert.equal(restarted.basis, "ip");
  assert.equal(restarted.city, "belgrade");
  assert.equal(questStatus(restarted, QUESTS[0].id), "done");
  assert.equal(questNote(restarted, QUESTS[0].id), "кабинет 3");
  assert.equal(JSON.parse(disk).user, undefined);
});

test("local store round-trips without an account", () => {
  assert.equal(LOCAL_STORE_FILE, "quest-status.json");
  const saved = serializeProgress(
    completeStep(emptyProgress(), QUESTS[0], "2026-09-05"),
  );
  const loaded = loadProgress(saved);
  assert.equal(loaded.profile, "dad");
  assert.equal(JSON.parse(saved).profile, "dad");
  assert.equal(loaded.vnzh, "collecting");
  assert.equal(loaded.basis, null);
  assert.equal(loaded.city, null);
  assert.equal(JSON.parse(saved).basis, null);
  assert.equal(JSON.parse(saved).city, null);
  assert.deepEqual(JSON.parse(saved).notes, {});
  assert.equal(loaded.quests[QUESTS[0].id], "done");
  assert.equal(JSON.parse(saved).email, undefined);
  assert.equal(JSON.parse(saved).user, undefined);
  assert.equal(loadProgress("not-json").profile, "dad");
});

test("quest status is in progress store, not on content objects", () => {
  const snapshot = JSON.stringify(QUESTS);
  const first = QUESTS[0];
  assert.equal("status" in first, false);
  assert.equal("done" in first, false);
  assert.equal(questStatus(emptyProgress(), first.id), "todo");
  const progress = emptyProgress();
  const next = completeStep(progress, first, "2026-09-05");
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
  const before = pathFor("dad", emptyProgress(), "before");
  assert.ok(before.length > 0);
  assert.ok(before.every((quest) => quest.phase === "before" && matchesViewer(quest, "dad")));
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
  const today = todayFor("dad", emptyProgress());
  assert.ok(today.length > 0);
  assert.equal(today[0].phase, "before");
  assert.ok(today.every((quest) => matchesViewer(quest, "dad")));
  assert.ok("why" in today[0] && "person" in today[0] && "phase" in today[0]);
  assert.notEqual(today[0].id, "pack");
});

test("ivan copy is short and not legal", () => {
  const banned = /внж|боравак|апостиль|пошлин|еуправа|несудимост|изъяв|confirmation|privremeni|депозит|комисси/i;
  const ivan = QUESTS.filter((quest) => quest.person === "ivan");
  assert.ok(ivan.length >= 10);
  for (const quest of ivan) {
    assert.ok(quest.title.length <= 40, quest.title);
    assert.ok(quest.why.length <= 80, quest.why);
    assert.equal(banned.test(`${quest.title} ${quest.why} ${quest.steps.join(" ")} ${quest.whyLong}`), false, quest.id);
  }
  assert.equal(showGuideTo("ivan"), false);
  assert.equal(showGuideTo("dad"), true);
});

test("ivan never gets bank, MUP, or VNZh boss steps", () => {
  const forbidden = new Set(["bank", "beli", "basis", "file-vnzh", "grant-vnzh", "insure"]);
  const ivan = QUESTS.filter((quest) => quest.person === "ivan");
  assert.ok(ivan.length >= 4);
  assert.ok(ivan.every((quest) => !forbidden.has(quest.id)));
  assert.ok(ivan.every((quest) => quest.boss === undefined));
  const today = todayFor("ivan", emptyProgress());
  assert.ok(today.every((quest) => !forbidden.has(quest.id)));
});

test("pair is parents, family is everyone", () => {
  const beli = QUESTS.find((quest) => quest.id === "beli");
  const photo = QUESTS.find((quest) => quest.id === "photo-ivan");
  assert.equal(beli?.person, "pair");
  assert.equal(photo?.person, "ivan");
  assert.equal(matchesViewer(beli, "dad"), true);
  assert.equal(matchesViewer(beli, "lena"), true);
  assert.equal(matchesViewer(beli, "ivan"), false);
  assert.equal(matchesViewer(photo, "ivan"), true);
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
  assert.ok(todayFor("dad", progress).some((quest) => quest.id === "bank"));
});

test("completing all before steps opens arrival", () => {
  const progress = completeMatching(emptyProgress(), (item) => item.phase === "before");
  assert.equal(openStage(progress, "dad"), "arrival");
  assert.equal(todayFor("dad", progress)[0]?.phase, "arrival");
});

test("dad-only before completion moves dad to arrival while Lena stays in Сборы", () => {
  const progress = completeMatching(
    emptyProgress(),
    (quest) => quest.phase === "before" && matchesViewer(quest, "dad"),
  );
  assert.equal(openStage(progress, "dad"), "arrival");
  assert.equal(openStage(progress, "lena"), "before");
  assert.equal(homeFocus("dad", progress).current?.phase, "arrival");
  assert.equal(homeFocus("lena", progress).current?.phase, "before");
  const dadBefore = pathFor("dad", progress, "before");
  assert.ok(dadBefore.length > 0);
  assert.ok(dadBefore.every((quest) => isStepPassed(progress, quest.id)));
  const dadStats = stageStats(progress, "before", "dad");
  assert.equal(dadStats.done, dadStats.total);
  const lenaStats = stageStats(progress, "before", "lena");
  assert.ok(lenaStats.done < lenaStats.total);
  assert.equal(todayFor("dad", progress)[0]?.phase, "arrival");
});

function completeMatching(progress, pred) {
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

test("VNZh packet checklist skips IP when basis is family", () => {
  const ipPacket = packetQuests(setBasis(emptyProgress(), "ip")).map((quest) => quest.id);
  const familyPacket = packetQuests(setBasis(emptyProgress(), "family")).map((quest) => quest.id);
  assert.ok(ipPacket.includes("ip-open"));
  assert.equal(familyPacket.includes("ip-open"), false);
  assert.ok(familyPacket.includes("photo-ivan"));
  assert.ok(familyPacket.includes("beli"));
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
    let progress = setBasis(emptyProgress(), "ip");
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
      todayFor("dad", progress).some((quest) => quest.id === "file-vnzh"),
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
  assert.equal(openStage(progress, "dad"), "residence");
  assert.equal(todayFor("dad", progress)[0]?.id, "file-vnzh");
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

test("parseProgress ignores junk and maps papa to dad", () => {
  const parsed = parseProgress({
    profile: "papa",
    vnzh: "filed",
    done: { "words-3": "2026-09-01", nope: "x", "pack-docs": 1 },
  });
  assert.equal(parsed.profile, "dad");
  assert.equal(parseProgress({ role: "ivan" }).profile, "ivan");
  assert.equal(parseProgress({ quests: { "words-3": "stuck" } }).quests["words-3"], "stuck");
  assert.equal(parsed.vnzh, "submitted");
  assert.equal(parseProgress({ vnzh: "none" }).vnzh, "collecting");
  assert.equal(parseProgress({ vnzh: "waiting" }).vnzh, "waiting");
  assert.equal(questStatus(parsed, "words-3"), "done");
  assert.equal(questStatus(parsed, "nope"), "todo");
  assert.equal(questStatus(parsed, "pack-docs"), "todo");
});

test("ivan after before sees arrival language task, not paperwork", () => {
  const progress = completeMatching(emptyProgress(), (item) => item.phase === "before");
  const today = todayFor("ivan", progress);
  assert.ok(today.length > 0);
  assert.equal(today[0]?.phase, "arrival");
  assert.ok(today.every((quest) => quest.person === "ivan" || quest.person === "family"));
});

test("catalog has ~36 live quests split by person", () => {
  const dad = QUESTS.filter((quest) => quest.person === "dad");
  const lena = QUESTS.filter((quest) => quest.person === "lena");
  const ivan = QUESTS.filter((quest) => quest.person === "ivan");
  assert.ok(QUESTS.length >= 100, String(QUESTS.length));
  assert.ok(dad.length >= 14, String(dad.length));
  assert.ok(lena.length >= 12, String(lena.length));
  assert.ok(ivan.length >= 10, String(ivan.length));
});

test("counts move when a step is closed", () => {
  const before = counts(emptyProgress());
  const after = counts(completeStep(emptyProgress(), QUESTS[0], "2026-09-05"));
  assert.equal(after.done, before.done + 1);
  assert.equal(after.total, before.total);
  assert.ok(after.total >= 36);
});

test("demo logins map to viewers; any other pair is guest without family", () => {
  assert.equal(APP_NAME, "Relocant");
  assert.equal(ROUTE_LABEL, "Россия → Сербия");
  assert.equal(PACK_ORIGIN, "RU");
  assert.equal(PACK_DESTINATION, "RS");
  assert.equal(PACK.packId, "serbia");
  assert.deepEqual(
    DEMO_LOGINS.map((item) => item.username),
    ["papa", "lena", "ivan"],
  );
  assert.deepEqual(createSession("papa", "serbia"), { viewer: "dad" });
  assert.deepEqual(createSession("lena", "serbia"), { viewer: "lena" });
  assert.deepEqual(createSession("ivan", "serbia"), { viewer: "ivan" });
  const papa = loginProgress(emptyProgress(), "papa", "serbia");
  assert.equal(papa.session, "dad");
  assert.equal(papa.familyOn, true);
  assert.equal(selectProfile(papa, "ivan").session, "dad");
  const guest = loginProgress(emptyProgress(), "anna", "secret");
  assert.equal(guest.session, "guest");
  assert.equal(actingViewer(guest.session), "dad");
  assert.equal(guest.familyOn, false);
  assert.equal(familyStatus(guest).length, 0);
  assert.equal(loginProgress(emptyProgress(), "", "serbia"), null);
  const disk = serializeProgress(papa);
  assert.equal(loadProgress(disk).session, "dad");
  assert.equal(logoutProgress(papa).session, null);
});

test("homeFocus returns at most one current step plus a distinct next", () => {
  const focus = homeFocus("dad", emptyProgress());
  assert.ok(focus.current);
  assert.notEqual(focus.current.id, focus.next?.id);
  const ids = [focus.current.id, focus.next?.id].filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(matchesViewer(focus.current, "dad"));
  if (focus.next) assert.ok(matchesViewer(focus.next, "dad"));
});

test("completeStep on the current step changes what Home would show next", () => {
  const before = homeFocus("dad", emptyProgress());
  assert.ok(before.current);
  const progress = completeStep(emptyProgress(), before.current);
  const after = homeFocus("dad", progress);
  assert.notEqual(after.current?.id ?? null, before.current.id);
  if (before.next && after.current) {
    assert.ok(after.current.id === before.next.id || after.current.id !== before.current.id);
  }
});

test("family status projects each member without impersonating", () => {
  const signed = loginProgress(emptyProgress(), "papa", "serbia");
  const rows = familyStatus(signed);
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows.map((row) => row.id),
    ["dad", "lena", "ivan"],
  );
  assert.equal(rows.find((row) => row.id === "dad")?.you, true);
  assert.equal(rows.find((row) => row.id === "lena")?.you, false);
  assert.equal(rows.find((row) => row.id === "ivan")?.you, false);
  assert.equal(signed.session, "dad");
  const dadNext = rows.find((row) => row.id === "dad")?.nextStep?.id;
  const lenaNext = rows.find((row) => row.id === "lena")?.nextStep?.id;
  assert.ok(dadNext);
  assert.ok(lenaNext);
  for (const row of rows) {
    assert.ok(row.stage);
    assert.ok(row.stageLabel);
  }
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
    if (quest.person === "ivan") {
      assert.equal(/внж|ип|апостиль|пошлин/i.test(quest.whyLong), false, quest.id);
    }
  }
});

test("basis picker is visible when depsMet; completeStep no-ops until setBasis", () => {
  const basis = QUESTS.find((quest) => quest.id === "basis");
  assert.ok(basis);
  const empty = emptyProgress();
  assert.equal(depsMet(basis, empty), true);
  assert.equal(showBasisPicker(basis, empty, "dad"), true);
  assert.equal(showBasisPicker(basis, empty, "ivan"), false);
  assert.equal(canActOnStep(basis, empty), false);
  const blocked = completeStep(empty, basis);
  assert.equal(questStatus(blocked, "basis"), "todo");
  const chosen = setBasis(empty, "ip");
  assert.equal(canActOnStep(basis, chosen), true);
  assert.equal(showBasisPicker(basis, chosen, "dad"), true);
  const done = completeStep(chosen, basis);
  assert.equal(questStatus(done, "basis"), "done");
  assert.equal(isStepPassed(done, "basis"), true);
});

test("skip advances the queue like done; Готово ignores unchecked actions", () => {
  const before = homeFocus("dad", emptyProgress());
  assert.ok(before.current);
  const checks = checksFor(emptyProgress(), before.current);
  assert.ok(checks.every((flag) => flag === false));
  const skipped = skipStep(emptyProgress(), before.current);
  assert.equal(isStepPassed(skipped, before.current.id), true);
  assert.equal(isStepDone(skipped, before.current.id), false);
  const afterSkip = homeFocus("dad", skipped);
  assert.notEqual(afterSkip.current?.id ?? null, before.current.id);
  const done = completeStep(emptyProgress(), before.current);
  assert.equal(isStepDone(done, before.current.id), true);
  assert.notEqual(homeFocus("dad", done).current?.id ?? null, before.current.id);
});

test("guest onboarding has empty family; demo family is on", () => {
  const guest = finishOnboarding(loginProgress(emptyProgress(), "x", "y"), true);
  assert.equal(guest.onboarded, true);
  assert.equal(guest.familyOn, false);
  assert.equal(familyStatus(guest).length, 0);
  const papa = finishOnboarding(loginProgress(emptyProgress(), "papa", "serbia"), true);
  assert.equal(papa.familyOn, true);
  assert.equal(familyStatus(papa).length, 3);
});

test("role step counts sit in the pack bands; Ivan copy has no legal sheet", () => {
  const dad = roleOwnQuests("dad");
  const lena = roleOwnQuests("lena");
  const ivan = roleOwnQuests("ivan");
  const family = roleOwnQuests("family");
  assert.ok(dad.length >= 27 && dad.length <= 46, String(dad.length));
  assert.ok(lena.length >= 23 && lena.length <= 41, String(lena.length));
  assert.ok(ivan.length >= 13 && ivan.length <= 25, String(ivan.length));
  assert.ok(family.length >= 10 && family.length <= 21, String(family.length));
  const ban = /основание внж|апостиль|доверенност|ип/i;
  for (const quest of ivan) {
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

test("serbia pack has ≥100 two-layer steps with floors and bands", () => {
  const headings = [
    "Зачем это",
    "Что подготовить до начала",
    "Пошагово",
    "Сколько занимает",
    "Частые ошибки",
    "Что будет считаться «готово»",
  ];
  assert.ok(QUESTS.length >= 100, String(QUESTS.length));
  const titles = new Set();
  const phase = { before: 0, arrival: 0, residence: 0, life: 0 };
  const person = { dad: 0, lena: 0, ivan: 0, family: 0, pair: 0 };
  for (const quest of QUESTS) {
    assert.ok(quest.whyShort && quest.whyShort.length > 0, quest.id);
    assert.ok(quest.whyLong && quest.whyLong.length > 0, quest.id);
    assert.ok(Array.isArray(quest.actions) && quest.actions.length >= 2, quest.id);
    assert.ok(quest.actions.every((item) => item.label), quest.id);
    for (const heading of headings) assert.ok(quest.whyLong.includes(heading), `${quest.id} ${heading}`);
    assert.ok(quest.extraTips.length >= 2 && quest.extraTips.length <= 5, quest.id);
    assert.ok(["15min", "1h", "halfday", "multiday"].includes(quest.effort), quest.id);
    const min = quest.person === "ivan" ? 500 : 800;
    assert.ok(quest.whyLong.length >= min, `${quest.id} ${quest.whyLong.length}`);
    assert.equal(titles.has(quest.title), false, quest.title);
    titles.add(quest.title);
    phase[quest.phase] += 1;
    person[quest.person] += 1;
  }
  assert.ok(phase.before >= 27 && phase.before <= 46, String(phase.before));
  assert.ok(phase.arrival >= 18 && phase.arrival <= 32, String(phase.arrival));
  assert.ok(phase.residence >= 18 && phase.residence <= 32, String(phase.residence));
  assert.ok(phase.life >= 23 && phase.life <= 41, String(phase.life));
  assert.ok(person.dad >= 27 && person.dad <= 46, String(person.dad));
  assert.ok(person.lena >= 23 && person.lena <= 41, String(person.lena));
  assert.ok(person.ivan >= 13 && person.ivan <= 25, String(person.ivan));
  assert.ok(person.family >= 10 && person.family <= 21, String(person.family));
  const file = QUESTS.find((quest) => quest.id === "file-vnzh");
  assert.ok(file);
  assert.equal(depsMet(file, emptyProgress()), false);
  assert.equal(isStepDone(completeStep(emptyProgress(), file), "file-vnzh"), false);
  const focus = homeFocus("dad", emptyProgress());
  assert.ok(focus.current);
  assert.notEqual(focus.current.id, focus.next?.id);
});

test("apostille is not a required quest", () => {
  assert.equal(apostilleRequired(), false);
  assert.equal(
    QUESTS.some((quest) => quest.id.includes("apostil") || quest.id === "apostille"),
    false,
  );
  assert.ok(QUESTS.some((quest) => /Апостиль не нужен/i.test(quest.why)));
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
  for (const viewer of ["dad", "lena", "ivan"]) {
    const focus = homeFocus(viewer, collecting);
    assert.notEqual(focus.current?.phase, "life", `${viewer} ${focus.current?.id}`);
    assert.notEqual(focus.next?.phase, "life", `${viewer} ${focus.next?.id}`);
    assert.equal(
      todayFor(viewer, collecting).some((quest) => quest.phase === "life"),
      false,
      viewer,
    );
  }
  assert.notEqual(homeFocus("ivan", collecting).current?.id, "signs-cyr");

  const filed = completeMatching(setBasis(emptyProgress(), "ip"), (quest) => quest.phase !== "life");
  assert.equal(isLifeAnchored(filed.vnzh), true);
  const ivanLife = homeFocus("ivan", filed);
  assert.equal(ivanLife.current?.phase, "life", ivanLife.current?.id);
});
