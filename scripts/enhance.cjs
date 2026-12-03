const fs=require('fs');
let s=fs.readFileSync('src/App.tsx','utf8');
s=s.replace("import {useEngine,type Line} from './engine';","import {useEngine,type Line} from './engine';\nimport {puzzles} from './puzzles';\nimport {replay,validPosition,pins,outposts,type GameData} from './position';");
s=s.replace(/type GameData=\{start:string;moves:string\[\];cursor:number\};\n/,'').replace(/const puzzles=\[.*?\];\n/s,'').replace(/function replay\(data:GameData\)\{.*?return g;\}\n/,'');
s=s.replace("function playSan(value:string){if(diagram)return;","function playSan(value:string){if(diagram||(gameMode==='engine'&&game.turn()!==pref.my))return;");
s=s.replace("if(tool==='inspect'){setSelected(null);setTab('inspector');return}","if(tool==='inspect'){setSelected(null);setTab('inspector');return}if(gameMode==='engine'&&game.turn()!==pref.my)return;");
s=s.replace("function commit(value:string){if(resigned||", "function commit(value:string){if((gameMode!=='analysis'&&game.isGameOver())||resigned||");
s=s.replace("const valid=validateFen(input.trim());if(!valid.ok)throw new Error(valid.error);fresh(input.trim())", "const message=validPosition(input.trim());if(message)throw new Error(message);fresh(input.trim())");
s=s.replace("if(f&&f.length<200&&validateFen(f).ok)","if(f&&f.length<200&&!validPosition(f))");
s=s.replace('Stockfish.js source</a>','Stockfish.js 10 corresponding source</a>').replace('https://github.com/nmrugg/stockfish.js\"','https://github.com/nmrugg/stockfish.js/tree/v10.0.2\"');
s=s.replace('WebAssembly · CPU','Local worker · CPU');
// Mobile workspace navigation remains available when the sidebar is hidden.
s=s.replace('<div className="workspace"><div className="page-heading">',`<nav className="mobile-nav">{['Analysis board','Game review','Training','Saved positions'].map(label=><button key={label} className={page===label?'active':''} onClick={()=>{setPage(label);if(label==='Training'){fresh(puzzles[puzzle].fen);setRunning(false);setGameMode('analysis');setAnswer('')}else if(page==='Training')fresh();if(label==='Game review')setTab('engine')}}>{label==='Analysis board'?'Board':label==='Game review'?'Review':label==='Saved positions'?'Saved':label}</button>)}</nav><div className="workspace"><div className="page-heading">`);
// Add board keyboard focus movement without navigating game history.
s=s.replace('role="grid" aria-label="Interactive chessboard"','role="grid" aria-label="Interactive chessboard" onKeyDown={e=>{const offsets:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};if(offsets[e.key]){e.preventDefault();e.stopPropagation();const buttons=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(\'[role=gridcell]\'));const i=buttons.indexOf(e.target as HTMLButtonElement);buttons[Math.max(0,Math.min(63,i+offsets[e.key]))]?.focus()}}}');
// Expose pinned-piece facts and cautious outpost heuristics in the dashboard.
s=s.replace('<h3>Legal captures</h3>',`<h3>Pins & lines</h3><p>{pins(game).filter(p=>p.piece===inspect||p.attacker===inspect||p.king===inspect).map(p=>p.piece+' is pinned by '+p.attacker+' to the king on '+p.king+'.').join(' ')||'No absolute pin involving this square.'}</p><h3>Legal captures</h3>`);
s=s.replace('<div className="pressure-group"><h3>King-area pressure</h3>',`<div className="pressure-group"><h3>Potential outposts</h3><p>{outposts(game,pref.my).slice(0,8).join(', ')||'None by this heuristic.'}</p><p>Advanced squares defended by your pawn and not currently attacked by an opposing pawn. Future pawn moves may change this.</p></div><div className="pressure-group"><h3>King-area pressure</h3>`);
fs.writeFileSync('src/App.tsx',s);
