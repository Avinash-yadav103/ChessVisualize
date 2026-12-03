import {Chess} from 'chess.js';
import type {GameData} from './position';
export const openings = [
  {name:'Italian Game',eco:'C50',moves:['e4','e5','Nf3','Nc6','Bc4','Bc5'],idea:'Develop toward the center and prepare castling.'},
  {name:'Ruy Lopez',eco:'C60',moves:['e4','e5','Nf3','Nc6','Bb5'],idea:'Pressure the knight that defends the e5 pawn.'},
  {name:'Scotch Game',eco:'C45',moves:['e4','e5','Nf3','Nc6','d4','exd4','Nxd4'],idea:'Challenge the center early and open lines for development.'},
  {name:'Sicilian Defense',eco:'B20',moves:['e4','c5','Nf3','d6','d4','cxd4','Nxd4'],idea:'Black challenges the center asymmetrically with the c-pawn.'},
  {name:'French Defense',eco:'C00',moves:['e4','e6','d4','d5'],idea:'Build a central pawn chain and challenge White’s center.'},
  {name:'Caro-Kann Defense',eco:'B10',moves:['e4','c6','d4','d5'],idea:'Support a central pawn challenge while keeping the light bishop free.'},
  {name:'Scandinavian Defense',eco:'B01',moves:['e4','d5','exd5','Qxd5','Nc3'],idea:'Black challenges e4 immediately; White develops with tempo.'},
  {name:'Queen’s Gambit',eco:'D06',moves:['d4','d5','c4'],idea:'Offer a wing pawn to contest Black’s central d5 pawn.'},
  {name:'Queen’s Gambit Declined',eco:'D30',moves:['d4','d5','c4','e6','Nc3','Nf6'],idea:'Black reinforces d5 and develops a solid position.'},
  {name:'Slav Defense',eco:'D10',moves:['d4','d5','c4','c6'],idea:'Support d5 with the c-pawn and keep the c8 bishop’s diagonal open.'},
  {name:'London System',eco:'D02',moves:['d4','d5','Nf3','Nf6','Bf4'],idea:'Develop the dark bishop before closing its diagonal with e3.'},
  {name:'King’s Indian Defense',eco:'E60',moves:['d4','Nf6','c4','g6','Nc3','Bg7'],idea:'Fianchetto the bishop before challenging White’s center.'},
  {name:'English Opening',eco:'A10',moves:['c4','e5','Nc3','Nf6'],idea:'Control central squares from the flank.'},
  {name:'Réti Opening',eco:'A04',moves:['Nf3','d5','g3','Nf6','Bg2'],idea:'Develop flexibly and put the bishop on the long diagonal.'},
];
export function openingData(index:number):GameData {const game=new Chess();for(const san of openings[index].moves)game.move(san);return {start:new Chess().fen(),moves:game.history(),cursor:game.history().length}}
export function matchingOpening(data:GameData){if(data.start!==new Chess().fen())return null;const played=data.moves.slice(0,data.cursor);return openings.filter(opening=>opening.moves.length<=played.length&&opening.moves.every((move,index)=>played[index]===move)).sort((a,b)=>b.moves.length-a.moves.length)[0]||null}
