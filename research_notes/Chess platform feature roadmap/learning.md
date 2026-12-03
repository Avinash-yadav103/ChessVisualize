# Chess.com learning and platform scope

Research checked against official pages on December 4, 2026 (Asia/Calcutta). Sources describe advertised public functionality; this is not a test of every signed-in or membership-gated interaction. No Chess.com content, assets, puzzle corpus, or proprietary scoring implementation was copied.

## Which puzzle and lesson capabilities define the learning experience?

### Takeaway
Chess.com's learning product contains multiple distinct training loops, not simply a board with a correct-square answer. A credible roadmap should separate tactics, guided instruction, and progress tracking.

### Cited Findings
- Rated puzzles maintain a puzzle rating separate from playing rating. The help page describes post-puzzle statistics such as target time, pass rate, attempts, and themes. Custom puzzles allow themes, rating ranges, and revisiting failed puzzles without rating or time pressure. — [Puzzles help, September 4, 2026](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com)
- Puzzle Rush offers three-minute, five-minute, and untimed survival sessions; three failed puzzles end the attempt. Puzzle Battle is competitive three-minute puzzle solving. Daily puzzles are another separate experience with daily refresh, explanatory feedback, results sharing, and discussion. — [Puzzles help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com), [Public Rush page](https://www.chess.com/puzzles/rush)
- Lessons offer an ordered learning path and a searchable library. The path includes New to Chess, Beginner, Intermediate, and Advanced levels, coach guidance, interactive exercises, and completion progress. The library can be filtered by topic, level, theme, or instructor. Older video lessons and the newer interactive path coexist; mobile library/path presentation can differ from the website. — [Lessons help, July 13, 2026](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com)

### Inferences
- After the current priority release, add a genuine move-sequence tactics mode with legal responses, stable puzzle IDs, theme/difficulty metadata, hints, retry, and explanatory solutions. Keep the existing seven square-identification exercises as board-vision training rather than presenting them as a complete tactics product. This distinguishes the training loops documented above. — [Puzzles help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com)
- Build local attempt history before ratings and competition. A locally computed exercise score must not be labeled equivalent to a Chess.com rating. Timed local rush can follow when enough independently authored or properly licensed positions exist. — [Puzzles help](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com)
- Author a small original rules/strategy curriculum with interactive board steps and completion states before attempting a broad video library. — [Lessons help](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com)

### Gaps
- No complete Chess.com puzzle database, proprietary puzzle rating algorithm, personalized recommendation algorithm, or coach implementation was available in these public sources. Do not imply equivalence.
- Membership limits change and are not useful as implementation acceptance criteria. The current help page and older promotional articles differ; avoid copying historic quotas.

## How do practice, endgames, and vision extend analysis?

### Takeaway
The most useful bridge from today's custom-board analysis to a broader training platform is playing selected positions against an adjustable engine, followed by targeted endgames and opening-line practice.

### Cited Findings
- Practice (formerly Drills) supports master-game positions, opening lines, themed drills, and custom positions. Users choose engine strength and playing color; the opening trainer constrains the opponent to the line being studied. Custom setups can come from FEN or a user's game. The full Practice product is not available in mobile apps, although mobile Drills are documented. — [Practice help, July 11, 2026](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com)
- Endgames organizes checkmates, pawn endings, minor-piece endings, rook endings, and other themes into Challenge, Practice, and Learn activities. Challenges use five positions and a timer, while practice repeats those positions; daily and 90-day leaderboards are described. — [Endgames help, November 13, 2025](https://support.chess.com/en/articles/8708978-how-do-i-practice-endgames)
- Vision offers coordinate recognition, move notation recognition, or a mixture. Users can show/hide edge coordinates, choose White/Black/mixed orientation, and identify squares against a time limit. — [Vision help, April 28, 2024](https://support.chess.com/en/articles/8615408-what-is-vision)

### Inferences
- First-release candidate: an explicit **Play this position** action from custom analysis, choosing color, bot strength, and clock. This reuses the current editor and engine instead of creating unrelated placeholder screens. — [Practice help](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com)
- Next learning release: original endgame presets (K+Q, K+R, two rooks, basic pawn endings), restart/flip/choose side, goal descriptions, and locally tracked completion. Add named opening-line rehearsal with deterministic replies separately from free engine play. — [Practice help](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com), [Endgames help](https://support.chess.com/en/articles/8708978-how-do-i-practice-endgames)
- A coordinate/notation sprint can run entirely locally and complements the application's pressure-map differentiator. Personal bests are feasible before accounts; public leaderboards need trustworthy server-side records. — [Vision help](https://support.chess.com/en/articles/8615408-what-is-vision)

### Gaps
- The sources do not specify engine-strength internals, validation of endgame training goals, or exact position datasets. These require independent design and testing.

## Which accessibility, mobile, and media capabilities belong in the wider roadmap?

### Takeaway
Accessibility should be part of the initial playing/analysis work. News, broadcast coverage, large video catalogues, and competitive training networks are later products with content and service dependencies.

### Cited Findings
- Settings distinguish board/piece appearance, move methods and animations, sounds, interface themes, gameplay behavior, coach feedback, and accessibility. Accessibility includes high-contrast board/piece presets and low-time warnings. — [Settings help, December 24, 2025](https://support.chess.com/en/articles/8615285-how-do-i-manage-my-settings)
- Chess.com's official May 2026 accessibility announcement describes screen-reader improvements across core pages and Android/iOS board support, while acknowledging incomplete coverage. The newer voice-control help documents English web voice input for Live/Daily moves and game commands, with microphone permission and audio feedback. — [Accessibility announcement](https://www.chess.com/blog/chesscom/screen-reader-now-compatible-with-core-chess-com-pages), [Voice-control help](https://support.chess.com/en/articles/12872404-how-do-i-make-moves-using-my-voice)
- Chess Today groups news, lessons, articles, videos, blogs, events, ChessTV schedules, a daily puzzle, and leaderboards. — [Chess Today](https://www.chess.com/today)
- The Events platform describes live/delayed game relays, cloud Stockfish, tablebases, schedules, standings/crosstables, voting, commentary streams, annotation tools, multi-game navigation, embedding, and dark/light modes. — [Official broadcast guide, updated July 22, 2025](https://www.chess.com/article/view/how-to-broadcast-your-games-on-chesscom)

### Inferences
- Include keyboard-first controls, descriptive square/move announcements, reduced motion, sufficiently large touch targets, visible focus states, high contrast, explicit capture/move markers, and optional low-time sounds in phase one. Voice input should remain opt-in and be tested against browser support and ambiguous notation. — [Settings help](https://support.chess.com/en/articles/8615285-how-do-i-manage-my-settings), [Voice-control help](https://support.chess.com/en/articles/12872404-how-do-i-make-moves-using-my-voice)
- Prefer complete mobile-web flows for the features actually shipped; do not assume a desktop feature automatically works well on touch or in a native wrapper. Chess.com's own documented app gaps illustrate the distinction. — [Practice help](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com), [Lessons help](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com)
- Roadmap sequence after playing/analysis/archive: (1) local learning/practice, (2) account-backed progress and competition, (3) professionally maintained media/events. Actual live coverage requires authorized game feeds and editorial content; showing a static news card does not deliver a broadcast platform. — [Chess Today](https://www.chess.com/today), [Official broadcast guide](https://www.chess.com/article/view/how-to-broadcast-your-games-on-chesscom)

### Gaps
- No exhaustive accessibility audit or native-app walkthrough was conducted. Public claims of screen-reader support do not establish complete WCAG conformance.
- Licensing, feed agreements, content operations, moderation, and broadcasting rights are unspecified by this feature research. No implementation or paid service was created.
