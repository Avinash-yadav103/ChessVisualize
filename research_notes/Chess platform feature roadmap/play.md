# Chess.com play and community features

Research checked 2026-12-03 using official Chess.com support pages. This is a public-documentation inventory, not an exhaustive audit of authenticated screens. Recommendations below are engineering inferences for the current local-first React/Vite app.

## What belongs in the playing experience?

### Takeaway
Build a configurable new-game flow and reliable local play before networking. Chess.com's play experience combines opponents, time controls, assistance settings, and game lifecycle; it is much broader than an analysis board.

### Cited Findings
- Live play offers preset and custom time controls. Main time can specify minutes and seconds, plus per-move increment in seconds. The latest used time control becomes the default after several games. Distinct settings should be represented as values, not hard-coded labels. — [Time controls](https://support.chess.com/en/articles/8584509-how-do-time-controls-work-on-chess-com)
- Bot games are unrated. Players select color (White, Black, random), opponent, timed/untimed play, and options such as evaluation display, threat/suggestion arrows, move feedback, and engine lines. Chess.com has personality, adaptive, and adjustable-engine bot categories; its currently documented bot engine is Komodo. Our existing Stockfish engine should retain its accurate identity rather than imply equivalence to these personalities or claimed ratings. — [Playing bots](https://support.chess.com/en/articles/8614091-how-can-i-play-against-the-chess-com-bots)
- Board settings include piece/board themes, coordinates, notation, animation, move input method, castling interaction, move highlighting, sound, legal-move dots, and orientation. Play settings include resign/draw confirmation, focus mode, timestamps, premoves, auto-queen, low-time warning, challenge/chat filters, and automatic post-game analysis. Some settings are account/network dependent; many are purely local. — [Live Chess settings](https://support.chess.com/en/articles/8614003-how-do-i-manage-my-live-chess-settings)
- The mobile in-person mode supports a shared-device game, custom/standard/Chess960 setups, clocks, board flipping/orientation choices, and optional hints or engine lines. Treat pass-and-play as a complete mode with its own settings rather than making users configure it in an analysis footer. — [Play in Person](https://support.chess.com/en/articles/8583716-how-do-i-play-in-person-against-a-friend-on-the-app)
- Daily Chess assigns days per move rather than one clock budget for the whole game, and supports several concurrent games. Its custom challenges include opponent/friend choice, rating range, rated/unrated, color, takebacks in unrated games, and timeout/move-speed filters. — [Daily Chess](https://support.chess.com/en/articles/8588171-what-is-daily-chess)

### Inferences
- **Offline implementable now:** Play hub; local opponent mode; clear color selection; preset/custom clock and increment; bot search-strength selector accurately described as strength presets rather than invented Elo; orientation/auto-flip; result dialog; rematch; resign confirmation; save complete games with settings and outcomes; local game history and filters; optional assistance/analysis panels; low-time alert and auto-queen. These are recommendations inferred from the user-facing capabilities above.
- **Correctness prerequisites:** A clock should use elapsed monotonic time rather than trust one-second timer callbacks; increment is applied once to the mover; the clock freezes on termination; engine moves cease on timeout/resignation; browsing analysis history cannot silently change a live game. This is engineering inference, not a statement about Chess.com's implementation.
- **Offline prototype versus real service:** A local Daily-like notebook is possible, but calling it asynchronous multiplayer requires persistent remote games, player identity, notifications, and server-authoritative deadlines.

### Gaps
- No verified equivalence between the current Stockfish 10 depths and Chess.com bot ratings/personality styles. Avoid numeric strength claims without calibration.
- This research did not audit which premium settings are currently enabled for each account tier beyond explicit labels in the cited pages.

## What do online play, ratings, and competitive events require?

### Takeaway
Matchmaking, rated results, reconnection, and tournaments are service features, not frontend toggles. Deliver a playable invitation match with authoritative game state before promising competitive ladders or tournament parity.

### Cited Findings
- Live matchmaking pairs users requesting the same time control, begins with a narrow rating range, widens it to reduce waiting, considers color balance, and can separate accounts affected by fair-play concerns. Custom challenges expose rating limits, rated/unrated, and color preferences. Chess.com's service also chooses a server suited to the paired players. — [Live matchmaking](https://support.chess.com/en/articles/8639319-how-does-matchmaking-work-in-live-chess)
- Chess.com documents Glicko ratings with rating deviation (confidence), including changes in uncertainty after inactivity. It excludes unrated/aborted games and has particular rules for short Daily games. Initial ratings across Live time classes can be related, whereas Daily and Live do not carry over. — [Ratings](https://support.chess.com/en/articles/8566476-how-do-ratings-work-on-chess-com)
- Separate Bullet, Blitz, and Rapid pools depend on effective duration including increment, using an assumed 40 moves. A base clock alone is insufficient for selecting the pool; for example, the source categorizes 2|12 as Rapid because its estimate is 10 minutes. — [Live rating classes](https://support.chess.com/en/articles/8705367-why-are-there-different-ratings-in-live-chess)
- Tournament creation distinguishes club, club-versus-club, and link-accessible open tournaments. Swiss events are round based; Arenas are time based. Settings include rated/unrated, Standard/Chess960, time control, standard/opening/custom-FEN setup, start time, and entry requirements. Club creation rights depend on a coordinating role. The documented custom-FEN/opening setups make a tournament unrated. — [Live tournament creation](https://support.chess.com/en/articles/8609296-how-can-i-create-a-live-blitz-bullet-rapid-tournament)

### Inferences
- **Backend phase 1:** Accounts or secure guest identities; invite links; game records; server-validated moves; authoritative clocks; ordered move events; reconnect/resume; abandonment policy; rate limits. Begin with unrated standard chess.
- **Backend phase 2:** Presence, rated matchmaking pools, draw offers and takebacks, anti-abuse/reporting, persistent rating histories, game archive and statistics. Never create a pretend queue, opponents, live counts, or Elo changes from local-only data.
- **Backend phase 3:** Swiss pairing/standings and Arena scheduling; tournament entry rules; spectators and notifications; later team/club competitions. Use genuine game outcomes and idempotent result processing before changing ratings or event standings.
- **Fair-play boundary:** Existing engine analysis and assistance should remain available in analysis/bot/local learning modes; an online competitive mode needs a separate interface and clear rules about assistance. This is inferred product architecture, not an anti-cheat guarantee.

### Gaps
- Public help pages describe visible behavior, not Chess.com's internal queue, rating constants, network protocol, or anti-cheat algorithms. Do not claim to reproduce those systems exactly.
- New hosting costs, database/realtime provider, regional deployment, user scale, and moderation staffing are not decided by this research.

## Which community and variant features should come later?

### Takeaway
Separate standard-chess expansion from variants and community. Variants can change the legality model and engine compatibility; social features add durable relationships, permissions, and moderation work.

### Cited Findings
- The variants experience includes Play, challenge customization, lobby, Arenas, watch, leaderboards, archive filters, and friends. Listed games include Bughouse, Crazyhouse, King of the Hill, Three-check, Chess960, Fog of War, Blindfold, No Castling, Giveaway, Horde, and Atomic. Most variants are documented as web features; Standard/Chess960 availability differs between native apps and the variants service. — [Variants](https://support.chess.com/en/articles/8583983-how-do-i-play-chess-variants)
- Chess960 randomizes the back rank while requiring bishops on opposite colors and king between rooks. Castling ends with the traditional king/rook destination squares regardless of their initial squares; a shuffled FEN alone does not implement Chess960 correctly. — [Chess960 rules](https://support.chess.com/en/articles/8583977-what-is-chess-960-or-fischer-random-chess)
- Chess.com's community help inventory includes friend requests/removal, messages/inbox, game/friend chat, follows, clubs/roles/membership/admins, club chat/forums/challenges, blogs/forums, coaches, and streaming/broadcasts. This establishes feature families without asserting all their detailed behavior. — [Community help collection](https://support.chess.com/en/collections/6124217-community)

### Inferences
- **Early local options:** Blindfold display can reuse standard rules; No Castling needs an explicit rule restriction rather than only changed starting metadata. Do not label them supported until legal moves, game endings, PGN metadata, and engine support are verified.
- **Later rules engine work:** Chess960 castling, Crazyhouse drops, Atomic checks, and four-player play need dedicated legality/state handling and compatible analysis. Current standard chess.js plus standard Stockfish cannot be assumed to support them by changing a board setup.
- **Community order:** Friend invitations/presence, then messaging with blocking/reporting, then clubs and event administration, then posts/forums/broadcasts. Persist roles and permissions server-side; do not reintroduce unnecessary account barriers for local analysis and learning.
- **Suggested concrete first milestone:** Implement a dedicated Play page with configurable local/Stockfish games and real clocks, a complete game archive/results/rematch flow, and expanded board/assistance settings. It is useful immediately without a backend and forms reusable state for later online play.

### Gaps
- Exact current limits, tier entitlements, and authenticated UI details were not verified for every community feature.
- The user's preferred first feature family and whether online accounts should remain optional are being clarified by the parent agent.
