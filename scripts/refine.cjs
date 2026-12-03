const fs=require('fs');
let s=fs.readFileSync('src/engine.ts','utf8').replace("setLines([]);if(!enabled)","setLines([]);setResultFen(fen);if(!enabled)");fs.writeFileSync('src/engine.ts',s);
s=fs.readFileSync('src/App.tsx','utf8').replace('<span className="version-tag">LOCAL</span>','<span className="version-tag">10</span>');
// Remove an unshipped exercise from the source rather than retaining an invalid solution.
s=s.replace(",{title:'Find the knight fork',fen:'4k3/8/8/8/3N4/8/8/4K3 w - - 0 1',answer:'f5',hint:'Move the knight to a square that gives check to the king on e8.',explain:'Nf5 is not check; the correct geometric target is f5 for a future fork exercise.'}",'').replace('].slice(0,2);','];');
fs.writeFileSync('src/App.tsx',s);
