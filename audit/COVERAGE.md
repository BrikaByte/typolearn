# COVERAGE — 8ff1149 · http://localhost:4173/ (vite preview of the production build, no backend) · headless Chrome via playwright-core · scope: full sweep · 2026-12-23

Data: synthetic localStorage records in throwaway browser contexts. Fixed random seed, DPR 1, `performance.now` ×12 so runs finish at a plausible speed.
Counts: 141 ticked, 2 waived, 0 open. A tick is computed from the shot file existing.

Archetypes (visual-foundations, states and microcopy apply everywhere): today → onboarding, dashboards; shell → navigation-shell, mobile-patterns; library-words → dashboards (filters), forms; library-books → dashboards (filters), forms; library-code → dashboards (filters), forms; library-prompts → dashboards (filters), forms; library-shell → dashboards (filters), forms; library-custom → dashboards (filters), forms; typing → user-flows, motion; results → dashboards, user-flows; academy → onboarding; academy-drills → dashboards; academy-mastery → dashboards; lesson → motion, onboarding; shadow → motion; progress → dashboards; settings → settings-account, forms.

| Screen | State | Shots | How to reach |
|---|---|---|---|
| today | first-run | [x] 1440x900<br>[x] 390x844 | no stored record |
| today | returning | [x] 1440x900<br>[x] 390x844 | seeded 60 sessions, two of four dailies done |
| today | all-done | [x] 1440x900<br>[x] 390x844 | all four dailies stored for today |
| today | past-day | [x] 1440x900<br>[x] 390x844 | pick Yesterday in the day select |
| today | theme-paper | [x] 1440x900 | settings.theme=paper |
| today | theme-minimal | [x] 1440x900 | settings.theme=minimal |
| today | theme-sepia | [x] 1440x900 | settings.theme=sepia |
| today | theme-forest | [x] 1440x900 | settings.theme=forest |
| today | theme-dusk | [x] 1440x900 | settings.theme=dusk |
| today | theme-terminal | [x] 1440x900 | settings.theme=terminal |
| today | theme-contrast | [x] 1440x900 | settings.theme=contrast |
| today | arabic | [x] 1440x900<br>[x] 390x844 | settings.uiLang=ar (RTL) |
| today | german | [x] 1440x900<br>[x] 390x844 | settings.uiLang=de (longest labels) |
| today | hover | [x] 1440x900 | mouse over a quick-start button |
| today | focus-visible | [x] 1440x900 | Tab four times |
| today | skip-link | [x] 1440x900 | Tab once |
| shell | focus-timer | [x] 1440x900<br>[x] 390x844 | stored focus timer still running |
| shell | focus-summary | [x] 1440x900<br>[x] 390x844 | focus timer ending 2 s after load |
| shell | save-error | [x] 1440x900<br>[x] 390x844 | localStorage.setItem throws, then a setting changes |
| library-words | default | [x] 1440x900<br>[x] 390x844 | #/library/words |
| library-books | default | [x] 1440x900<br>[x] 390x844 | #/library/books |
| library-code | default | [x] 1440x900<br>[x] 390x844 | #/library/code |
| library-prompts | default | [x] 1440x900<br>[x] 390x844 | #/library/prompts |
| library-shell | default | [x] 1440x900<br>[x] 390x844 | #/library/shell |
| library-custom | default | [x] 1440x900<br>[x] 390x844 | #/library/custom |
| library-books | filtered-empty | [x] 1440x900<br>[x] 390x844 | combine filters until nothing matches |
| library-shell | length-short | [x] 1440x900<br>[x] 390x844 | Length = Short (26 cards before) |
| library-words | all-options | [x] 1440x900 | all three checkboxes on |
| library-custom | empty | [x] 1440x900<br>[x] 390x844 | no custom text |
| library-custom | stress-long | [x] 1440x900<br>[x] 390x844 | Wolfeschlegelsteinhausenberger ×12 with no spaces |
| library-custom | stress-max | [x] 1440x900<br>[x] 390x844 | 25,000 characters pasted (limit 20,000) |
| typing | ready | [x] 1440x900<br>[x] 390x844 | Quick start → words |
| typing | running | [x] 1440x900<br>[x] 390x844 | 20 characters typed |
| typing | errors | [x] 1440x900<br>[x] 390x844 | every 4th character wrong |
| typing | errors-highlight | [x] 1440x900 | settings.errorStyle=highlight |
| typing | paused | [x] 1440x900<br>[x] 390x844 | Escape while running |
| typing | blurred | [x] 1440x900<br>[x] 390x844 | textarea loses focus mid-run |
| typing | timed | [x] 1440x900<br>[x] 390x844 | testMode=time, 60 s |
| typing | daily-timed | [x] 1440x900<br>[x] 390x844 | clock button on a daily card |
| typing | code | [x] 1440x900<br>[x] 390x844 | Quick start → code |
| typing | prompt | [x] 1440x900<br>[x] 390x844 | Quick start → prompt |
| typing | arabic | [x] 1440x900<br>[x] 390x844 | custom Arabic text |
| typing | stress-long | [x] 1440x900<br>[x] 390x844 | custom Wolfeschlegelsteinhausenberger ×12 |
| typing | no-keymap | [x] 1440x900<br>[x] 390x844 | settings.showKeymap=false |
| typing | theme-paper | [x] 1440x900 | settings.theme=paper |
| typing | caret-motion | [x] 1440x900 | three keys, transitions left on (burst t0–t2) |
| results | words | [x] 1440x900<br>[x] 390x844 | finish Quick start → words with mistakes |
| results | book | [x] 1440x900<br>[x] 390x844 | finish a book passage |
| results | code | [x] 1440x900<br>[x] 390x844 | finish a code exercise |
| results | shell | [x] 1440x900<br>[x] 390x844 | finish a shell exercise |
| results | first-ever | [x] 1440x900<br>[x] 390x844 | first session of a new user, no mistakes |
| results | too-short | [x] 1440x900<br>[x] 390x844 | a 3-character custom text |
| results | timed-out | [x] 1440x900<br>[x] 390x844 | 5-second time test |
| results | reveal-motion | [x] 1440x900 | burst from the last key (burst t0–t2) |
| academy | new | [x] 1440x900<br>[x] 390x844 | #/academy, no progress |
| academy | in-progress | [x] 1440x900<br>[x] 390x844 | 3 lessons passed |
| academy-drills | populated | [x] 1440x900<br>[x] 390x844 | #/academy/drills |
| academy-drills | empty | [x] 1440x900<br>[x] 390x844 | no sessions |
| academy-mastery | populated | [x] 1440x900<br>[x] 390x844 | #/academy/mastery |
| academy-mastery | empty | [x] 1440x900<br>[x] 390x844 | no lessons typed |
| lesson | ready | [x] 1440x900<br>[x] 390x844 | Start lesson |
| lesson | mistake | [x] 1440x900<br>[x] 390x844 | second key wrong |
| lesson | passed | [x] 1440x900<br>[x] 390x844 | finish without mistakes |
| lesson | failed | [x] 1440x900<br>[x] 390x844 | every 4th key wrong |
| lesson | key-motion | [x] 1440x900 | burst across one keystroke (burst t0–t2) |
| shadow | watch | [x] 1440x900<br>[x] 390x844 | #/academy/shadow, 1.3 s in |
| shadow | memorize | [x] 1440x900<br>[x] 390x844 | Skip to memorize |
| shadow | reproduce | [x] 1440x900<br>[x] 390x844 | I'm ready |
| shadow | evaluate | [x] 1440x900<br>[x] 390x844 | five keys, some wrong |
| shadow | watch-motion | [x] 1440x900 | burst across one beat (burst t0–t2) |
| shadow | reduced-motion | [x] 1440x900 | prefers-reduced-motion: reduce |
| progress | empty | [x] 1440x900<br>[x] 390x844 | no sessions |
| progress | populated | [x] 1440x900<br>[x] 390x844 | 60 sessions |
| progress | one-session | [x] 1440x900<br>[x] 390x844 | a single session |
| progress | key-detail | [x] 1440x900<br>[x] 390x844 | click a key in the heatmap |
| progress | stress-max | [x] 1440x900 | 2,000 sessions, whole history open |
| settings | default | [x] 1440x900<br>[x] 390x844 | #/settings |
| settings | arabic | [x] 1440x900<br>[x] 390x844 | settings.uiLang=ar |
| settings | timed-custom-font | [x] 1440x900 | testMode=time and font=custom |
| settings | reset-confirm | 1440x900 WAIVED: browser-native confirm() is not part of the page and cannot be screenshotted; its text is logged in probes.txt<br>390x844 WAIVED: browser-native confirm() is not part of the page and cannot be screenshotted; its text is logged in probes.txt | native confirm() dialog |
| shell | boot | [x] 1440x900<br>[x] 390x844 | index.html before the bundle runs (JS blocked) |
| shell | chunk-failed | [x] 1440x900 | the lazy Progress chunk fails to load |

## Journeys

| Journey | Walk | Shots |
|---|---|---|
| J1 First visit → value | Today → Type a book passage → typing → results | today--first-run, typing--ready, results--first-ever |
| J2 Core loop | Today → primary → typing → results → Enter → next run | today--returning, typing--running, results--words |
| J3 Learn from zero | Today → Start the Academy → lesson → passed → next | academy--new, lesson--ready, lesson--mistake, lesson--passed |
| J4 Fix a weak key | Progress → heatmap key → Practise this key → results | progress--key-detail, typing--running, results--words |
| J5 Recover from error | storage full banner; missing chunk; blurred run | shell--save-error, shell--chunk-failed, typing--blurred |

Entities created: none on a server. Left behind: none (browser contexts are discarded).

## Progress log

Capture: done, 141 of 141 cells on disk, 2 waived. Extra shot taken while judging: lesson--sprint-passed--1280x900.png. Probes: probes.txt.
Judged: all 17 screens and J1-J5; UI-SPEC.md complete (46 findings) and SCORECARD.md written on 2026-12-24.
Stopped at: nothing open. If HEAD is no longer 8ff1149, archive this run and start fresh.
