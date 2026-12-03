import {Chess, type Color} from 'chess.js';
import {replay, type GameData} from './position';

export const timeControls = [
  {id:'none',label:'Untimed',seconds:0,increment:0,group:'Practice'},
  {id:'1+0',label:'1 min',seconds:60,increment:0,group:'Bullet'},
  {id:'2+1',label:'2 | 1',seconds:120,increment:1,group:'Bullet'},
  {id:'3+0',label:'3 min',seconds:180,increment:0,group:'Blitz'},
  {id:'3+2',label:'3 | 2',seconds:180,increment:2,group:'Blitz'},
  {id:'5+0',label:'5 min',seconds:300,increment:0,group:'Blitz'},
  {id:'5+3',label:'5 | 3',seconds:300,increment:3,group:'Blitz'},
  {id:'10+0',label:'10 min',seconds:600,increment:0,group:'Rapid'},
  {id:'15+10',label:'15 | 10',seconds:900,increment:10,group:'Rapid'},
  {id:'30+0',label:'30 min',seconds:1800,increment:0,group:'Rapid'},
];
export const computerLevels = [
  {id:'starter',name:'Starter',skill:0,depth:3,milliseconds:300,description:'A gentle first opponent'},
  {id:'casual',name:'Casual',skill:4,depth:6,milliseconds:500,description:'Practice the fundamentals'},
  {id:'club',name:'Club',skill:10,depth:10,milliseconds:1000,description:'A more demanding game'},
  {id:'advanced',name:'Advanced',skill:16,depth:14,milliseconds:1500,description:'Look carefully for tactics'},
  {id:'full',name:'Full strength',skill:20,depth:18,milliseconds:2500,description:'Strongest local preset'},
];
export type MatchConfig = {opponent:'engine'|'local';side:Color|'random';level:string;seconds:number;increment:number;name:string;opponentName?:string;startFen:string;assist:boolean};
export type GameEnding = {result:'1-0'|'0-1'|'1/2-1/2';reason:string};
export type MatchSession = {id:string;config:MatchConfig;human:Color;startedAt:string};
export type LibraryGame = {id:string;title:string;createdAt:string;updatedAt:string;white:string;black:string;result:string;mode:string;timeControl:string;data:GameData;pgn:string;fen:string;notes:string;tags:string[];favorite:boolean};
export function uniqueId(){return crypto.randomUUID()}
export function formatClock(seconds:number){const value=Math.ceil(Math.max(0,seconds));return `${Math.floor(value/60)}:${String(value%60).padStart(2,'0')}`}
export function timeLabel(seconds:number,increment:number){return seconds?`${seconds/60} + ${increment}`:'Untimed'}
export function terminalResult(game:Chess):GameEnding|null {
  if(game.isCheckmate())return {result:game.turn()==='w'?'0-1':'1-0',reason:'Checkmate'};
  if(game.isStalemate())return {result:'1/2-1/2',reason:'Stalemate'};
  if(game.isThreefoldRepetition())return {result:'1/2-1/2',reason:'Threefold repetition'};
  if(game.isInsufficientMaterial())return {result:'1/2-1/2',reason:'Insufficient material'};
  if(game.isDraw())return {result:'1/2-1/2',reason:'Draw by the fifty-move rule'};
  return null;
}
export function timeoutResult(game:Chess,side:Color):GameEnding {
  const winner=side==='w'?'b':'w';
  const canMate=game.board().flat().some(piece=>piece?.color===winner&&piece.type!=='k');
  return {result:canMate?(side==='w'?'0-1':'1-0'):'1/2-1/2',reason:canMate?`${side==='w'?'White':'Black'} ran out of time`:'Timeout: opponent has only a king'};
}
export function parsePgnData(pgn:string):{data:GameData;headers:Record<string,string>} {
  const game=new Chess();game.loadPgn(pgn);
  const headers=game.header(),moves=game.history();while(game.undo()){}
  return {data:{start:game.fen(),moves,cursor:moves.length},headers};
}
export function makeLibraryGame(data:GameData,options:Partial<LibraryGame>={}):LibraryGame {
  const complete=replay({...data,cursor:data.moves.length});
  const now=new Date().toISOString(),result=options.result||terminalResult(complete)?.result||'*';
  const white=options.white?.trim()||'White',black=options.black?.trim()||'Black';
  complete.header('Event',options.title?.trim()||'ChessPressure game','White',white,'Black',black,'Result',result,'Date',now.slice(0,10).replaceAll('-','.'));
  const clock=options.timeControl?.match(/^(\d+(?:\.\d+)?) \+ (\d+)$/);
  complete.header('TimeControl',clock?`${Number(clock[1])*60}+${clock[2]}`:options.timeControl==='Untimed'||!options.timeControl?'-':options.timeControl);
  return {id:options.id||uniqueId(),title:options.title?.trim()||`${white} vs ${black}`,createdAt:options.createdAt||now,updatedAt:now,white,black,result,mode:options.mode||'analysis',timeControl:options.timeControl||'Untimed',data:{...data,moves:[...data.moves]},pgn:complete.pgn(),fen:replay(data).fen(),notes:options.notes||'',tags:options.tags||[],favorite:options.favorite||false};
}
export function importLibraryGame(pgn:string):LibraryGame {
  const {data,headers}=parsePgnData(pgn);
  const clock=headers.TimeControl?.match(/^(\d+)\+(\d+)$/);
  const timeControl=clock?timeLabel(Number(clock[1]),Number(clock[2])):headers.TimeControl==='-'?'Untimed':headers.TimeControl||'Not specified';
  return makeLibraryGame(data,{title:headers.Event==='?'?undefined:headers.Event,white:headers.White,black:headers.Black,result:headers.Result,mode:'imported',timeControl,tags:['Imported']});
}
export function filterLibrary(games:LibraryGame[],query:string,mode:string,favorites:boolean,tag:string){
  const needle=query.trim().toLowerCase();
  return games.filter(game=>(!needle||[game.title,game.white,game.black,game.notes,...game.tags].join(' ').toLowerCase().includes(needle))&&(mode==='all'||game.mode===mode)&&(!favorites||game.favorite)&&(tag==='all'||game.tags.includes(tag)));
}
export function historyRows(data:GameData){
  type Entry={san:string;index:number};
  const rows:{number:number;white:Entry|null;black:Entry|null}[]=[];
  let side=data.start.split(' ')[1],number=Number(data.start.split(' ')[5])||1;
  data.moves.forEach((san,index)=>{
    if(!rows.length||side==='w')rows.push({number,white:null,black:null});
    rows[rows.length-1][side==='w'?'white':'black']={san,index};
    if(side==='b')number++;
    side=side==='w'?'b':'w';
  });
  return rows;
}
