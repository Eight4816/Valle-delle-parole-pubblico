# La valle delle parole

A spaced-repetition trainer for Korean vocabulary, written for Italian speakers. The same source runs as an offline Android app, packaged with Capacitor 7, and as an installable progressive web app. Interface, code identifiers and the detailed build notes in [`LEGGIMI.md`](LEGGIMI.md) are in Italian. The app was built with LLM coding agents.

![Home screen, notebook view and timed mode](docs/screenshots.png)

## What the app does

Each Korean word is studied as two cards, recognition (Korean to Italian) and production (Italian to Korean); the learner either grades a recalled answer or types it in hangul. On top of the scheduler sits a light game layer: a word grows through five stages (seed, sprout, leaf, flower, fruit) as its intervals lengthen, and reaches the last one only when both directions are mature. Daily challenges, streaks, experience points and a timed mode keep sessions short and regular.

The app also includes:

- a card editor, which stores corrections and new cards as overlays on the base data, so that every change can be reverted;
- suspension of cards, a flag for words the learner does not know, which sends them to the front of the queue, and undo of the last grade;
- Korean pronunciation through the system text-to-speech engine;
- export and import of the whole study state as a JSON file;
- light and dark themes, and a layout adapted to narrow phones and to the on-screen keyboard of Android 15.

## Lexicon

The vocabulary sits in `www/lessico.js`, loaded before the main script: 60 basic words in three thematic groups, with meanings in Italian. Each entry has a Korean headword, one or more meanings, an optional note, a category and the index of its group; groups belong to collections, and their order sets the order in which new cards are introduced.

Another vocabulary can replace the file without any change to the code, provided it keeps the same names and structure. New entries must always be appended: the indices of `DATI` are the keys of the learner's progress, and moving them would attach a review history to the wrong word. For the same reason a duplicate is retired rather than deleted. Its index goes into `RITIRATI`, and `GEMELLO` names the surviving twin, to which a migration step (`riportaGemelli`) moves the review history of the retired card.

## Scheduling

The scheduler, `pianifica` in `www/index.html`, is a variant of SM-2 with four grades: again, hard, good and easy.

New cards pass through learning steps of 1 and 10 minutes. A good answer on the last step graduates the card to a 1-day interval, an easy one directly to 4 days. In review, the interval is multiplied by the ease factor on good, by 1.35 times the ease factor on easy and by 1.2 on hard; the ease factor starts at 2.5, falls by 0.15 on hard, rises by 0.12 on easy and is kept between 1.3 and 3.2. A lapse costs 0.2 of ease, cuts the interval to 45% of its value and sends the card back to a 10-minute relearning step. Intervals are capped at 365 days and receive a random fuzz of about 5% in either direction, so that cards learned together drift apart. The study day rolls over at 4 a.m.

## Architecture

The app is a single page, `www/index.html`, with markup, styles and scripts inline; the lexicon sits beside it in `www/lessico.js`. There is no framework and no build step for the web part, and study state lives in `localStorage`.

Capacitor serves `www/` inside an Android WebView from `https://localhost`, with every asset packed into the APK: after installation the app needs no network. The page detects the native shell and changes a few behaviors there. Google Fonts give way to local WOFF2 files (Gowun Batang for Korean, Nunito for Latin text), distributed under the SIL Open Font License, whose texts sit beside them in `www/fonts/`. Saved games go through Capacitor Filesystem and the Android share sheet, since the WebView ignores the `download` attribute. The service worker is skipped, the assets being local already. Speech, finally, goes through a small Java bridge (`MainActivity.java`, exposed to the page as `window.ValleVoce`) that calls Android's `TextToSpeech`: the WebView does not implement the Web Speech API. Outside Capacitor, `www/` remains a regular PWA with its manifest and service worker.

## Repository layout

```
www/index.html        the app: markup, styles, scheduler, game layer, storage
www/lessico.js        lexicon (60 words)
www/                  also fonts, icons, manifest and service worker
android/              Capacitor Android project (Gradle)
arte/                 SVG sources of the launcher icon and splash screen, with their render script
docs/                 screenshots
.github/workflows/    GitHub Actions workflow that builds the debug APK
LEGGIMI.md            detailed build and change notes (Italian)
```

## Building

### With GitHub Actions

Every push to `main` runs `.github/workflows/main.yml`, which installs the dependencies, copies the web assets into the Android project and builds a debug APK. The APK is attached to the run as the `valle-delle-parole-apk` artifact.

### Locally

The Android build needs JDK 17 or 21 and the Android SDK with `ANDROID_HOME` set, or a recent Android Studio; the project uses Android Gradle Plugin 8.7.

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
# output: android/app/build/outputs/apk/debug/app-debug.apk
```

### As a web app

Opening `www/index.html` in a browser is enough to try the app. Installing it as a PWA requires serving `www/` over HTTPS.

### Signing

The debug APK is signed with a fixed debug keystore, committed on purpose (`android/app/valle-debug.keystore`, with the standard public password `android`): successive builds thus install over each other without losing the saved game. The key is not meant for distribution; section 5 of `LEGGIMI.md` describes a release signing setup.
