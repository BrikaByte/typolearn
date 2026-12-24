# Typolearn — UI/UX audit · 2026-12-24 @ 8ff1149 · scope: full sweep · headless Chrome (playwright-core), 1440×900 + 390×844
<!-- Valid at 8ff1149. If HEAD differs, treat as stale: re-run /hone:audit
     rather than executing fixes from this spec. -->

Typolearn looks calm and coherent: the eight themes hold together, hover and focus are clear, and the hands-and-keyboard drawing gives it a face of its own. The gap is trust. The app sometimes loses, miscounts or contradicts what the user just did: a damaged save is silently overwritten, timed runs never count as personal bests, and a three-star sprint is told to "try again". The second gap is payoff: Results and Progress show ten or more equal numbers and never say which one matters. The phone layout is usable but hides several primary actions. The eight P0s are mostly small changes and buy back that trust; Results and Progress are the two screens that need redesign.

Evidence paths are relative to `audit/`. "probes" means `audit/probes.txt`, followed by the line label.

## Top 5 highest-impact changes

1. F-01: keep a copy of a damaged save and tell the user, instead of overwriting their history.
2. F-02: count timed runs as results, so personal bests and achievements work in the mode many typists use most.
3. F-14: rebuild Results around one headline (new best, or the change since last time), with everything else below it.
4. F-11 with F-09: stop the text jumping on the first key, and stop the clock when the text loses focus.
5. F-04: make the exercise filters work; today Length always returns nothing, and Difficulty returns nothing outside English.

## Seeded gripes

None. `audit/GRIPES.md` does not exist.

## Regressions since

No prior run.

## Findings

### F-01 · P0 · all screens/damaged save — A damaged save is replaced by an empty one, without a word
- **Evidence:** probes `truncated record` (11,585 bytes of history became 1,059 after one theme change; 0 sessions left; no warning)
- **Wrong:** the user opens the app, sees a first-run screen, and their first click destroys the history that could still have been recovered. states: errors need a cause and a recovery.
- **Fix:** in `load()`, when `JSON.parse`/`parse` throws and the raw string is not empty, write it to `speedtypo:v1:damaged` (only if that key is empty) and set a `loadError` flag. Show it in the existing `.save-error` banner: "Your saved progress could not be read, so the app started empty. A copy was kept." with buttons "Download the copy" and "Dismiss". Also make `parse()` replace any top-level field whose type differs from `fresh()` with the default, so a malformed field cannot crash a page.
- **Accept:** after loading a truncated record and changing the theme, `localStorage['speedtypo:v1:damaged']` equals the original string and the banner is visible. Loading `{"sessions":[],"levels":5,"daily":7}` renders every route.
- **Where:** src/stats/store.ts:192-213; banner src/ui/App.tsx:171-176
- **Effort:** M

### F-02 · P0 · typing/timed, results — Timed runs never count as a result
- **Evidence:** shots/typing--timed--1440x900.png; probes `timed complete` (144 wpm saved with `complete:false`; best stayed 79.5)
- **Wrong:** a user who practises in timed mode never sets a personal best and never appears in best-by-mode or the comparison with earlier runs. The app says their best is lower than what it just showed them.
- **Fix:** keep `complete` meaning "typed the whole text". Add `timed?: true` to `SessionRecord`, set when `!complete && !run.daily` (a run only finishes early when time runs out). Export `isRanked = (r) => r.complete || !!r.timed` and use it wherever a **speed** is ranked: `store.ts:81,92,98,114-118`, `pb.ts:13`, `record.ts:103-104`, `Results.tsx:43`. Leave book position, finished algorithms, "finish a passage" goals and daily challenges on `complete`. Do **not** use `|| !!run.timeLimit`: free timed runs never set it, and it would mark a failed daily deadline as done.
- **Accept:** a 15 s run faster than the stored best updates `totals.best` and shows the personal-best line; a daily that runs out of time still leaves `daily[date][slot]` empty. One unit test for each.
- **Where:** src/stats/record.ts:43; src/stats/store.ts:81-118,138; src/stats/pb.ts:13; src/ui/Results.tsx:43
- **Effort:** M

### F-03 · P0 · shell/chunk-failed — A failed page download blanks the whole app
- **Evidence:** shots/shell--chunk-failed--1440x900.png (empty page)
- **Wrong:** no message, no navigation, no way back. This happens on a dropped connection, and to anyone with an old tab open after a deploy.
- **Fix:** an error boundary inside `<main>`, around `Suspense`, keyed by `route.view` so it resets on navigation. Content: "This page could not load. Check your connection, then reload." and one primary button, "Reload".
- **Accept:** with `Stats-*.js` blocked, `#/progress` keeps `.nav` visible and shows Reload; clicking Today then works.
- **Where:** src/ui/App.tsx:178-209
- **Effort:** S

### F-04 · P0 · library-shell, library-prompts/filters — Length always returns nothing; Difficulty returns nothing outside English
- **Evidence:** shots/library-shell--length-short--1440x900.png; probes `shell filters` (Length "Short": 0 of 26; French "débutant": 0 of 26)
- **Wrong:** a filter that says no short exercises exist when they do. The options have no `value`, so the browser submits the translated label.
- **Fix:** `<option key={o} value={o}>`; pass `['short','medium','long']` for Length and show the capitalised label, as `BookBrowser.tsx:12` does.
- **Accept:** in all five languages, every Difficulty and Length option returns at least one card on both screens, and the counts add up to the total.
- **Where:** src/ui/ExerciseBrowser.tsx:33,48
- **Effort:** S

### F-05 · P0 · typing — The hint says Tab then Enter restarts; it leaves the run instead
- **Evidence:** shots/typing--running--1440x900.png (hint line); probes `tab-enter` (focus lands on Back, Enter goes to `#/today`)
- **Wrong:** following the on-screen instruction throws the run away.
- **Fix:** put Restart first in `.test-actions`, in DOM and on screen: Restart, Pause, Back.
- **Accept:** mid-run, Tab then Enter gives a fresh, unstarted run and the hash does not change.
- **Where:** src/ui/TypingTest.tsx:331-339
- **Effort:** S

### F-06 · P0 · all screens/arabic — Arabic pages scroll about 1,000px sideways into blank space
- **Evidence:** shots/today--arabic--390x844.png, settings--arabic--390x844.png, typing--arabic--390x844.png (blank)
- **Wrong:** on a phone the page opens on emptiness. In right-to-left layout, the skip link parked at `left:-999px` is scrollable content. Measured page width: 2,439px at 1440 and 1,389px at 390.
- **Fix:** `.skip { inset-inline-start: .5rem; transform: translateY(-300%) }` and `transform: none` on `:focus`; remove `left`.
- **Accept:** with `uiLang:'ar'`, `documentElement.scrollWidth === clientWidth` on every route at both sizes; Tab still reveals the link.
- **Where:** src/styles.css:355-356
- **Effort:** S

### F-07 · P0 · settings/timed — Typing 30 in the time limit field sets 600 seconds
- **Evidence:** shots/settings--timed-custom-font--1440x900.png; probes `duration field` (30, 45 and 120 each became 600)
- **Wrong:** the field rejects "3" because it is below 5 and restores "60"; the "0" then makes "600". The user silently gets a ten-minute test.
- **Fix:** let `num()` hold the text while editing: local string state, commit on blur or Enter, clamp to `min`/`max`, and restore the last value when left empty.
- **Accept:** select all, type 30, Tab → field shows 30 and `settings.duration === 30`. Same for the three goal fields. Typing 2 commits 5.
- **Where:** src/ui/Settings.tsx:63-69 · used at :119, 158-160
- **Effort:** S

### F-08 · P0 · lesson/sprint passed — A passed sprint says "Time ran out. Try again"
- **Evidence:** shots/lesson--sprint-passed--1280x900.png; probes `sprint passed` (3 stars, 100% accuracy, "Lesson passed", next to "Time ran out at 55%. Try again, or play it untimed from Today.")
- **Wrong:** success and failure on the same screen, and "from Today" is a place this lesson does not exist.
- **Fix:** show that sentence only for daily runs: `run.daily && run.timeLimit && …`.
- **Accept:** a finished sprint shows only the lesson verdict; a daily that ran out still shows the sentence.
- **Where:** src/ui/Results.tsx:116
- **Effort:** S

### F-09 · P1 · typing/blurred — The clock keeps running while the text is out of focus
- **Evidence:** shots/typing--blurred--1440x900.png; probes `wpm at blur / 2 s later` (1135 → 380)
- **Wrong:** the overlay says "Click or press any key to continue", which reads as paused, while the speed collapses.
- **Fix:** move the auto-pause into a `pauseAuto()`/`resumeAuto()` pair used by `visibilitychange` and by the textarea's `onBlur`/`onFocus`. When the Pause button is pressed while auto-paused, turn it into a manual pause rather than toggling it off.
- **Accept:** blur for 2 s mid-run: wpm is unchanged. Clicking Pause, and Tab to Pause then Enter, both leave the run paused.
- **Where:** src/ui/TypingTest.tsx:201-217, 327-328, 334
- **Effort:** S

### F-10 · P1 · results/after a pause — A pause wrecks consistency, word speed and the chart
- **Evidence:** probes `pause effect` (same typing, one 10 s pause: consistency 77 → 3, slowest word 141 → 4 wpm)
- **Wrong:** pausing to answer the door is reported as terrible typing. F-09 will create more pauses, so fix this with it.
- **Fix:** log typing time, not wall time: in `input()` store `t: now - s.pausedMs`. Then remove `- s.pausedMs` at :78, and add `+ s.pausedMs` to the two `s.log[…].t` fallbacks at :76 and :144.
- **Accept:** unit test: the same keystrokes with and without a 10 s pause give equal `consistency`, `burst`, `wpmSeries` and `wordSpeeds`.
- **Where:** src/engine/session.ts:25-36, 76-78, 98, 129-130, 144-148
- **Effort:** S

### F-11 · P1 · typing/first key — The text jumps up on the first keystroke
- **Evidence:** shots/typing--ready--390x844.png vs typing--running--390x844.png; probes `shift phone` (320 → 215px), `shift desktop` (264 → 221px)
- **Wrong:** the line being read moves 105px on a phone at the exact moment typing starts. motion: no layout shift during input.
- **Fix:** keep `.mode-bar` and `.mode-note` mounted when `!fixed` or `run.timeLimit`; when started, set `visibility: hidden` (which also removes them from Tab order).
- **Accept:** `.words-box` `top` is identical before and after the first key at both sizes.
- **Where:** src/ui/TypingTest.tsx:259-278
- **Effort:** S

### F-12 · P1 · typing/resize — The caret sits 262px away after the window changes size
- **Evidence:** probes `caret offset before/after re-wrap` (0 → 262)
- **Wrong:** after rotating a phone or resizing, the caret points at the wrong letter until the next key.
- **Fix:** a `ResizeObserver` on `boxRef` that re-runs the caret placement of the layout effect.
- **Accept:** resize 1440 → 700 mid-run: caret within 2px of the current character with no key pressed.
- **Where:** src/ui/TypingTest.tsx:140-169
- **Effort:** S

### F-13 · P1 · typing/paste — Pasting the text counts as typing it
- **Evidence:** probes `paste` (21,762 wpm, saved as complete)
- **Wrong:** one accidental paste sets an unbeatable personal best and flattens every chart.
- **Fix:** `onPaste` and `onDrop` on the textarea call `preventDefault()`. Leave `insertText` alone: phone keyboards and input methods need it.
- **Accept:** Ctrl+V during a run changes nothing; phone suggestions and Arabic composition still work.
- **Where:** src/ui/TypingTest.tsx:313-329
- **Effort:** S

### F-14 · P1 · results — The moment of reward is the flattest part of the page
- **Evidence:** shots/results--first-ever--1440x900.png, results--words--390x844.png; probes `results order` (badges start at 560px, below the buttons; chart at 1,402px)
- **Wrong:** a personal best is a plain row under the buttons, worded like a log line ("Achievement: X: Y"). Seven small statistics have equal weight. dashboards: one main metric; user-flows: a clear peak.
- **Fix:** order: (1) headline, one line, first match wins: lesson verdict → "New personal best: 74 wpm, up 6" → "3 wpm faster than your last 10" → "Saved"; too-short runs say "Too short to save. Type at least 10 characters." and hide the chart and word speeds; (2) WPM and accuracy; (3) actions; (4) chart; (5) one "Earned" row with at most three achievement chips and "+N more" linking to Progress; (6) Raw, Consistency, Burst, Time, Characters, Mistakes and Level behind `<details>` "More numbers". Reuse `.badge` and `.chips`.
- **Accept:** on `results--first-ever` at 390×844, the headline, both big numbers and Next are above the tab bar, and the chart starts above y=844. A failed lesson's headline states the goal missed.
- **Where:** src/ui/Results.tsx:70-120, 259-281
- **Effort:** M

### F-15 · P1 · library, academy/phone — The selected tab is off-screen
- **Evidence:** shots/library-custom--default--390x844.png, shadow--watch--390x844.png; probes `tabs` (358px visible; Custom at 605–718, Shell at 444–600, Shadow at 459–622; scroll stays at 0)
- **Wrong:** the strip shows no selection, so the user cannot tell where they are.
- **Fix:** when `shelf`/`sub` changes, `scrollIntoView({ inline: 'center', block: 'nearest' })` on the selected tab.
- **Accept:** for all tabs at 390px, the selected tab is fully inside the strip.
- **Where:** src/ui/Library.tsx:24-30; src/ui/Academy.tsx:141-145; src/styles.css:364
- **Effort:** S

### F-16 · P1 · library-custom/phone — Start is hidden behind the tab bar
- **Evidence:** shots/library-custom--default--390x844.png; probes `custom start` (Start at 811–855, tab bar from 785); shots/library-custom--stress-max--390x844.png
- **Wrong:** the only primary action on the page is covered. Text over the limit is also cut with no notice.
- **Fix:** at ≤640px set the textarea to 6 lines tall. When a paste exceeds the limit, say "Only the first 20,000 characters were kept." under the field, and format both numbers with `toLocaleString`.
- **Accept:** Start's bottom ≤ 777px at 390×844; pasting 25,000 characters shows the notice.
- **Where:** src/ui/Custom.tsx:77-93
- **Effort:** S

### F-17 · P1 · shadow/phone — The demonstration plays where the user cannot see it
- **Evidence:** shots/shadow--watch--390x844.png; probes `shadow phone` (stage 665–955, tab bar from 785)
- **Wrong:** "Watch" starts by itself while the hands to watch are behind the tab bar.
- **Fix:** start in an idle phase with a primary "Start watching" button; on press, scroll `.stage` to the top of the viewport and begin. At ≤640px place the settings block below the stage.
- **Accept:** at 390×844, after the press, the sequence and the whole stage are between the header and the tab bar before the first beat.
- **Where:** src/ui/Shadow.tsx:31, 42-47, 105-121
- **Effort:** M

### F-18 · P1 · progress, academy-mastery/phone — Tables push the page sideways
- **Evidence:** shots/progress--populated--390x844.png, academy-mastery--populated--390x844.png; probes `overflow.mjs` (history table ends at 519px on a 390px page)
- **Wrong:** the whole page, header included, drags left and right.
- **Fix:** wrap both tables in `<div class="table-scroll" tabindex="0" role="region" aria-label="…">` with `overflow-x: auto`.
- **Accept:** `documentElement.scrollWidth === 390` on both routes, with one and with 60 sessions.
- **Where:** src/ui/Stats.tsx:199-200; src/ui/Academy.tsx:237-254
- **Effort:** S

### F-19 · P1 · progress — Ten equal tiles, then a page twelve screens long on a phone
- **Evidence:** shots/progress--populated--1440x900--full.png; probes `page heights` (5,317px desktop, 10,257px phone)
- **Wrong:** it answers "what are my numbers?" but not "am I getting better?". dashboards: 5–9 tiles, one main metric, comparisons.
- **Fix:** lead with one large tile: average wpm over the last 7 days, with the change from the 7 days before and the wpm chart in it. Keep four tiles: Accuracy, Time, Streak, Best. Move the rest to `<details>` "All totals". Add a sticky in-page tab strip, reusing the Library `.tabs`: Overview, Keys, Bests, Achievements, History. Show earned achievements first and the rest behind "Show all".
- **Accept:** at 1440×900 the main metric and its change are above the fold; each section is one click away; the phone page is under 5,000px with 60 sessions.
- **Where:** src/ui/Stats.tsx:63-114, 177-230
- **Effort:** L

### F-20 · P1 · progress, results, lesson/passed — Charts have no accessible name
- **Evidence:** axe/progress--populated.json, axe/results--words.json, axe/results--code.json, axe/lesson--passed.json (`role-img-alt`)
- **Wrong:** a screen reader announces an unnamed image.
- **Fix:** when no point is active, `aria-label` = "{label}: {last value}{unit}, from {min} to {max}". Translate the figure label at :68.
- **Accept:** axe `role-img-alt` returns 0 on those four screens.
- **Where:** src/ui/Chart.tsx:68, 76-77
- **Effort:** S

### F-21 · P1 · settings, library, academy, progress — Arrow keys do nothing in radio groups and tabs
- **Evidence:** probes `radio arrows` (focus and theme unchanged after ArrowRight; all 8 themes are separate Tab stops)
- **Wrong:** the roles promise arrow keys, and a keyboard-first audience will press them.
- **Fix:** one shared `onKeyDown` helper for `[role=radiogroup]` and `[role=tablist]`: arrows, Home and End move focus and select, reversed in RTL; only the selected item has `tabIndex=0`.
- **Accept:** in each group, Tab stops once and ArrowRight selects the next item. In Arabic, ArrowLeft does.
- **Where:** src/ui/Settings.tsx:49-53,89-95; LevelControl.tsx:16-20; WordsBrowser.tsx:42-54; Stats.tsx:101-110; Library.tsx:24-30; Academy.tsx:141-145; Shadow.tsx:106
- **Effort:** M

### F-22 · P1 · shell/focus timer — One click ends it, and the closing dialog leads nowhere
- **Evidence:** shots/shell--focus-timer--1440x900.png, shell--focus-summary--1440x900.png; probes `focus modal` (open after Escape; Tab leaves the dialog)
- **Wrong:** a slip on the timer ends a focus block of up to 30 minutes. The summary can say "0 sessions, 0 characters" and offers only Done.
- **Fix:** split the control: the time is text, and only the × ends it, showing the summary for the time so far. Make the summary a native `<dialog>` opened with `showModal()` (Escape and focus containment come with it). With no sessions: "10 minutes up. Nothing typed this time." Buttons: "Another 10 minutes" (primary) and "Done".
- **Accept:** clicking the digits does nothing; Escape closes the dialog; Tab stays inside.
- **Where:** src/ui/App.tsx:154-157, 211-219
- **Effort:** S

### F-23 · P1 · library/filtered-empty — No way out of an empty filter
- **Evidence:** shots/library-books--filtered-empty--390x844.png
- **Wrong:** one line of grey text. Authors are listed even when they have no book in the chosen language, so the dead end is easy to reach. "Length" looks like a filter but sets the passage length. states: filtered-empty needs "clear filters".
- **Fix:** add a "Clear filters" button after the sentence in all three browsers. Build the author list from books in the chosen language. Move Length out of `.filters`, labelled "Passage length".
- **Accept:** from any empty result one click restores every card; with French chosen, each listed author returns at least one book.
- **Where:** src/ui/BookBrowser.tsx:47,51-59; ExerciseBrowser.tsx:51; CodeBrowser.tsx:73
- **Effort:** S

### F-24 · P1 · today/first-run — A French visitor in light mode gets English in the dark
- **Evidence:** shots/today--first-run--1440x900.png; probes `first run locale+light` (browser `fr-FR` and light; app `en` and midnight)
- **Wrong:** French, German, Spanish and Arabic exist, but a newcomer must find them in Settings, in English.
- **Fix:** for a browser with no stored record only: `uiLang` = first supported entry of `navigator.languages`, else `en`; `theme` = `paper` when the system prefers light, else `midnight`.
- **Accept:** a new context with `fr-FR` and light opens in French with the paper theme; existing records are untouched.
- **Where:** src/stats/store.ts:170, 210-213
- **Effort:** S

### F-25 · P2 · library-books, -code, -prompts, -shell — Up to 27 primary buttons on one screen
- **Evidence:** shots/library-shell--default--1440x900--full.png; probes `primaries` (Books 17, Code 15, Prompts 22, Shell 27)
- **Wrong:** breaks the app's own rule, "the one primary action per screen" (src/styles.css:1-11).
- **Fix:** default buttons on cards; `.primary` stays only on "Start at my level". Add `margin-top: auto` to the last `.row` in `.card` so the buttons line up.
- **Accept:** one `.primary` on each Library tab; buttons in a card row share the same `bottom`.
- **Where:** src/ui/BookBrowser.tsx:80-81; CodeBrowser.tsx:80; ExerciseBrowser.tsx:61
- **Effort:** S

### F-26 · P2 · today/returning — The daily result runs out of its card
- **Evidence:** shots/today--returning--1440x900.png ("61 wpm · 97% · in time" crosses the border)
- **Wrong:** a finished challenge looks broken.
- **Fix:** `flex-wrap: wrap` on `.daily-card .card-head`.
- **Accept:** `.done-tag` stays inside the card's padding in all five languages.
- **Where:** src/ui/Today.tsx:140-141
- **Effort:** S

### F-27 · P2 · today — Quick start leaves one card alone on a second row
- **Evidence:** shots/today--first-run--1440x900.png
- **Wrong:** the orphan reads as less important than the other four.
- **Fix:** five equal columns at ≥900px, with the level under the name.
- **Accept:** all five `.quick-btn` share one `top` at 1440px, in German too.
- **Where:** src/styles.css:384
- **Effort:** S

### F-28 · P2 · today/first-run — The keyboard layout row touches the welcome cards
- **Evidence:** shots/today--first-run--390x844.png
- **Wrong:** the select reads as part of the card above it.
- **Fix:** `margin-top: 1rem` on `.welcome-layout`.
- **Accept:** gap ≥ 16px at both sizes.
- **Where:** src/ui/Today.tsx:72; src/styles.css (no `.welcome-layout` rule exists yet)
- **Effort:** S

### F-29 · P2 · today/returning phone — The primary action sits below the secondary one
- **Evidence:** shots/today--returning--390x844.png
- **Wrong:** "Drill weak keys" comes before the action the page is about.
- **Fix:** put the primary first in the DOM; full width at ≤640px. On desktop it then sits left of the drill button.
- **Accept:** the primary's `top` is smaller than the secondary's at 390px.
- **Where:** src/ui/Today.tsx:92-101
- **Effort:** S

### F-30 · P2 · shell/save-error — The banner sends you to look for a button it could contain
- **Evidence:** shots/shell--save-error--1440x900.png; axe/shell--save-error.json (4.15:1)
- **Wrong:** it says "export from Settings", even on Settings, while progress is being lost.
- **Fix:** replace the button with "Export backup", which runs the existing export; default button style, not `.ghost`.
- **Accept:** one click downloads the backup from any screen; axe contrast is 0.
- **Where:** src/ui/App.tsx:171-176
- **Effort:** S

### F-31 · P2 · several — Text below 4.5:1
- **Evidence:** axe/progress--populated.json, academy-mastery--populated.json, typing--ready.json, today--theme-paper.json, today--theme-sepia.json
- **Wrong:** unearned achievements 2.54 and 4.44; `kbd` 3.76; the "advanced" label 4.28 in paper and 3.88 in sepia.
- **Fix:** replace the opacity on `.achievements li` and `kbd` with `color: var(--muted)`; darken `--y` in paper and sepia until axe passes.
- **Accept:** axe `color-contrast` returns 0 on all scanned cells.
- **Where:** src/styles.css:36 (and the paper block), 83, 286
- **Effort:** S

### F-32 · P2 · library-code — Learning-path text touches the card border
- **Evidence:** shots/library-code--default--1440x900.png; probes `path padding` (0px)
- **Wrong:** two features share the class `.path`; the Academy rule removes the Library card's padding.
- **Fix:** rename the Academy one to `.lesson-path`.
- **Accept:** `.path` on `#/library/code` has ≥ 12px padding; the Academy page looks the same as before.
- **Where:** src/styles.css:254, 516; src/ui/Academy.tsx:164
- **Effort:** S

### F-33 · P2 · all screens — 18 font sizes where the system defines five
- **Evidence:** probes `type sizes+radii`
- **Wrong:** sizes such as 13.12, 13.33 and 13.6px look like mistakes, not hierarchy. visual-foundations: 6–8 sizes.
- **Fix:** map everything ≤13.6px to `--fs-xs` or `--fs-sm`, 14.08–14.4 to `--fs-sm`, 16.67–16.8 to `--fs-md`, 19.2 to `--fs-lg`, 25.6 to `--fs-xl`; give buttons and inputs `font: inherit`. Replace literal 8/10/16px radii with `--r-sm`, `--r` and `--r-lg`. The typing text and the two big result numbers are exempt.
- **Accept:** rerunning the probe gives ≤ 8 sizes, and radii only from 6, 10, 14, 999px, 50% and the heatmap key radius.
- **Where:** src/styles.css (radii at 226, 263, 286, 376, 443, 453, 539)
- **Effort:** M

### F-34 · P2 · results — Numbers that need a decoder
- **Evidence:** shots/results--words--1440x900.png, results--shell--1440x900.png
- **Wrong:** "198/24" is explained only by a hover title. "This one: +5 wpm, -3.4% accuracy" is assembled from fragments and means points, not percent. The word-speed legend reads "under 0 wpm, then 0, 0, 1028". Clickable and plain chips look the same.
- **Fix:** "198 right, 24 wrong". "+5 wpm and 3.4 points less accurate than your last 10 book runs", as full sentences per case. Compute quartiles only from typed words with a finite speed, and hide the legend with fewer than four. Give clickable chips the button border and hover.
- **Accept:** no fact exists only in a `title`; the legend's values rise strictly or it is absent.
- **Where:** src/ui/Results.tsx:80, 85-93, 125-137, 150-170; same wording in src/ui/Practice.tsx:89,96
- **Effort:** S

### F-35 · P2 · library, academy, settings — Lowercase labels mixed with sentence case
- **Evidence:** shots/library-words--default--1440x900.png, shadow--memorize--1440x900.png
- **Wrong:** "beginner", "punctuation" and "bookmarked" sit beside "Clear all" and "Start at my level". "adaptive" floats next to the level buttons without explanation. microcopy: one case convention.
- **Fix:** sentence case for every option, checkbox, tile and button label, in all language files. Replace "adaptive" with "Level adjusts to your results".
- **Accept:** in every `select`, `label` and `button` on Library, Academy and Settings, the first letter is a capital, except file names and code.
- **Where:** src/ui/LevelControl.tsx:21-23; WordsBrowser.tsx:40-55; Shadow.tsx:120,158-176; BookBrowser.tsx; src/ui/lang/*
- **Effort:** S

### F-36 · P2 · library-words — Filter labels do not line up
- **Evidence:** shots/library-words--all-options--1440x900.png, library-words--default--390x844.png
- **Wrong:** labels sit inline at different offsets and one checkbox drops to its own line. "Expert" means both a level and a style.
- **Fix:** label above control for every `.filter-group`, and the three checkboxes in one group named "Include". Rename the style option to "All of these".
- **Accept:** all group labels in a row share one `top`; the three checkboxes stay together at both sizes.
- **Where:** src/ui/WordsBrowser.tsx:40-55; src/styles.css:372
- **Effort:** S

### F-37 · P2 · today, progress, library/not English — English leaks into translated pages
- **Evidence:** shots/today--german--1440x900.png, today--arabic--1440x900.png; probes `past day heading` ("Thursday, December 24" above "0 von 10 Min. heute")
- **Wrong:** the largest text on the German home page is English.
- **Fix:** pass `settings.uiLang` to every `toLocaleDateString`/`toLocaleString`; wrap the listed literals in `t()` and add them to the four language files.
- **Accept:** with `uiLang:'de'`, no English word on Today, Progress, Library or Academy except content titles and code.
- **Where:** src/ui/Today.tsx:17,140-141; Stats.tsx:45,132,177,205,225; BookBrowser.tsx:48,75; CodeBrowser.tsx:41,78; ExerciseBrowser.tsx:59; Academy.tsx:83,153,175
- **Effort:** M

### F-38 · P2 · today — Progress bars and timers without a number or a name
- **Evidence:** shots/today--returning--1440x900.png, today--past-day--1440x900.png
- **Wrong:** the header ring has no visible label, goal bars show no "3 of 5", and a clock with "1:12" does not say it is a race. Choosing Yesterday leaves today's date as the heading for yesterday's challenges.
- **Fix:** show "7/10 min" beside the ring at ≥900px. `Bar` prints "{value} of {goal}" at the end of its label. Timed button text: "Beat 1:12". Section heading for past days: "Challenges for Wednesday 23 December".
- **Accept:** each bar has visible x-of-y text; the heading changes with the day select.
- **Where:** src/ui/App.tsx:149-153; Bar.tsx; Today.tsx:120,152,160-163; Stats.tsx:96
- **Effort:** S

### F-39 · P2 · settings — "Reset all data" sits beside "Import"
- **Evidence:** shots/settings--default--1440x900--full.png
- **Wrong:** the most destructive action is one slip from a routine one. "Comprehension questions" also stays active when the setting it depends on is off. settings-account: separate the danger zone.
- **Fix:** move Reset into its own block at the bottom, with a top border, the heading "Delete everything" and one line on what goes. Disable the dependent checkbox when `showLearning` is off.
- **Accept:** ≥ 32px and a border between Import and Reset; the dependent box is `disabled` when its parent is off.
- **Where:** src/ui/Settings.tsx:154-155, 164-172
- **Effort:** S

### F-40 · P2 · library, settings/phone — A few controls are too short to tap
- **Evidence:** probes `checkbox rows` (22px), `src link` (21px), `targets phone` (sliders 16px); other Settings controls are ≥ 44px
- **Wrong:** the Words options and Source links need precise taps.
- **Fix:** in the existing coarse-pointer block, `min-height: 44px` for `.check` rows and sliders, and block padding for `.src`.
- **Accept:** no interactive element under 44px tall on Library and Settings at 390px with a coarse pointer, except links inside sentences.
- **Where:** src/styles.css:448-452
- **Effort:** S

### F-41 · P2 · typing, results/phone — Keyboard shortcuts shown to people without a keyboard
- **Evidence:** shots/typing--ready--390x844.png, results--words--390x844.png
- **Wrong:** "Shift + Enter" in a phone button is noise and makes the buttons wrap. Tapping the page does bring the controls back (probes `touch chrome`), but nothing says so.
- **Fix:** `@media (hover: none) and (pointer: coarse)`: hide `.keys-hint` and `kbd` inside buttons, and show "Tap the text to show the controls" in the hint's place.
- **Accept:** no `kbd` visible at 390px with a coarse pointer; results actions fit in at most two rows.
- **Where:** src/ui/TypingTest.tsx:338-340; src/ui/Results.tsx:95-97; src/styles.css:448-452
- **Effort:** S

### F-42 · P2 · academy, academy-mastery — Locked and empty states do not explain themselves
- **Evidence:** shots/academy--new--1440x900.png, academy-mastery--empty--390x844.png, academy-drills--populated--1440x900.png
- **Wrong:** "92%" under a locked lesson could be a score. Mastery with no data is a table of zeros and dashes. Page and stage headers repeat the same sentence, and drill lists start with "English •".
- **Fix:** write "Goal: 92%", and "Pass the lesson before it to open" once per stage. Empty Mastery: "Type one lesson to see which fingers need work." and the primary "Start lesson 1". Remove the duplicate sentence and the stray bullet.
- **Accept:** a new user sees no table of zeros; every percentage on the path has a word beside it.
- **Where:** src/ui/Academy.tsx:30,69,178,223-254; src/ui/Practice.tsx:67
- **Effort:** S

### F-43 · P2 · library-words/beginner — Random words can include "sex"
- **Evidence:** probes `beginner pool contains "sex"` (true, 1 of only 147 beginner words); it comes from a novel's text
- **Wrong:** fine in the novel, odd in a beginner's drill, and a problem in a classroom.
- **Fix:** a small `Set` of excluded words in `wordPool()`; passages stay untouched.
- **Accept:** unit test: `wordPool('en')` contains none of the excluded words.
- **Where:** src/content/pools.ts:39
- **Effort:** S

### F-44 · P3 · today/all-done — Finishing all four challenges changes nothing
- **Evidence:** shots/today--all-done--1440x900.png
- **Wrong:** the best daily moment is "4 of 4 done" in small grey text.
- **Fix:** replace the section subtitle with a `.badge` line: "All four done. 6-day streak." and "New ones tomorrow."
- **Accept:** visible above the cards when `doneCount === 4`, and only then.
- **Where:** src/ui/Today.tsx:119-132
- **Effort:** S

### F-45 · P3 · themes/phone — The browser bar stays midnight blue in light themes
- **Evidence:** probes `theme-color after paper` (`#12161f`); shots/shell--boot--390x844.png
- **Wrong:** light themes open with a dark flash and keep a dark browser bar.
- **Fix:** set `meta[name=theme-color]` to the computed `--bg` whenever the theme changes; read the stored theme in a small inline script in `index.html` before first paint.
- **Accept:** with paper, the meta value equals the page background, and the boot shot is light.
- **Where:** index.html:9; src/ui/App.tsx:85
- **Effort:** S

### F-46 · P3 · typing — No Caps Lock warning
- **Evidence:** shots/typing--errors--1440x900.png (every letter wrong looks like this); no `getModifierState` in the source
- **Wrong:** with Caps Lock on, every key is red and nothing says why.
- **Fix:** in `onKeyDown`, read `e.getModifierState('CapsLock')` and show "Caps Lock is on" in the space kept by F-11.
- **Accept:** the notice appears and clears with the key, with no layout shift.
- **Where:** src/ui/TypingTest.tsx (`onKeyDown`)
- **Effort:** S

## Per-screen verdicts

- today — **POLISH** good structure; one card overflows and the date is always English
- shell — **RETHINK** failure states only; the navigation is sound
- library-words — **POLISH** align the filters
- library-books — **POLISH** one primary, and a way out of empty filters
- library-code — **POLISH** padding collision, one primary
- library-prompts — **RETHINK** the filters; the cards are fine
- library-shell — **RETHINK** the filters; the cards are fine
- library-custom — **POLISH** Start is covered on phones
- typing — **POLISH** a strong core; fix F-02, F-05, F-09 and F-11 first
- results — **RETHINK** no peak
- academy — **POLISH** explain goals and locks
- academy-drills — **POLISH** small wording and list fixes
- academy-mastery — **POLISH** empty state and phone overflow
- lesson — **SHIP** once F-08 lands; the best screen in the app
- shadow — **POLISH** desktop good; phone hides the demonstration
- progress — **RETHINK** no main metric, far too long; its empty state is good
- settings — **POLISH** fix the number field and separate Reset

### Journeys

- **J1 First visit → value — POLISH.** One press from the first screen to the text is excellent. Momentum dies when the language is wrong (F-24) and when the text jumps (F-11). Peak: first results, currently flat (F-14).
- **J2 Core loop — POLISH.** Enter → next run is excellent. The end is weak: Results does not say whether this run was better (F-14), and timed runs do not count (F-02).
- **J3 Learn from zero — POLISH.** The strongest journey. It breaks at the last stage, where a passed sprint reads as failed (F-08).
- **J4 Fix a weak key — POLISH.** Heatmap key → practise is a great idea, but it sits far down a very long page (F-19), and Results never says whether that key improved.
- **J5 Recover from error — RETHINK.** Three of four cases fail: missing page (F-03), damaged save (F-01), blurred run (F-09). Only the storage-full banner speaks, and it sends the user elsewhere (F-30).

## Fix-run notes

1. **Data first:** F-01, then F-02. Both edit `store.ts`. Add their tests before touching any screen. F-24 edits the same loader.
2. **Typing screen together:** F-10 before F-09 (F-09 creates more pauses), then F-05, F-11, F-12, F-13, F-46. F-46 uses the space F-11 keeps.
3. **One-line fixes, any order:** F-03, F-04, F-06, F-07, F-08, F-18, F-20, F-26 to F-32.
4. **Results:** F-14 and F-34 rewrite the same block; do them in one change, after F-02 and F-08.
5. **Progress:** F-19 last. It reuses the tab strip from F-15 and the arrow keys from F-21.
6. F-33 touches most of `styles.css`; run it alone and compare all shots. F-25 and F-35 to F-37 touch the same Library files.
7. Every new sentence needs entries in `src/ui/lang/{ar,de,es,fr}.ts`; have a native reader check them.
8. Every push to `master` deploys the site. Work on a branch.

## Signature moments (delight backlog)

1. **Ghost caret:** a faint second caret replays your best run on the same text, like the ghost car in Mario Kart time trials. (typing)
2. **The key you fixed:** after a weak-key drill, that key on the drawn keyboard fades from red to its finger colour, with "e: 82% → 95%". Reference: Duolingo's skill repair. (results)
3. **A line to keep:** after a book passage, set its best sentence large, in the reading font, with author and title, like Readwise's daily quote. (results)
4. **Hands that settle:** on a perfect lesson, the hands return to the home row and rest, like the finished-ring beat in Apple Fitness. Skipped with reduced motion. (lesson)
5. **The closing page:** four dailies done turns the section into one quiet card with today's text, code, prompt and command, like the Wordle share card. (today)

## Cross-screen systems

- **Spacing:** steady inside cards. Violations: `.welcome-layout` touches its neighbour, `.path` has no padding, card buttons do not align.
- **Type:** five tokens defined, 18 sizes in use (F-33).
- **Color:** accent and semantic colours are used consistently, and all eight themes hold. Violations: accent on up to 27 buttons (F-25), and opacity used to mean "muted" (F-31).
- **Iconography:** one stroke set at consistent sizes, no emoji. Good.
- **Motion:** short, eased, and reduced motion is respected. Violations: the first-key jump (F-11) and Shadow's unseen autoplay (F-17).
- **Navigation/flow:** five clear destinations, one active item, working number shortcuts. Violations: hidden active tabs on phones (F-15), dead-end filters (F-23), Progress with no inner navigation (F-19).

## Out-of-scope notes

- `index.html:19`: the social image URL is relative, so link previews will not find it.
- The Pages workflow deploys without running the tests.
- The main bundle is 583 kB; the build warns about it.
- `src/stats/goals.ts:33-39`: fixed 24-hour steps can miscount a streak across a clock change, and a goal of 0 minutes would loop forever (read from the code, not reproduced); `:77,80` use UTC days while the rest uses local days.

## Coverage appendix

The full matrix is `audit/COVERAGE.md`. All 17 screens were captured at both sizes and judged.

17 screens · 82 states · 141 cells ✅ · 2 waived · 243 shots (full-page and motion frames included) · 58 axe scans (rules hit: `color-contrast`, `role-img-alt`) · 0 server entities created.

- **Waived:** settings/reset-confirm at both sizes. It is a native browser dialog that cannot be photographed; its text is in `probes.txt`.
- **Themes:** all 8 on Today; paper also on typing. Other screens were seen only in midnight.
- **Not covered:** real phones, Safari and Firefox, screen reader listening tests, and the quality of the translations.
