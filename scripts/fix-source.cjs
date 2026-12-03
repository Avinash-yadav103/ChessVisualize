const fs=require('fs');
let s=fs.readFileSync('src/App.tsx','utf8');
s=s.replace('setReview(true)}}>','setReview(true)}}}>').replace('<span className="version-tag">18</span>','<span className="version-tag">LOCAL</span>').replace('Engine: Stockfish 18, GPL-3.0, running in a single-thread WebAssembly Worker.','Engine: Stockfish.js, GPL-3.0, running in a local single-thread Worker.');
fs.writeFileSync('src/App.tsx',s);
s=fs.readFileSync('src/App.tsx','utf8').replace('Sparkles,Square,Sun','Sparkles,Square as SquareIcon,Sun').replace("label:'Off',icon:Square}","label:'Off',icon:SquareIcon}").replace('const sans=[]','const sans:string[]=[]');fs.writeFileSync('src/App.tsx',s);
s=fs.readFileSync('src/chess.ts','utf8').replace('])) as AttackMap','])) as unknown as AttackMap');fs.writeFileSync('src/chess.ts',s);
