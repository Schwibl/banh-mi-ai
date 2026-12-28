# Banh Mi AI

A static client side browser clicker. You are an AI built to automate Banh Mi production. Ten one way levels zoom out from a tiny Da Nang stand to a galaxy of smiling sandwiches.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

## Deploy

The production build is a static Vite site. Point Vercel at this repository and use the default Vite settings. The build output lives in `dist`.

## Saves

Progress, language, achievements, and highscores live in `localStorage` under a compact base64url save with a version byte and CRC32 check. Version 2 kitchens migrate into the 10 level lunch without dropping highscores.
