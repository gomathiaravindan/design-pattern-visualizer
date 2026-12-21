# Pattern Playground

Learn design patterns one step at a time. Each lesson starts with a real problem, shows the fix as an animated diagram, and walks through a short TypeScript example line by line, in plain English.

Built for self-study, interview revision and sharing with a team.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # checks every lesson's data
npm run build    # static site in dist/
```

## Using a lesson

- `←` / `→` move between steps, `R` replays the animation, `Space` plays all steps.
- Every step has its own link, for example `#/observer/6`, so you can share the exact step.
- The side panel has key points, when to use it, common mistakes and interview questions.

## Adding a pattern

1. Copy `src/patterns/observer.ts` to `src/patterns/<id>.ts` and change the content.
   - `nodes` and `edges` describe the diagram (canvas is 800 × 440).
   - Each step picks which nodes and edges to show, which to highlight, which edges get moving dots (`flow`), small speech bubbles (`notes`) and which code lines to highlight (`code`).
2. Add it to the `patterns` array in `src/patterns/index.ts`.
3. Run `npm test`. The tests catch missing ids, nodes outside the canvas and code line numbers that do not exist.

Writing guide: simple everyday examples, short sentences, plain English. Explain the problem before the pattern.

## Deploy

It is a static Vite site. On Vercel: **Add New Project → import this repo → Deploy** (framework preset: Vite). No settings needed.

## Premium (interview Q&A)

Interview questions are a paid feature. Free users see one sample question per pattern; the rest are locked with an "Unlock with Premium" prompt that links to `#/premium`.

- Access is decided in `src/premium.ts` (`usePremium()`). Right now nobody is premium in production, because sign-in and payments are not connected yet.
- In local development, open `http://localhost:5173/?premium=1` to preview the unlocked view (`?premium=0` to turn it off).
- Important: until answers are served from a backend that checks the subscription, they are still inside the public JavaScript bundle, so a technical user could read them. Moving them behind an API is part of adding payments.
