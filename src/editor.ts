import type {Color} from 'chess.js';

export type EditorBoard = Record<string, string>;

export function boardFromFen(fen: string): EditorBoard {
  // Preserve unfinished diagrams, including missing or extra kings.
  const board: EditorBoard = {};
  fen.split(' ')[0].split('/').forEach((row, rank) => {
    let file = 0;
    for (const piece of row) {
      if (/\d/.test(piece)) file += Number(piece);
      else {board['abcdefgh'[file] + (8 - rank)] = (piece === piece.toUpperCase() ? 'w' : 'b') + piece.toLowerCase(); file++}
    }
  });
  return board;
}

export function boardToFen(board: EditorBoard, turn: Color, castling = '-', ep = '-') {
  const ranks: string[] = [];
  for (let rank = 8; rank >= 1; rank--) {
    let row = '', empty = 0;
    for (const file of 'abcdefgh') {
      const piece = board[file + rank];
      if (!piece) {empty++; continue}
      if (empty) {row += empty; empty = 0}
      row += piece[0] === 'w' ? piece[1].toUpperCase() : piece[1];
    }
    ranks.push(row + (empty || ''));
  }
  return `${ranks.join('/')} ${turn} ${castling || '-'} ${ep || '-'} 0 1`;
}

export function placeEditorPiece(board: EditorBoard, piece: string, destination: string | null, source?: string): EditorBoard {
  const next = {...board};
  if (source) delete next[source];
  if (destination) next[destination] = piece;
  return next;
}

export function availableCastling(board: EditorBoard, rights: string) {
  return [...rights].filter(right => {
    if (!'KQkq'.includes(right)) return false;
    const side = right === right.toUpperCase() ? 'w' : 'b';
    const rank = side === 'w' ? '1' : '8';
    return board['e' + rank] === side + 'k' && board[(right.toLowerCase() === 'k' ? 'h' : 'a') + rank] === side + 'r';
  }).join('') || '-';
}
