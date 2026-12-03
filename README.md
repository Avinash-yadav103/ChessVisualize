# ChessPressure

A responsive, local-first React and TypeScript chess workspace. All project files live directly in this repository root. No accounts, API keys, database, or server engine required.

## Run

Requires Node.js 22.

```sh
npm install
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173. Development and preview use localhost by default. Add `-- --host` when you want to test from another device on your network.

This is a standard standalone Vite project: no hosted-workspace integration, accounts, permission roles, or API credentials are needed. Choose Follow device, Light ivory, or Dark forest in Preferences. The header theme button and Shift+D switch appearances, and preferences are saved on this browser.

```sh
npm test
npm run build
npm run preview
```

Deploy the complete `dist/` directory on a static host. Serve `.js` as JavaScript. The engine is a same-origin classic Web Worker at `/engine/stockfish.js`; include `public/engine` in every build. No cross-origin isolation or SharedArrayBuffer headers are necessary. Root hosting is assumed; subpath hosting requires updating asset and worker URLs. The interface uses system fonts and makes no external font requests.

## Vercel deployment

`vercel.json` configures Vite, `npm ci`, and the `dist` output directory. The complete `public/engine` directory is included automatically. No environment variables are required.

After signing in to Vercel, run `vercel deploy --prod` from this directory. The project is connected to `Avinash-yadav103/ChessVisualize`; pushes to `main` trigger production builds. Commit the Vercel configuration and lockfile changes to retain the same setup in Git builds. Local credentials, build output, and screenshots are excluded from uploads.

## Working features

- Legal click and desktop drag moves, SAN entry, castling, en passant, promotion choice, check and game-ending status. chess.js handles legality and repetition history.
- Five heatmap modes, exact attacker identities and counts, seven editable green/red levels, capped shading with uncapped counts, independent side ownership, board flipping, coordinates and last-move marks.
- Dedicated square inspection, native hover tooltips, attacker arrows, legal captures and absolute-pin identification. Selected pieces show geometric influence separately from legal destinations.
- Pressure dashboard: contested/control squares, attacked and undefended pieces, material, center control, king-neighborhood pressure, open/semi-open files, and explicitly qualified outpost candidates.
- Real Stockfish 10, one to five candidate PVs, depth and node counts, White-perspective evaluation and mate scores, start/stop, best-move arrow, clickable variations and return to the main game.
- FEN/PGN imports, PGN download, mouse/touch drag-and-drop custom position editor, invalid diagram display with play and engine disabled, named local positions, notes, preferences, saved games, position URLs and PNG board export with legend.
- Dedicated local/computer game setup, five genuine Stockfish skill/search presets, side selection, ten time-control presets plus custom minutes/increment, elapsed-time clocks, pause/resume, takebacks, resignation, draw agreement, results, rematch and automatic game archival.
- Searchable game library with full replayable timelines, players/results/time controls, notes, favorites, collection tags, filters, sorting, PGN import and individual/bulk export. Existing saved positions restore their PGN history when available.
- Fourteen curated opening reference lines with legal SAN and explanatory ideas. No corpus statistics or win rates are invented.
- Configurable analysis depth, one to five engine lines, evaluation-bar and arrow visibility.
- Sequential game review with cancellation, local FEN/depth cache, clickable evaluation graph, and transparent evaluation-loss labels. No invented accuracy percentage.
- Seven validated board-vision exercises, hints, explanations and persistent progress. Device-aware light ivory and dark forest themes, three board palettes, two Unicode piece font styles, numeric accessibility markers, motion and sound preferences.

## Platform milestone and roadmap

The first platform milestone focuses on **play, analysis, and game management**. Open **Home** for shortcuts, **Play** for match setup, **Game library** for full games, and **Analysis board** for free analysis and the opening reference.

Clocks begin after the first move (or immediately when the computer plays White), measure elapsed monotonic time, add increment once per move, and pause explicitly. Local play offers draw agreement. Completed games archive automatically. History navigation is disabled during live play; use the explicit takeback action, which pauses the game and keeps elapsed clock time. Sessions restore locally after reload with their recorded remaining time; this is a local practice clock, not a server-authoritative competitive clock.

Use **Play this position** below the board to open setup with the current position selected. Bot presets are named local strength settings, with no claimed Elo calibration. Online matchmaking, accounts, ratings, tournaments, and social systems are future phases and are not simulated in this release.

The cited research and phased plan are in [Chess platform feature roadmap](reports/Chess%20platform%20feature%20roadmap.md), with detailed primary-source notes in `research_notes/Chess platform feature roadmap/`. Research covers Chess.com's publicly documented features; it is not a claim to have reproduced every signed-in or subscription feature.

`node scripts/browser-platform.cjs` checks configured games, genuine engine play, clocks/results, library/PGN, opening references, analysis controls, themes, persistence, and responsive layouts. Like the editor browser test, it accepts `BASE_URL` and `CHROME_PATH` and requires Playwright locally.

## Custom boards

Choose **Custom board** near the page heading, or **Edit position** below the board. Drag any white or black piece from its palette onto a square; palette pieces can be reused. Drag pieces between squares to move or replace them, or drop them in the removal area. Selecting a piece and tapping a destination also works with a keyboard or touch.

Clear the board to build from scratch, restore the starting position, flip the board, and choose whose turn it is. Castling checkboxes are enabled only when the required king and rook are present; editing removes incompatible castling rights and clears the en passant target. The advanced section lets you set an en passant target explicitly.

**Analyze position** loads a valid setup into free analysis and starts Stockfish. **Use position** loads it without starting the engine. Invalid setups show an explanation and can still be opened with **Use as diagram**, then reopened for editing. Analysis requires one king per side and a position accepted by the existing chess validator.

Run `node scripts/browser-editor.cjs` with Playwright installed for editor interaction checks. It defaults to localhost:5174; set `BASE_URL` to test another server and `CHROME_PATH` to choose a Chrome executable.

## Attack semantics

`src/chess.ts` calculates geometric attacks independently of legal moves. Pawns attack diagonally even when empty; kings attack neighboring squares; knights jump; sliders stop at and include their first occupied square. That first square can contain a friendly defended piece. Pinned pieces count geometrically. No attack is counted through a blocker.

Selecting a piece focuses the board heatmap on that piece by default when selected-piece influence is enabled. **Show whole board** restores the combined map; **Focus selected piece** isolates the selection again. Blue dots show legal non-capturing moves, blue rings show legal captures (including en passant), and outlined squares show geometric attacks or defense. The selection guide lists legal destinations and attacked/defended squares separately. A pawn never attacks or defends the squares directly ahead of it; those squares may be defended by other pieces in the whole-board view. Inspector and pressure statistics continue to describe the full position.

Every square stores separate White and Black attacker arrays with piece types and source squares. A count of 0 has no overlay, 1–6 uses the matching palette entry, and 7+ uses entry seven while preserving the actual count. Contested squares use a split diagonal overlay with distinct numeric markers. Difference mode subtracts opponent counts from friendly counts; it is a simple control metric, never an engine score. Color ownership follows My side and does not change when flipped.

The rules library separately enforces king safety. An undefended piece is not automatically lost. Outpost candidates are advanced squares supported by a pawn and not currently attacked by an enemy pawn; future pawn moves may invalidate them. King-area counts sum attacks across the king's neighboring squares, not distinct attacking pieces.

## Architecture

- `src/vendor/chess.ts`: unmodified official chess.js v1.0.0 source, BSD-2-Clause. Vendored to keep the application buildable when package networking is unavailable.
- `src/chess.ts`: direct attack map, shade levels, SAN/PV conversion and evaluation perspective.
- `src/position.ts`: authoritative game replay, FEN validation, pin/outpost calculations.
- `src/engine.ts`: debounced Worker lifecycle, UCI parsing, MultiPV, position-tagged results. Each position cancels the previous worker; late messages are ignored. Results are also tagged by FEN before presentation.
- `src/puzzles.ts`: validated training data.
- `src/persistence.ts`: guarded local browser storage.
- `src/App.tsx`: synchronized game timeline, interaction, editor, review, preferences and presentation. `GameData` (start FEN, SAN history, cursor) is authoritative; the displayed Chess instance is derived by replay. Variations preserve the main timeline and can be returned from.
- `public/engine/stockfish.js`: genuine Stockfish.js 10 single-thread asm.js engine from the official v10.0.2 source tree. This is executable engine code, never simulated evaluations.

Engine scores are converted from side-to-move to White perspective. Suggestions explain checks, captures, development from the home rank, changed control and newly added defenders using actual before/after boards. Engine PVs are replayed through the rules library to display legal SAN.

## Validation

`npm test` runs Node's test runner after bundling TypeScript with Vite's esbuild dependency. It checks pawn attacks versus moves, blockers, defense, pinned influence, king safety, castling, en passant, underpromotion, contested squares, counts above seven, orientation, undo/replay, FEN/PGN, evaluation orientation, all puzzle FENs, forks, skewers and pins.

`node scripts/engine-smoke.cjs` executes the real bundled engine in a Worker-like context and requires an evaluated UCI search and best move.

Browser QA lives in `scripts/browser-check.cjs` and `scripts/browser-extended.cjs`; these require Playwright and a Chrome executable. In this environment Playwright was recovered from the local package cache. For another host, install Playwright as a development tool and adjust the executable path. The tests cover desktop/mobile overflow, SAN, undo, inspection, real engine results, editing/imports, saved positions, board flipping, dragging, tapping, promotion and navigation.

`scripts/offline-install.cjs` is a Windows-specific development recovery tool for this session's read-only npm cache. Normal users should run `npm install`. It is not part of production.

## Review criteria

Completed searches use the same requested depth, thread count and MultiPV setting. The review cache key is FEN + depth. Evaluation loss compares consecutive White-perspective scores with the mover's color: 100–199 centipawns is a mistake and 200+ a major mistake. Mate transitions are excluded from these heuristic labels. Depth equality does not mean exhaustive tactical certainty. Graph data is only shown after actual search results exist.

## Known limitations

- The bundled engine is Stockfish **10**, not the latest release, and uses asm.js rather than WebAssembly. This self-contained build was obtainable despite session network restrictions. It provides real local analysis; search quality and speed are below modern Stockfish. Computer presets use UCI Skill Level, search depth, and thinking-time bounds. Analysis uses one CPU thread and one to five PVs; full-game review keeps three PVs. The engine?s returned bestmove is used for computer play, including reduced-skill choices.
- Touch uses tapping; HTML drag-and-drop is for mouse/desktop. Piece moves update instantly; reduced motion disables interface effects. There is no animated piece travel.
- Unicode piece designs depend on available system fonts. Both font-style options use the same Unicode artwork.
- Training is a curated seven-exercise starter set, not a full adaptive curriculum. There is no engine-graded candidate-comparison exercise yet.
- Review uses consecutive search scores, not a sophisticated move-classification or missed-opportunity system. Explanations do not invent threats or calculate an after-move evaluation delta. No exchange-evaluation-based tactical verdicts are made.
- Variations use a returnable branch rather than a full editable PGN variation tree. PGN export is the displayed main sequence; imported nested annotations/variations are not retained.
- Notes are an autosaved workspace scratchpad, and named saved positions include a note snapshot. Notes are not independently indexed by FEN. Local storage is browser/device-specific and can be cleared; export PGN for backups.
- Position validation covers syntax, kings/checks, pawns, counts, castling metadata and en passant consistency, not proof of full historical reachability.
- Diagram mode supports invalid king/piece arrangements, but ordinary game/review functions should be used with validated positions. Invalid diagrams are not persisted as playable games.
- PNG export always includes a palette legend. It does not include inspector/engine arrows.
- No online multiplayer, account synchronization, or cloud analysis.

## Licensing

This application is distributed under GPL-3.0-only; see `LICENSE` and `THIRD_PARTY_NOTICES.md`. The bundled engine's corresponding source is https://github.com/nmrugg/stockfish.js/tree/v10.0.2 (including `src/stockfish.asm.js` and its build scripts). The complete source tree can be obtained at https://github.com/nmrugg/stockfish.js/archive/refs/tags/v10.0.2.tar.gz. Retain the engine license and corresponding-source references when redistributing. chess.js retains its original copyright/license header.
