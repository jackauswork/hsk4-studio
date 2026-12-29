# HSK 4 Studio

**All four skills, one calm app.** HSK 4 Studio is an offline-first Expo and React Native course app for practical Chinese study. It combines a searchable 128-word vocabulary bank, spaced repetition, grammar lessons, reading and listening comprehension, 12 guided writing prompts, and 2 timed practice tests. It also includes 24 grammar patterns, 3 reading passages, and 2 listening conversations.

## Screens

- **Learn:** daily plan, streak, course progress, and continue action
- **Practice:** vocabulary, flashcards, grammar, reading, listening, and writing
- **Test:** timed multi-section HSK 4 practice tests with score breakdown
- **Progress:** weekly streak calendar, skill accuracy, and review word list
- **Settings:** daily goal, hanzi size, tone colors, reset action, and app details

## Run locally

```sh
npm install
npm start
npm run web
```

## Build for stores

Install and configure EAS CLI, sign in with your Expo account, then run `eas build:configure`. Build the iOS app with `eas build --platform ios` and Android app with `eas build --platform android`. Submit the resulting binaries with `eas submit --platform ios` or `eas submit --platform android` after setting up the store accounts and credentials.

## Data provenance

Lesson content is bundled as plain JavaScript under `data/` and needs no network connection. Vocabulary and grammar are original educational material curated against commonly taught HSK 4 vocabulary and grammar scope. Reading passages, dialogues, prompts, model responses, and practice questions were authored for this app. This package does not include licensed exam papers or recordings; listening playback uses the device’s `expo-speech` Mandarin voice.

## QA checklist

| # | Check | Status |
|---:|---|---|
| 1 | Expo Router opens the Learn home tab | Ready |
| 2 | Five primary tabs are available | Ready |
| 3 | Vocabulary search covers hanzi, pinyin, English, and Vietnamese | Ready |
| 4 | Vocabulary cards show example sentences and speech playback | Ready |
| 5 | Flashcard session supports spaced review actions | Ready |
| 6 | Grammar lessons include examples and interactive drills | Ready |
| 7 | Reading and listening questions show immediate feedback | Ready |
| 8 | Writing tasks include model responses and self-review | Ready |
| 9 | Tests include timed sections and skill breakdown | Ready |
| 10 | Web production export completes | Passed |

## Screenshots (web export)

Run `python3 -m http.server 4180 --directory dist` and open http://127.0.0.1:4180 — the SPA needs a fallback-to-index server for routes like `/vocabulary`.
