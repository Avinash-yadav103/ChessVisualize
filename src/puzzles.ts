export const puzzles=[
 {title:'Find the undefended piece',fen:'4k3/8/2n5/8/8/8/8/4K3 w - - 0 1',answer:'c6',hint:'Look for the black piece with no friendly geometric defenders.',explain:'The knight on c6 has no black defenders. This alone does not mean it can be captured.'},
 {title:'A meeting in the center',fen:'4k3/8/2n5/8/3P4/8/8/4K3 w - - 0 1',answer:'e5',hint:'Which square does the pawn on d4 attack on the e-file?',explain:'The pawn on d4 and knight on c6 both attack e5. It is a contested square.'},
 {title:'Find a safe king step',fen:'4k3/8/8/8/8/8/r7/4K3 w - - 0 1',answer:'d1',hint:'Find a legal king destination on the d-file.',explain:'Kd1 is legal. The rook on a2 controls the second rank, so Kd2 would be illegal.'},
 {title:'Spot the knight fork',fen:'8/1q3k2/8/5N2/8/8/8/4K3 w - - 0 1',answer:'d6',hint:'Find a knight destination that attacks both the black king and queen.',explain:'Nd6+ forks the king on f7 and queen on b7. The king must answer the check.'},
 {title:'Find the pinned piece',fen:'k3r3/8/8/8/8/8/4N3/4K3 w - - 0 1',answer:'e2',hint:'Follow the e-file from the black rook toward the white king.',explain:'The knight on e2 is absolutely pinned to its king. It has geometric influence, but no legal moves.'},
 {title:'Line up the skewer',fen:'q7/k7/8/8/8/8/8/1R2K3 w - - 0 1',answer:'a1',hint:'Where can the rook move to check along the a-file?',explain:'Ra1+ aligns the black king and queen. After the king leaves the file, the rook can capture the queen.'},
 {title:'Count the defenders',fen:'4k3/8/8/8/3P4/2P1P3/8/4K3 w - - 0 1',answer:'d4',hint:'Find the white pawn defended by two other pawns.',explain:'The pawn on d4 has two geometric defenders: c3 and e3.'},
];
