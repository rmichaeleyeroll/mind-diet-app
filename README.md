# MIND Diet

A simple MIND diet app for your phone. Track your weekly MIND score, find recipes, swaps and snacks, and keep a shopping list. Each person sets their own allergies and dislikes, and everything stays on their own phone.

Open it at https://rmichaeleyeroll.github.io/mind-diet-app/ and add it to your home screen.

Plain HTML, CSS and JavaScript. No build step. Content is in `data.js`. When you change any file, bump `VERSION` in `sw.js` so phones pick up the update.

General information only, not medical advice.

## Air fryer companion

`air-fryer/` is a separate, simpler app: MIND diet recipes for the air fryer, batch cooking plans, a step-by-step cook mode with timers, and air fryer basics. Open it at https://rmichaeleyeroll.github.io/mind-diet-app/air-fryer/. Content is in `air-fryer/data.js`. It has its own service worker: bump `VERSION` in `air-fryer/sw.js` when its files change.
