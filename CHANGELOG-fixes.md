# Fixes found by driving the app in a real browser

These were caught by `audit-app.mjs` (a scripted walkthrough that asserts on the
DOM after every interaction), not by reading the code.

## 1. Every navigation away from Home crashed
`expo-router` imports `query-string` v7 (`stringify`). The app declared
`query-string@10`, which is ESM-only and has no `stringify`, so the dependency
was hoisted over the router's copy. Result: tapping **Continue** threw
`TypeError: o.stringify is not a function` and the app went blank.
Fix: pin `query-string` to `7.1.3` in `package.json`.

## 2. Flashcards could not be graded on web
`next()` called `await Haptics.selectionAsync()` before advancing. On web
`expo-haptics` throws `Haptic.selectionAsync is not available on web`, so the
await never resolved and `setI` never ran — the review stayed on card 1 forever.
Fix: wrap the call in `buzz()`, which swallows the web error.

## 3. All 128 example sentences were one template
`data/vocabulary.js` built examples as `我觉得${word}很重要。`, which is
ungrammatical for most words (`我觉得安排很重要`). Fix: `data/examples.js` holds a
purpose-written sentence, pinyin, Vietnamese and English gloss for each of the
128 words, and the card shows the Vietnamese line first.
