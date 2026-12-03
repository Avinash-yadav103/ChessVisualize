import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Chess,validateFen} from '../src/vendor/chess';
import {attacks,level,squares,whiteScore,pvSan} from '../src/chess';
import {parseInfo} from '../src/engine';
import {puzzles} from '../src/puzzles';
import {pins,validPosition} from '../src/position';
import {availableCastling,boardFromFen,boardToFen,placeEditorPiece} from '../src/editor';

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
test('slider includes friendly blocker as defended, without attacking through it',()=>{const g=new Chess('4k3/8/8/8/8/8/P7/R3K3 w - - 0 1'),m=attacks(g);assert(m.a2.w.some(a=>a.square==='a1'));assert(!m.a3.w.some(a=>a.square==='a1'));});
test('pinned knight geometrically attacks but has no legal moves',()=>{const g=new Chess('k3r3/8/8/8/8/8/4N3/4K3 w - - 0 1');assert(attacks(g).f4.w.some(a=>a.square==='e2'));assert.equal(g.moves({square:'e2'}).length,0);});
test('king cannot move into attack',()=>{const g=new Chess('4k3/8/8/8/8/8/r7/4K3 w - - 0 1');assert(!g.moves({square:'e1',verbose:true}).some(m=>m.to==='e2'));});
test('castling moves the rook',()=>{const g=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');g.move('O-O');assert.equal(g.get('f1')?.type,'r');assert.equal(g.get('g1')?.type,'k');});
test('en passant removes the captured pawn',()=>{const g=new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');g.move('exd6');assert.equal(g.get('d5'),undefined);assert.equal(g.get('d6')?.color,'w');});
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
