# Relocant: performance pass on scenario 1, "first run" (web build)

Base: `3752cd99` (head of PR #1). No dependency changes are committed on any branch. react-native-web@0.21.4 is installed with `npm install --no-save` and is used only for the web build. Nothing was pushed.

## Test conditions
- Production web export (`npx expo export --platform web`), served statically. Baseline on :8201, fix on :8202.
- Playwright Chromium headless shell 1.64. Viewport 393×886 CSS px with DPR 2.75, which gives 1080×2436, the screen of the Infinix NOTE 50 Pro. isMobile and hasTouch are on, locale ru-RU.
- CPU throttling is 4× through CDP. This is a stand-in for the Helio G100, not a calibrated model of it. Cache is off, and every run gets a fresh context.
- Test data: "Ещё в России", "С ребёнком", "Белград". Departure date 05.01.2027, passport valid until 15.06.2030.
- Success means "Папка оригиналов" is visible and "Срок заграна" is gone, i.e. two tasks are closed. There is no "2 из 32" counter on Home in PR #1.
- Runs are interleaved ABAB. Each verdict uses a 95% bootstrap CI of the difference in medians. "noise" means the CI crosses zero.
- Metrics:
  - first_interactive: the Q1 options have been painted.
  - t_*_screen: time from the click to the paint where the next screen's key element appears.
  - pick_avg: time from tapping an answer to the paint.
  - key_*: time from keydown to the next paint.
  - inp: the largest Event Timing duration in the run.
  - task_total: time from navigation to the paint of the next task. It includes Playwright's typing at 50 ms per key.

## Baseline (9 standalone runs, ms)
| metric | median | p90 | min | max |
|---|---|---|---|---|
| first_interactive | 752 | 800 | 734 | 804 |
| Q1→Q2 / Q2→Q3 | 41 / 34 | 44 / 37 | | |
| show route → Home | 115 | 129 | 109 | 140 |
| close "Дата вылета" | 66 | 69 | 61 | 70 |
| close "Срок заграна" | 60 | 64 | 56 | 65 |
| task_total | 2608 | 2679 | 2554 | 2690 |
| INP | 120 | 131 | 112 | 144 |
| longest long task | 313 | 331 | 303 | 332 |

Pooled baseline across all 64 ABAB runs: first_interactive 794 ms, Home 119 ms, INP 120 ms.

## Where the time goes (baseline trace and CPU profile)
- **Startup.** The bundle is 2.49 MB, 1295 modules, 544 KB gzipped. Script evaluation takes about 230–270 ms, then module initialisation (the first `FunctionCall[q]`) takes about 200–215 ms, before the first render. Bundle by package: react-native-reanimated 733 KB, expo-router 428 KB, react-native-web 275 KB, react-native-gesture-handler 201 KB plus hammerjs 26 KB, react-dom 175 KB, content 170 KB.
  - Reanimated is used only for the Button press spring (`src/components/ui.tsx:15-23, 66-67, 85-90`).
  - Gesture-handler is used only as the root wrapper (`src/app/_layout.tsx:6,24`). It also pulls in reanimated through `react-native-gesture-handler/.../reanimatedWrapper.js`.
- **"Показать мой маршрут" → Home.** This is the slowest interaction, a 140 ms long task in the trace. React renders 343 components in it. A hidden tab bar (`src/app/(tabs)/_layout.tsx:29` `tabBarStyle: {display:"none"}`) still mounts 7 BottomTabItem trees and re-renders them on every progress change. The profile also shows useFrameSize/getBoundingClientRect (expo-router) and the RNW style compiler.
- **Typing.** This is not a bottleneck. A keystroke renders only DateFact and TextInput (9 components), and the last digit re-renders the screen (94 components). Median latency is about 9 ms.
- Profiles: `baseline/cpu_baseline_*.cpuprofile` (symbolicate with `harness/symb.js` against the map from `--source-maps`), trace in `baseline/trace_baseline.json`, React commit counts in `baseline/react_commits_baseline.json`.

## Fixes (each measured alone against the baseline)
| fix | branch @ SHA | who | result |
|---|---|---|---|
| no-gh-root: `_layout.tsx` uses View instead of GestureHandlerRootView | `perf/fix-no-gh-root` @ 727f6e6 | Grok Build | **accepted**. Bundle 2.49→2.24 MB (−54 KB gz). first_interactive −9.3% (822→746 ms, CI [−94, −37], 20 pairs). Longest task −6%. Full scenario (8 pairs): every other metric is noise. |
| button-no-reanimated: Button press scale through `Pressable` pressed instead of the reanimated spring | `perf/fix-button-no-reanimated` @ c27ad04 | **me** (Grok failed twice: hung, then a 300 s model timeout) | **accepted, but only together with no-gh-root.** On its own the bundle does not change, because gesture-handler still pulls in reanimated. Startup and scenario are noise (20 + 8 pairs), apart from Q1→Q2 −16%. Stacked on no-gh-root (`perf/stack-gh-button` @ 0684a3e, 20 pairs vs no-gh-root): bundle 2.24→1.4 MB, first_interactive −21% (768→606 ms, CI [−199, −123]), long tasks −33%. |
| tabbar-null: `tabBar={() => null}` instead of a hidden tab bar | `perf/fix-tabbar-null` @ 0172ef3 | Grok Build (fix). I did the visual check after two failed Grok passes (300 s model timeout). | **accepted**. Home −16.7% (118→99 ms, CI [−25, −4.5], 10 pairs). Close "Срок заграна" −4.5%. Longest keystroke −14%. Long tasks −8%. |
| text-static-styles: Text tones and variants through StyleSheet.create | `perf/fix-text-static-styles` @ 288d3e9 | Grok Build | **rejected**. Every metric is within noise (10 pairs). Keep it out of the PR. |

Screenshots for each fix: `<slug>/shots/` with `diff_*.png`. Every screen is 0.000% different, except the pressed-button frame and Q2 at ≤0.08%. That is antialiasing, and the pressed button still shrinks to 0.98.

## Combined: `perf/all` @ 0cd9bbd (no-gh-root + button + tabbar)
Full scenario, 10 ABAB pairs, 10/10 successful on both sides. Two tasks closed, and the next task "Папка оригиналов" is visible.
| metric | base med / p90 | all med / p90 | Δ | CI95 Δmedian |
|---|---|---|---|---|
| first_interactive | 833 / 886 | 626 / 653 | **−24.9%** | [−251, −176] |
| show route → Home | 123 / 138 | 96 / 101 | **−21.5%** | [−36, −20] |
| close "Дата вылета" | 71 / 80 | 73 / 90 | noise | |
| close "Срок заграна" | 64 / 84 | 60 / 66 | noise (−7%) | |
| INP | 128 / 144 | 104 / 104 | **−18.8%** | [−36, −16] |
| task_total | 2794 / 2962 | 2474 / 2572 | **−11.5%** | [−411, −217] |
| long tasks, total | 703 / 814 | 444 / 508 | **−36.8%** | |
| bundle (gz) | 544 KB | 349 KB | −36% (2.49→1.4 MB raw, 1295→742 modules) | |

Startup only, 20 pairs: first_interactive 822→615 ms (−25%, CI [−238, −149]).

Videos (median run):
- `all/before.mp4`, `all/after.mp4`, `all/side_by_side.mp4`
- the same files in each fix folder
- every individual run as `*_N.webm`

Traces: `<slug>/trace_after.json` and `trace_before.json`, which points to the baseline trace, with summaries in `*_longtasks.txt`. In the traces, module initialisation went from 214 ms to 78 ms, and the Home click task from 142 ms to 93 ms.

## Not done / found but not measurable here
- `marathon-store.tsx:222-235`: on every keystroke in the date field, `setDepart` and `setPassport` call `writeProgress` (a JSON file write) even when nothing changed, and `NowTask.tsx:104` commits on each digit. On a phone that is one file write per digit. The web build has no `documentDirectory`, so I could not measure it, and it is not in the PR. It is worth checking on a device.
- expo-router async routes (lazy screens) would cut startup further, but that is an architectural change.

## Things to know before merging
- **Web ≠ phone.** Native runs Hermes bytecode with no parse step, so the startup gain on a phone will be smaller in ms. Removing reanimated and gesture-handler from JS still shrinks the bundle and module initialisation. 4× CPU throttling is a stand-in for the Helio G100, not a calibration.
- **GestureHandlerRootView removal** is safe for this code: nothing in `src/` uses gestures. If swipes or a drawer from RNGH are added later, the root wrapper has to come back. Check on Android that native-stack back navigation still works.
- **Button**: the press feedback is now an instant scale to 0.98 instead of a spring. It looks the same in the screenshot, but the feel on a device is slightly different. reanimated and gesture-handler stay in package.json. They are just not imported, so there are no dependency changes.
- `tsc` is clean on the base and on every branch. The ui.tsx:165 error mentioned in the task does not reproduce. `npm test` passes 65/65 on every branch.
- Harness: `/workspace/serbia-evidence/perf/harness` (`harness.py`, `ab.py`, `startup.py`, `shots.py`, `report.py`, `inject.js`, `react-hook.js`). Reproduce with `npm install --no-save react-native-web@0.21.4`.
