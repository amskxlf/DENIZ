# Learn Chess

A beginner's chess app: nine interactive lessons on a real board, six tactical puzzles,
a game against a coaching bot that explains what is threatened, and a local two-player board.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

## How it fits together

- `src/lessons/lessons.ts` — lesson steps, each a FEN position plus a goal (play this move, give mate, escape check).
- `src/puzzles/puzzles.ts` — puzzles as FEN plus a solution in SAN (scripted replies included).
- `src/lib/chessHelpers.ts` — legal moves, hanging-piece detection, mate-in-one search.
- `src/lib/engine.ts` — small alpha-beta bot with three levels (gentle / steady / tricky).
- `src/lib/coach.ts` — plain-language commentary: checks, captures, undefended pieces.
- `src/screens/` — Lessons, Puzzles, Coach, and Friend screens.
- `src/components/Board.tsx` — the board: tap a piece, then a highlighted square.

Rules, move generation and SAN all come from `chess.js`. Progress (lessons, puzzles, games) is kept in `localStorage`.

## Dev server hosts

`vite.config.ts` hardcodes no host allowlist: the dev server trusts extra hostnames passed in
`__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` (a single value, e.g. a preview proxy domain such as `.example.dev`).
