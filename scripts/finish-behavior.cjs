const fs=require('fs');let s=fs.readFileSync('src/App.tsx','utf8');
s=s.replace("import {puzzles} from './puzzles';","import {puzzles} from './puzzles';\nimport {writeLocal} from './persistence';");
s=s.replace("const game=useMemo(()=>{try{return replay(data)}catch{return new Chess()}},[data]);","const game=useMemo(()=>{try{if(diagram){const g=new Chess();g.load(diagram,{skipValidation:true});return g}return replay(data)}catch{return new Chess()}},[data,diagram]);");
s=s.replace("const legal=selected?game.moves", "const legal=selected&&!diagram?game.moves");
s=s.replace(/localStorage\.setItem\('([^']+)',JSON\.stringify\(([^)]+)\)\)/g,"writeLocal('$1',$2)");
s=s.replace("const loss=(a.score-b.score)*(i%2===0?1:-1)","const loss=(a.score-b.score)*((i%2===0)===(new Chess(data.start).turn()==='w')?1:-1)");
s=s.replace("const i=(i+1)","const i=(i+1)");
s=s.replace("{setDiagram(f);setModal('');setRunning(false);return}","{setDiagram(f);setSelected(null);setModal('');setRunning(false);return}");
// Only valid positions are playable; diagrams may omit kings but never enable Stockfish.
s=s.replace("const f=editorFen();const v=validateFen(f);if(!v.ok)","const f=editorFen();const validationMessage=validPosition(f);const v={ok:!validationMessage,error:validationMessage};if(!v.ok)");
fs.writeFileSync('src/App.tsx',s);
