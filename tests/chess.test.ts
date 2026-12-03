import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Chess,validateFen} from '../src/vendor/chess';
import {attacks,focusAttacks,level,squares,whiteScore,pvSan} from '../src/chess';
import {parseInfo,parseBestMove} from '../src/engine';
import {filterLibrary,formatClock,historyRows,importLibraryGame,makeLibraryGame,parsePgnData,terminalResult,timeoutResult} from '../src/platform';
import {openingData,openings,matchingOpening} from '../src/openings';
import {puzzles} from '../src/puzzles';
import {pins,validPosition} from '../src/position';
import {availableCastling,boardFromFen,boardToFen,placeEditorPiece} from '../src/editor';

test('game library preserves the entire timeline even when saved while viewing an earlier move',()=>{
 const data={start:new Chess().fen(),moves:['e4','e5','Nf3'],cursor:1};
 const record=makeLibraryGame(data,{title:'My study',white:'Alice',black:'Bob',tags:['Openings']});
 assert.equal(record.data.cursor,1);assert.equal(record.data.moves.length,3);
 const restored=parsePgnData(record.pgn);assert.deepEqual(restored.data.moves,data.moves);
 assert.equal(restored.headers.White,'Alice');assert.equal(restored.headers.Black,'Bob');
 data.moves.push('Nc6');assert.equal(record.data.moves.length,3,'records must not share the mutable timeline');
});
test('PGN library import retains a custom starting FEN, black first move, players and result',()=>{
 const game=new Chess('4k3/3p4/8/8/8/8/4P3/4K3 b - - 0 23');game.move('d5');game.move('e4');
 game.header('White','Player A','Black','Player B','Result','1/2-1/2','Event','Study game');
 const record=importLibraryGame(game.pgn());
 assert.equal(record.data.start,'4k3/3p4/8/8/8/8/4P3/4K3 b - - 0 23');
 assert.deepEqual(record.data.moves,['d5','e4']);assert.equal(record.white,'Player A');assert.equal(record.result,'1/2-1/2');
 assert.equal(new Chess(record.fen).fen(),game.fen());
});
test('game archives preserve a recorded nonterminal result and standard PGN time control',()=>{
 const game=new Chess();game.move('e4');game.header('White','A','Black','B','Result','1-0','TimeControl','180+2');
 const record=importLibraryGame(game.pgn());
 assert.equal(record.result,'1-0');assert.equal(record.timeControl,'3 + 2');
 const updated=makeLibraryGame(record.data,{...record,notes:'A resignation, not checkmate'});
 const headers=parsePgnData(updated.pgn).headers;
 assert.equal(headers.Result,'1-0');assert.equal(headers.TimeControl,'180+2');
});
test('library filters combine actual player, tags, favorites, and game type',()=>{
 const data={start:new Chess().fen(),moves:['e4'],cursor:1};
 const a=makeLibraryGame(data,{title:'Italian notes',white:'Alice',mode:'engine',favorite:true,tags:['Opening']}),b=makeLibraryGame(data,{title:'Endgame',white:'Bob',mode:'local',tags:['Practice']});
 assert.deepEqual(filterLibrary([a,b],'alice','engine',true,'Opening').map(game=>game.id),[a.id]);
 assert.equal(filterLibrary([a,b],'','local',true,'all').length,0);
 assert.deepEqual(filterLibrary([a,b],'practice','all',false,'all').map(game=>game.id),[b.id]);
});
test('recorded results distinguish checkmate, stalemate and timeout without mating material',()=>{
 const game=new Chess();for(const move of ['f3','e5','g4','Qh4#'])game.move(move);
 assert.deepEqual(terminalResult(game),{result:'0-1',reason:'Checkmate'});
 assert.deepEqual(terminalResult(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')),{result:'1/2-1/2',reason:'Stalemate'});
 assert.equal(timeoutResult(new Chess('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'),'w').result,'1/2-1/2');
 assert.equal(timeoutResult(new Chess(),'w').result,'0-1');
});
test('clock display rounds fractional remaining seconds and never displays negative time',()=>{
 assert.equal(formatClock(59.1),'1:00');assert.equal(formatClock(60),'1:00');assert.equal(formatClock(.1),'0:01');assert.equal(formatClock(-3),'0:00');
});
test('history aligns a black-to-move custom setup to its actual move number',()=>{
 const rows=historyRows({start:'4k3/3p4/8/8/8/8/4P3/4K3 b - - 0 23',moves:['d5','e4','d4'],cursor:3});
 assert.equal(rows[0].number,23);assert.equal(rows[0].white,null);assert.equal(rows[0].black?.san,'d5');assert.equal(rows[1].number,24);assert.equal(rows[1].white?.index,1);assert.equal(rows[1].black?.san,'d4');
});
test('computer play reads the returned bestmove including underpromotions',()=>{
 assert.equal(parseBestMove('bestmove e2e4 ponder e7e5'),'e2e4');assert.equal(parseBestMove('bestmove a7a8n'),'a7a8n');assert.equal(parseBestMove('bestmove (none)'), '');assert.equal(parseBestMove('info depth 3 pv d2d4'),'');
});
test('all opening reference lines replay legally and identify their longest named prefix',()=>{
 openings.forEach((opening,index)=>{const data=openingData(index);assert.deepEqual(data.moves,opening.moves);assert.equal(matchingOpening(data)?.name,opening.name)});
 assert.equal(matchingOpening({start:'4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',moves:[],cursor:0}),null);
});

test('custom board serializes pieces, empty ranks, turn, and metadata',()=>{
 const board={e1:'wk',e8:'bk',d4:'wq',a7:'bp'};
 const fen=boardToFen(board,'b','-','-');
 assert.equal(fen,'4k3/p7/8/8/3Q4/8/8/4K3 b - - 0 1');
 assert.equal(validPosition(fen),null);
 assert.deepEqual(boardFromFen(fen),board);
 assert.equal(boardToFen(boardFromFen(new Chess().fen()),'w','KQkq'),new Chess().fen());
});

test('editor palette copies pieces while board drags move, replace, or remove them',()=>{
 const board={e1:'wk',e8:'bk',a1:'wr',a8:'br'};
 const placed=placeEditorPiece(board,'wn','c3');
 assert.equal(placed.c3,'wn');assert.equal(board.a1,'wr');
 const moved=placeEditorPiece(placed,'wr','a8','a1');
 assert.equal(moved.a1,undefined);assert.equal(moved.a8,'wr');assert.equal(placed.a8,'br');
 assert.equal(placeEditorPiece(moved,'wr',null,'a8').a8,undefined);
 assert.deepEqual(placeEditorPiece(moved,'wk','e1','e1'),moved);
});

test('editing clears castling rights when a required king or rook is removed',()=>{
 const board=boardFromFen(new Chess().fen());
 assert.equal(availableCastling(board,'KQkq'),'KQkq');
 const moved=placeEditorPiece(board,'wr','h3','h1');
 assert.equal(availableCastling(moved,'KQkq'),'Qkq');
 assert.equal(availableCastling(placeEditorPiece(moved,'wk','e3','e1'),'Qkq'),'kq');
});

test('custom setups cannot start analysis without kings or with illegal pawn placement',()=>{
 assert(validPosition(boardToFen({},'w')));
 assert(validPosition(boardToFen({e1:'wk',e8:'bk',a8:'wp'},'w')));
 assert(validPosition(boardToFen({e1:'wk',e2:'bk'},'w')));
 const unfinished={e1:'wk',d1:'wk',a8:'wp'};
 assert.deepEqual(boardFromFen(boardToFen(unfinished,'w')),unfinished);
});
test('pawn attacks empty diagonals, never its forward move',()=>{const g=new Chess();const m=attacks(g);assert(m.d3.w.some(a=>a.square==='e2'));assert(!m.e3.w.some(a=>a.square==='e2'));assert(g.moves({square:'e2'}).includes('e4'));});
test('selected pawn heatmap excludes attacks from neighboring pawns on its forward squares',()=>{
 const map=attacks(new Chess()),focused=focusAttacks(map,'e2');
 assert.equal(map.e3.w.length,2);
 assert.deepEqual(squares.filter(s=>focused[s].w.length),['d3','f3']);
 assert.equal(focused.e3.w.length,0);assert.equal(focused.e4.w.length,0);
 assert.equal(map.e3.w.length,2,'focusing must preserve the whole-board map');
 const black=focusAttacks(map,'e7');
 assert.deepEqual(squares.filter(s=>black[s].b.length),['d6','f6']);
 assert.equal(black.e6.b.length,0);assert.equal(black.e5.b.length,0);
});
test('a blocked pawn defends friendly diagonal pieces and never the piece directly ahead',()=>{
 const game=new Chess('4k3/8/8/8/3RNR2/4P3/8/4K3 w - - 0 1');
 const map=focusAttacks(attacks(game),'e3');
 assert.equal(map.d4.w.length,1);assert.equal(map.f4.w.length,1);assert.equal(map.e4.w.length,0);
 assert.equal(game.moves({square:'e3'}).length,0);
});
test('edge-file pawn defense stops at the board edge in both directions',()=>{
 const map=attacks(new Chess('4k3/7p/8/8/8/8/P7/4K3 w - - 0 1'));
 assert.deepEqual(squares.filter(s=>focusAttacks(map,'a2')[s].w.length),['b3']);
 assert.deepEqual(squares.filter(s=>focusAttacks(map,'h7')[s].b.length),['g6']);
});
test('slider includes friendly blocker as defended, without attacking through it',()=>{const g=new Chess('4k3/8/8/8/8/8/P7/R3K3 w - - 0 1'),m=attacks(g);assert(m.a2.w.some(a=>a.square==='a1'));assert(!m.a3.w.some(a=>a.square==='a1'));});
test('pinned knight geometrically attacks but has no legal moves',()=>{const g=new Chess('k3r3/8/8/8/8/8/4N3/4K3 w - - 0 1');assert(attacks(g).f4.w.some(a=>a.square==='e2'));assert.equal(g.moves({square:'e2'}).length,0);});
test('king cannot move into attack',()=>{const g=new Chess('4k3/8/8/8/8/8/r7/4K3 w - - 0 1');assert(!g.moves({square:'e1',verbose:true}).some(m=>m.to==='e2'));});
test('castling moves the rook',()=>{const g=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');g.move('O-O');assert.equal(g.get('f1')?.type,'r');assert.equal(g.get('g1')?.type,'k');});
test('en passant removes the captured pawn',()=>{const g=new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');g.move('exd6');assert.equal(g.get('d5'),undefined);assert.equal(g.get('d6')?.color,'w');});
test('position validation accepts en passant for both sides and still rejects a missing target pawn',()=>{
 assert.equal(validPosition('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'),null);
 assert.equal(validPosition('4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1'),null);
 assert(validPosition('4k3/8/8/4P3/8/8/8/4K3 w - d6 0 1'));
});
test('promotion supports underpromotion',()=>{const g=new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');g.move({from:'a7',to:'a8',promotion:'n'});assert.equal(g.get('a8')?.type,'n');});
test('contested square keeps distinct attacker identities',()=>{const m=attacks(new Chess('4k3/8/2n5/8/3P4/8/8/4K3 w - - 0 1'));assert.equal(m.e5.w[0].square,'d4');assert.equal(m.e5.b[0].square,'c6');});
test('counts above seven retained while shade caps at seven',()=>{const g=new Chess('7k/8/8/2BRB3/2R1R3/2BRB3/8/K7 w - - 0 1');const m=attacks(g);assert.equal(m.d4.w.length,8);assert.equal(level(m.d4.w.length),7);assert.equal(level(0),0);});
test('flipping only reorders squares',()=>{const m=attacks(new Chess());assert.equal(squares[0],'a8');assert.equal([...squares].reverse()[0],'h1');assert.equal(m.d3.w.length,2);});
test('undo and replay restore the exact position',()=>{const g=new Chess();g.move('e4');const f=g.fen();g.move('e5');const san=g.undo()!.san;assert.equal(g.fen(),f);g.move(san);assert.equal(g.history().join(' '),'e4 e5');});
test('imports reject missing kings and accept valid PGN',()=>{assert(!validateFen('8/8/8/8/8/8/8/8 w - - 0 1').ok);const g=new Chess();g.loadPgn('1. e4 e5 2. Nf3 Nc6');assert.equal(g.history().length,4);});
test('evaluation and mate scores use White perspective',()=>{assert.equal(whiteScore(130,'b'),-130);const l=parseInfo('info depth 12 multipv 1 score mate -3 nodes 321 pv e7e5','8/8/8/8/8/8/8/8 b - - 0 1')!;assert.equal(l.score,3);assert.equal(l.mate,true);});
test('PV converts to legal SAN and stops on invalid moves',()=>{assert.deepEqual(pvSan(new Chess().fen(),['e2e4','e7e5','xxyy']),['e4','e5']);});
test('all training FENs are valid and tactical solutions are verified',()=>{for(const p of puzzles)assert.equal(validPosition(p.fen),null,p.title);const fork=new Chess(puzzles[3].fen);assert.equal(fork.move('Nd6+').san,'Nd6+');assert(attacks(fork).b7.w.some(a=>a.square==='d6'));assert.equal(pins(new Chess(puzzles[4].fen))[0].piece,'e2');const skewer=new Chess(puzzles[5].fen);assert.equal(skewer.move('Ra1+').san,'Ra1+');assert(new Chess(puzzles[2].fen).moves({square:'e1',verbose:true}).some(m=>m.to==='d1'));assert.equal(attacks(new Chess(puzzles[6].fen)).d4.w.length,2);});
test('position validation rejects impossible metadata and illegal previous checks',()=>{assert(validPosition('4k3/8/8/8/8/8/8/4K3 w K - 0 1'));assert(validPosition('4k3/8/8/8/8/8/8/4K3 w - d6 0 1'));assert(validPosition('4k3/8/8/8/8/8/4R3/4K3 w - - 0 1'));});
