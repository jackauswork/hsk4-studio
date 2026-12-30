Fix three real defects found by browser testing. Do not restyle anything; keep the existing visual language.

1. Pinyin search is diacritic-sensitive. In app/vocabulary.js the filter uses
   (w.hanzi+w.pinyin+w.en+w.vi).toLowerCase().includes(q.toLowerCase()).
   A learner on an ASCII keyboard typing "anquan" finds nothing because the data
   stores "ānquán". Add a small helper (lib/search.js) that strips tone marks and
   other diacritics from both sides (NFD + remove \p{M}), lowercases, and also
   collapses spaces. Use it in vocabulary search. "anquan", "ānquán", "安全" and
   "arrange" must all find 安全 / 安排 respectively. Keep hanzi matching exact.

2. Nothing persists. Flashcard position resets on reload, Settings choices reset,
   and Progress shows hard-coded numbers (42% on Home, 38% + 68/82/74% accuracy on
   Progress). Add lib/store.js on top of @react-native-async-storage/async-storage
   (already installed) with get/set JSON helpers and a subscribe mechanism, and
   lib/progress.js that owns real study state:
     - cardsSeen, cardsKnown (again/good/good/easy grading counts by interval)
     - reviewedToday with a date key, so a daily count resets on a new day
     - streak computed from distinct study dates
     - per-skill attempts/correct so accuracy is measured, not invented
   Flashcards must write to it on every grade and restore the card index on mount.
   Home's ring, "Review N words", and the streak badge must be derived from this
   state (0% and "Review 12 words" is correct on a fresh install). Progress screen
   must render measured values, and show an honest empty state ("No sessions yet")
   instead of fabricated percentages.

3. Settings claims features the app does not have. Add a real dark mode and a real
   daily reminder:
     - Dark mode: add a dark palette to theme/theme.js and a ThemeContext in
       lib/ui.js (or lib/theme-context.js) that swaps theme.colors at runtime and
       re-renders the tree. Every screen must look right in dark mode: check
       contrast on cream/paper/ink/muted/line and on the jade and gold cards.
       Persist the choice.
     - Daily reminder: install expo-notifications for SDK 52, request permission on
       toggle, and schedule a repeating daily local notification at the chosen hour.
       On web, expo-notifications is unavailable: the toggle must still persist and
       show "Reminders work in the installed app" rather than silently doing nothing.
     - Hanzi size (Small/Medium/Large) must actually change the hanzi size on the
       flashcard and word cards, and persist.

Constraints: keep it Expo 52 + expo-router 4 + React 18. No new UI libraries.
After the edits run: npx expo export --platform web (baseUrl /hsk4-studio is already
set in app.json). Report exactly which files you changed and the export result.
