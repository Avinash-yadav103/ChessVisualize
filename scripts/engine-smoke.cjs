const fs=require('fs'),vm=require('vm');
let gotBest=false,gotInfo=false,ready=false;
const context={console,setTimeout,clearTimeout,setInterval,clearInterval,performance,Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array,ArrayBuffer,Math,Date,onmessage:null,importScripts(){},location:{href:'http://localhost/engine/stockfish.js'},navigator:{userAgent:'Chrome'}};
const send=data=>setTimeout(()=>context.onmessage({data}),0);
context.self=context;context.postMessage=(line)=>{if(line.startsWith('id name'))console.log(line);if(line==='uciok')send('isready');if(line==='readyok'&&!ready){ready=true;send('setoption name MultiPV value 3');send('position startpos');send('go depth 6');}if(line.includes('score cp')&&line.includes('pv'))gotInfo=true;if(line.startsWith('bestmove')){gotBest=true;console.log(line);if(!gotInfo)process.exitCode=1;else console.log('Real engine UCI search passed');}};
vm.createContext(context);vm.runInContext(fs.readFileSync('public/engine/stockfish.js','utf8'),context);context.onmessage({data:'uci'});
setTimeout(()=>{if(!gotBest){console.error('No bestmove received');process.exitCode=1}},4000);
