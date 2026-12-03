import { useEffect, useRef, useState } from 'react';
import { whiteScore } from './chess';
export type Line={rank:number;depth:number;nodes:number;score:number;mate:boolean;pv:string[]};
export function parseInfo(text:string,fen:string):Line|null{const depth=text.match(/\bdepth (\d+)/),score=text.match(/\bscore (cp|mate) (-?\d+)/),pv=text.match(/\bpv (.+)/);if(!depth||!score||!pv)return null;return {rank:Number(text.match(/multipv (\d+)/)?.[1]||1),depth:Number(depth[1]),nodes:Number(text.match(/\bnodes (\d+)/)?.[1]||0),score:whiteScore(Number(score[2]),fen.split(' ')[1] as 'w'|'b'),mate:score[1]==='mate',pv:pv[1].trim().split(' ')};}
export type EngineOptions={multiPv?:number;skill?:number;moveTime?:number};
export function parseBestMove(text:string){const move=text.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/);return move?.[1]||''}
export function useEngine(fen:string,enabled:boolean,depth:number,retry:number,options:EngineOptions={}){
 const multiPv=Math.min(5,Math.max(1,options.multiPv??3)),skill=Math.min(20,Math.max(0,options.skill??20)),moveTime=options.moveTime??0;
 const key=`${fen}|${enabled}|${depth}|${retry}|${multiPv}|${skill}|${moveTime}`;
 const [lines,setLines]=useState<Line[]>([]),[state,setState]=useState('Idle'),[resultKey,setResultKey]=useState(''),[bestMove,setBestMove]=useState('');
 const worker=useRef<Worker|null>(null);
 useEffect(()=>{
  setLines([]);setBestMove('');setResultKey(key);
  if(!enabled){setState('Paused');return}
  let disposed=false,w:Worker|undefined;
  const timer=setTimeout(()=>{
   try{
    setState('Loading engine');w=new Worker('/engine/stockfish.js');worker.current=w;let started=false;
    w.onerror=()=>{if(!disposed)setState('Engine failed — retry')};
    w.onmessage=event=>{
     if(disposed)return;
     const text=String(event.data);
     if(text==='uciok'){w!.postMessage(`setoption name MultiPV value ${multiPv}`);w!.postMessage(`setoption name Skill Level value ${skill}`);w!.postMessage('isready')}
     if(text==='readyok'&&!started){started=true;setState('Analyzing');w!.postMessage('position fen '+fen);w!.postMessage(`go depth ${depth}${moveTime?` movetime ${moveTime}`:''}`)}
     const line=parseInfo(text,fen);if(line)setLines(previous=>[...previous.filter(item=>item.rank!==line.rank),line].sort((a,b)=>a.rank-b.rank));
     if(text.startsWith('bestmove')){setBestMove(parseBestMove(text));setState('Complete')}
    };
    w.postMessage('uci');
   }catch{setState('Engine failed — retry')}
  },280);
  return()=>{disposed=true;clearTimeout(timer);w?.terminate();worker.current=null};
 },[fen,enabled,depth,retry,multiPv,skill,moveTime]);
 return {lines:resultKey===key?lines:[],bestMove:resultKey===key?bestMove:'',state:resultKey===key?state:enabled?'Loading engine':'Paused'};
}
