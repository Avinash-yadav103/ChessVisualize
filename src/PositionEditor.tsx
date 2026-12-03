import {useMemo, useRef, useState, type PointerEvent} from 'react';
import {Chess, type Color, type PieceSymbol} from 'chess.js';
import {ArrowLeftRight, Check, MousePointer2, RotateCcw, Trash2, Zap} from 'lucide-react';
import {glyphs, names, squares} from './chess';
import {availableCastling, boardFromFen, boardToFen, placeEditorPiece} from './editor';
import {validPosition} from './position';
import './editor.css';

type Props = {fen: string; palette: string; pieceStyle: string; onUse: (fen: string, analyze: boolean) => void; onDiagram: (fen: string) => void};
type Drag = {piece: string; source?: string; x: number; y: number; active: boolean};
const label = (piece: string) => `${piece[0] === 'w' ? 'White' : 'Black'} ${names[piece[1] as PieceSymbol]}`;

export default function PositionEditor({fen, palette, pieceStyle, onUse, onDiagram}: Props) {
  const [board, setBoard] = useState(() => boardFromFen(fen));
  const [turn, setTurn] = useState<Color>(fen.split(' ')[1] as Color);
  const [rights, setRights] = useState(fen.split(' ')[2]);
  const [ep, setEp] = useState(fen.split(' ')[3]);
  const [brush, setBrush] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const customFen = boardToFen(board, turn, rights, ep);
  const validation = useMemo(() => validPosition(customFen), [customFen]);
  const ordered = flipped ? [...squares].reverse() : squares;

  function updateBoard(next: typeof board) {
    setBoard(next); setRights(value => availableCastling(next, value)); setEp('-'); setSource(null);
  }
  function place(piece: string, destination: string | null, from?: string) {
    updateBoard(placeEditorPiece(board, piece, destination, from));
    setAnnouncement(destination ? `${label(piece)} placed on ${destination}.` : `${label(piece)} removed.`);
  }
  function startDrag(event: PointerEvent<HTMLButtonElement>, piece?: string, from?: string) {
    if (!piece || event.button !== 0 || brush === 'erase') return;
    suppressClick.current = false;
    drag.current = {piece, source: from, x: event.clientX, y: event.clientY, active: false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current) return;
    if (!current.active && Math.hypot(event.clientX - current.x, event.clientY - current.y) < 6) return;
    current.active = true;
    setGhost({...current, x: event.clientX, y: event.clientY});
    const element = document.elementFromPoint(event.clientX, event.clientY);
    setTarget(element?.closest<HTMLElement>('[data-editor-square]')?.dataset.editorSquare ?? (element?.closest('[data-editor-trash]') ? 'trash' : null));
  }
  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (current?.active) {
      suppressClick.current = true;
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const destination = element?.closest<HTMLElement>('[data-editor-square]')?.dataset.editorSquare;
      if (destination) place(current.piece, destination, current.source);
      else if (current.source && element?.closest('[data-editor-trash]')) place(current.piece, null, current.source);
    }
    drag.current = null; setGhost(null); setTarget(null);
  }
  function cancelDrag() {drag.current = null; setGhost(null); setTarget(null)}
  function clicked(action: () => void) {
    if (suppressClick.current) {suppressClick.current = false; return}
    action();
  }
  function squareClick(square: string) {
    if (brush === 'erase') {const next = {...board}; delete next[square]; updateBoard(next); return}
    if (brush) {place(brush, square); return}
    if (source) {if (source !== square) place(board[source], square, source); else setSource(null); return}
    if (board[square]) setSource(square);
  }
  function reset(start: string) {
    setBoard(boardFromFen(start)); setTurn(start.split(' ')[1] as Color); setRights(start.split(' ')[2]); setEp(start.split(' ')[3]); setSource(null); setBrush(null);
  }

  return <div className="custom-editor">
    <p className="editor-intro">Drag pieces onto the board, rearrange them freely, or drop them in the removal area. You can also select a piece and tap a square.</p>
    <div className="custom-editor-layout">
      <div>
        <div className="editor-board-toolbar"><span>{Object.keys(board).length} pieces on the board</span><button className="icon-btn" aria-label="Flip editor board" onClick={() => setFlipped(value => !value)}><ArrowLeftRight size={17}/></button></div>
        <div className={`setup-board ${palette} ${pieceStyle}`} role="group" aria-label="Custom position board">
          {ordered.map((square, index) => <button key={square} data-editor-square={square}
            className={`setup-square ${(Math.floor(index / 8) + index % 8) % 2 ? 'dark' : 'light'} ${source === square ? 'setup-selected' : ''} ${target === square ? 'setup-target' : ''}`}
            aria-label={`${square}, ${board[square] ? label(board[square]) : 'empty'}`} aria-pressed={source === square}
            onPointerDown={event => startDrag(event, board[square], square)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag}
            onClick={() => clicked(() => squareClick(square))}>
            {index % 8 === 0 && <span className="rank">{square[1]}</span>}{index >= 56 && <span className="file">{square[0]}</span>}
            {board[square] && <span className={`piece ${board[square][0] === 'w' ? 'white' : 'black'} ${ghost?.source === square ? 'setup-dragging' : ''}`}>{glyphs[board[square]]}</span>}
          </button>)}
        </div>
        <div className="setup-tools">
          <button className={`outline-btn ${brush === null ? 'setup-active' : ''}`} aria-pressed={brush === null} onClick={() => {setBrush(null); setSource(null)}}><MousePointer2 size={15}/> Move pieces</button>
          <button className={`outline-btn ${brush === 'erase' ? 'setup-active' : ''}`} aria-pressed={brush === 'erase'} onClick={() => {setBrush('erase'); setSource(null)}}><Trash2 size={15}/> Eraser</button>
        </div>
      </div>
      <div className="setup-sidebar">
        {(['w','b'] as const).map(side => <section className="setup-piece-set" key={side}><h3>{side === 'w' ? 'White pieces' : 'Black pieces'}</h3><div>
          {(['k','q','r','b','n','p'] as PieceSymbol[]).map(type => {const piece = side + type; return <button key={piece} aria-label={`Place ${label(piece)}`} aria-pressed={brush === piece} title={`Drag or select ${label(piece).toLowerCase()}`}
            className={`setup-palette-piece ${brush === piece ? 'setup-active' : ''}`} onPointerDown={event => startDrag(event, piece)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag}
            onClick={() => clicked(() => {setBrush(piece); setSource(null)})}><span className={`piece ${side === 'w' ? 'white' : 'black'}`}>{glyphs[piece]}</span><small>{names[type]}</small></button>})}
        </div></section>)}
        <button className={`setup-trash ${target === 'trash' ? 'setup-target' : ''}`} data-editor-trash aria-label="Remove selected piece" disabled={!source && !ghost}
          onClick={() => {if (source) place(board[source], null, source)}}><Trash2 size={20}/><span>Drop here to remove<small>Or select a board piece, then click here</small></span></button>
        <div className="setup-reset"><button className="outline-btn" onClick={() => {updateBoard({}); setRights('-'); setBrush(null)}}>Clear board</button><button className="outline-btn" onClick={() => reset(new Chess().fen())}><RotateCcw size={14}/> Starting position</button><button className="text-btn" onClick={() => reset(fen)}>Restore current position</button></div>
      </div>
    </div>
    <div className="setup-options"><label>Side to move<select aria-label="Side to move" value={turn} onChange={event => setTurn(event.target.value as Color)}><option value="w">White</option><option value="b">Black</option></select></label>
      <fieldset><legend>Castling rights</legend>{['K','Q','k','q'].map(right => <label key={right}><input type="checkbox" disabled={availableCastling(board, right) === '-'} checked={rights.includes(right)} onChange={event => setRights(value => {const selected = event.target.checked ? value + right : value.replace(right, ''); return [...'KQkq'].filter(c => selected.includes(c)).join('') || '-'})}/>{right === 'K' ? 'White O-O' : right === 'Q' ? 'White O-O-O' : right === 'k' ? 'Black O-O' : 'Black O-O-O'}</label>)}</fieldset>
    </div>
    <details className="setup-advanced"><summary>Advanced position settings</summary><label>En passant target<input aria-label="En passant target" value={ep} maxLength={2} placeholder="e3 or -" onChange={event => setEp(event.target.value)}/></label><code>{customFen}</code></details>
    <div className={`setup-validation ${validation ? 'invalid' : ''}`} role="status">{validation ? <><span>Adjust your position</span>{validation}</> : <><Check size={17}/><span>Ready to analyze · {turn === 'w' ? 'White' : 'Black'} to move</span></>}</div>
    <div className="setup-actions"><button className="primary-btn" disabled={!!validation} onClick={() => onUse(customFen, true)}><Zap size={16}/> Analyze position</button><button className="outline-btn" disabled={!!validation} onClick={() => onUse(customFen, false)}>Use position</button><button className="text-btn" onClick={() => onDiagram(customFen)}>Use as diagram</button></div>
    <span className="sr-only" role="status">{announcement}</span>
    {ghost && <span className={`setup-ghost piece ${ghost.piece[0] === 'w' ? 'white' : 'black'}`} style={{left: ghost.x, top: ghost.y}} aria-hidden="true">{glyphs[ghost.piece]}</span>}
  </div>;
}
