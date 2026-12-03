import { Chess, type Square, type Color, type PieceSymbol } from 'chess.js';
export type Attacker={square:Square;type:PieceSymbol;color:Color};
export type AttackMap=Record<Square,{w:Attacker[];b:Attacker[]}>;
export function focusAttacks(map:AttackMap,from:Square):AttackMap {
 return Object.fromEntries(Object.entries(map).map(([square,sides])=>[square,{w:sides.w.filter(attacker=>attacker.square===from),b:sides.b.filter(attacker=>attacker.square===from)}])) as AttackMap;
}
export const squares=Array.from({length:64},(_,i)=>('abcdefgh'[i%8]+(8-Math.floor(i/8))) as Square);
export function attacks(game:Chess):AttackMap {
 const map=Object.fromEntries(squares.map(s=>[s,{w:[],b:[]}])) as unknown as AttackMap;
 for(const from of squares){const p=game.get(from);if(!p)continue;const x=from.charCodeAt(0)-97,y=Number(from[1])-1;
 const add=(a:number,b:number)=>{if(a<0||a>7||b<0||b>7)return false;const to=('abcdefgh'[a]+(b+1)) as Square;map[to][p.color].push({square:from,...p});return !game.get(to)};
 if(p.type==='p'){add(x-1,y+(p.color==='w'?1:-1));add(x+1,y+(p.color==='w'?1:-1));}
 else if(p.type==='n'){for(const [a,b]of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(x+a,y+b);}
 else {const dirs=p.type==='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:p.type==='r'?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];for(const[a,b]of dirs)for(let n=1;n<=(p.type==='k'?1:7);n++)if(!add(x+a*n,y+b*n))break;}
 }return map;
}
export const names:Record<PieceSymbol,string>={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export const glyphs:Record<string,string>={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
export const green=['#DCFCE7','#BBF7D0','#86EFAC','#4ADE80','#22C55E','#16A34A','#166534'];
export const red=['#FEE2E2','#FECACA','#FCA5A5','#F87171','#EF4444','#DC2626','#991B1B'];
export const level=(n:number)=>Math.min(7,Math.max(0,n));
export function pvSan(fen:string,pv:string[]){const g=new Chess(fen);const out:string[]=[];for(const u of pv){try{out.push(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}}return out;}
export function whiteScore(value:number,turn:Color){return turn==='w'?value:-value}
export function status(g:Chess){return g.isCheckmate()?'Checkmate':g.isStalemate()?'Stalemate':g.isThreefoldRepetition()?'Draw by repetition':g.isInsufficientMaterial()?'Draw — insufficient material':g.isDraw()?'Draw':g.isCheck()?'Check':`${g.turn()==='w'?'White':'Black'} to move`}
export {readLocal as loadStored} from './persistence';
