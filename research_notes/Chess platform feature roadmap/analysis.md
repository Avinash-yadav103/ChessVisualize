# Analysis and game management

Research checked 2026-12-04 against official Chess.com Help Center pages. Scope is public product behavior and implementation priorities; this is not an authenticated audit of every account tier or device.

## What analysis and review features should the platform support?

### Takeaway
Chess.com separates guided game review from open-ended self-analysis. The first release should make engine controls and saved game navigation more complete while preserving honest limits on what local evaluations mean.

### Cited Findings
- Self Analysis provides engine evaluations, lines, arrows and move feedback, with toggles for the evaluation bar, engine lines, suggestion arrows and feedback. Settings include browser/cloud engine choice, maximum depth and number of lines; interface settings control classifications, threats and hotkeys. Analysis with comments or alternate lines can be saved into collections. Cloud/deeper options have membership restrictions. [Game Analysis, updated October 20, 2026](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis)
- Guided Game Review includes an advantage graph, accuracy, move classifications, coach explanations, key moments and retry opportunities. It permits keyboard navigation, best-move display, suggested-line autoplay with a configurable delay, perspective selection, on-board move classification and time-spent display. Faster post-game analysis can disagree with a deeper review. Cloud Analysis runs on Chess.com servers. [Game Review, updated September 25, 2026](https://support.chess.com/en/articles/8584089-how-does-game-review-work)
- Chess.com describes accuracy as engine-relative move quality and identifies its algorithm as CAPS2. The public explanation does not provide an implementable complete formula. [Accuracy, updated June 21, 2025](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined)
- Board settings cover board color, piece artwork, backgrounds, movement method, movement animation and move sounds. Preset themes and individual settings coexist; event-specific themes can be disabled. [Board and pieces, updated September 23, 2026](https://support.chess.com/en/articles/8594320-how-do-i-change-my-background-board-and-pieces)

### Inferences
- Prioritize depth and MultiPV controls, evaluation/arrow visibility, replay speed, reliable variations, analysis cancellation and clear result provenance before attempting coach personalities.
- Keep existing centipawn-loss summaries explicitly described as heuristics. Do not rename a homegrown percentage to Chess.com Accuracy, claim a calibrated playing rating, or label moves Brilliant without a documented separate method.
- Browser Stockfish results should identify the engine/version and achieved depth; browser speed, different engines and different search settings can produce different assessments. The current bundled Stockfish 10 is a meaningful functional starting point, but does not establish parity with Chess.com cloud review.

### Gaps
- Public support pages do not expose the complete accuracy, Game Rating, Brilliant/Great/Miss classification, coach explanation or skill-point algorithms.
- The current app has no cloud analysis backend, account synchronization or audio coach. Those are separate product/architecture phases rather than missing presentation controls.
- Public browsing did not test every premium account state. Membership details are described only where necessary to distinguish local from hosted capabilities.

## What game history, library and opening workflows matter?

### Takeaway
A useful chess platform must preserve complete replayable games, organize them, and reconnect every saved game to analysis. A positions-only gallery is insufficient for game management.

### Cited Findings
- Game History has All, Favorites, Live, Daily, Bot and Coach tabs plus search and additional filters. The support page explicitly names date, time control, opponent, game result and game type as useful filters. Selected games can be analyzed, added to collections or downloaded as PGN; downloads support single and multiple games. Bot/Coach games have their own saving behavior and are private. [Game History, updated August 10, 2026](https://support.chess.com/en/articles/8598090-how-do-i-view-my-own-games)
- The Library organizes games and saved analyses into collections. Collections can be sorted or deleted, and selected games can be deleted within a collection. The support page notes a gradual transition toward Game Collections within Analysis, so navigation may differ during rollout. [Saved analysis and Library, updated January 24, 2026](https://support.chess.com/en/articles/8708966-how-do-i-find-my-saved-analysis)
- Game Explorer offers Master Games, own games and another member's games as database choices. Position-dependent move rows expose game counts and win/draw/loss distributions; clicking a move updates the position. Notable games can be previewed and added to analysis. [Game Explorer, updated July 24, 2025](https://support.chess.com/en/articles/8708732-how-do-i-use-the-game-explorer)

### Inferences
- First implement a local game library with stable IDs, timestamp, players, result, mode, time control, start FEN, SAN timeline, current cursor, PGN, note, favorite and collection. Restore the timeline rather than opening only the final FEN.
- Migrate current saved entries without deleting them. Existing records already store PGN, so restoring their move history is immediately valuable. Expose position-only records as positions and full PGNs as games; do not silently manufacture missing history.
- Search titles, players, notes and opening tags; filter by game/position, mode, favorites and collection. Sorting and export provide immediate value without a server.
- A starter opening book can be offline and curated. Real game counts, percentages and notable-game lists must come from an identified corpus. Never populate an explorer with made-up master-game statistics to mimic the target interface.
- Opening search and automatic opening identification are useful later additions, but the database coverage and ECO labeling must be explicit. A small repertoire is not a millions-of-games explorer.

### Gaps
- No licensed master-games corpus or opening-statistics service has been selected for this project.
- Public product behavior does not grant access to Chess.com's internal opening database, account histories, coach content or private collection API.
- Older broad feature articles say games are publicly searchable; current support explicitly distinguishes private Bot/Coach history. Use current Help Center distinctions rather than assuming every game type is public.

## What should the first release deliver and how should it be accepted?

### Takeaway
Given the user's stated priority of playing, analysis and game management, ship a coherent local play-to-review-to-library loop first, then add network services and data-backed opening exploration.

### Cited Findings
- Chess.com's documented analysis flow connects exploration, alternative lines and comments to saved collections. [Game Analysis](https://support.chess.com/en/articles/8583757-how-do-i-use-game-analysis)
- Its archive provides entry points to analysis, game collections and PGN download. [Game History](https://support.chess.com/en/articles/8598090-how-do-i-view-my-own-games)
- The current repository already has legal play, a local UCI engine, FEN/PGN import, a custom editor, heuristic review and local position saving. Local implementation evidence: `src/App.tsx`, `src/engine.ts`, `src/position.ts`, `src/persistence.ts` and `README.md` in this workspace.

### Inferences
Suggested release acceptance criteria (engineering recommendations, not claims of Chess.com parity):
1. A new-game panel selects local two-player or Stockfish, side, clock/increment, and engine strength without presenting fictitious rated opponents.
2. Timed play uses a monotonic elapsed-time clock, starts/stops under defined game rules, pauses on completion and records result reasons. Browsing the move history must not silently assign the live clock to a historical side.
3. Computer turns are gated by current position, active game state and side; stale worker replies never make a move in a new game.
4. Finishing or manually saving a game creates a durable, replayable library entry. Reopening preserves start FEN, moves, player names, notes and PGN metadata; existing saved positions still open correctly.
5. Library search, favorites, collections, sorting and individual export work after reload. Empty states explain how to add a game and deletion does not corrupt neighboring records.
6. Analysis exposes actual depth, line count and engine state. Reviewing a different game cancels prior work; cached results identify their search settings.
7. The new navigation and play configuration work on desktop and 320/390-pixel mobile screens in light and dark appearances. Existing custom-board and pawn-defense fixes remain covered by regression checks.
8. The release notes separate shipped features from planned online accounts, ratings, matchmaking, clubs, tournaments, coach systems and opening databases.

### Gaps
- This research cannot establish deadlines, operating costs or a final backend design without deployment constraints, expected concurrent players, budget and account requirements.
- Product parity needs ongoing validation because Help Center pages change and the Library is explicitly in a rollout transition.
