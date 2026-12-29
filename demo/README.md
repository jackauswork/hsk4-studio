# The demo film, and how it was checked

`hsk4-studio-demo.mp4` — 112 s, 1080×1920, H.264 + AAC.
It is a recording of **this app's web build**, not a mock-up: the phone frame is
drawn per captured frame, the captions are the narration text, and every
interaction is a real click at a 430×932 viewport.

| file | what it is |
| --- | --- |
| `audit-app.mjs` | the scripted walkthrough: 27 checks, one per screen plus the interactions that matter |
| `audit-report.json` | the run that produced the checks in the book chapter, with its real output |

## Reproduce the audit

```bash
npx expo export --platform web        # builds ./dist
node demo/audit-app.mjs http://127.0.0.1:8000/ ./audit-out
```

`audit-app.mjs` connects to a headless Chromium on port 9334
(`--remote-debugging-port=9334 --headless=new`). It asserts on the DOM after each
action, so a button that exists but does nothing is reported as a failure, not a
pass.

## What the audit caught that a build log never would

1. `expo-router` needs `query-string@7`; the app declared `@10`, which has no
   `stringify`. Every navigation died with a blank screen.
2. `Haptics.selectionAsync()` throws on web, and it was awaited *before* the
   state update, so flashcards could never be graded.
3. All 128 example sentences were one template (`我觉得X很重要`), which is
   ungrammatical for most words. `data/examples.js` now holds a real sentence per
   word, with pinyin and a Vietnamese gloss.

The film exists to make those fixes visible: it walks the same screens the audit
walks, in the same order.
