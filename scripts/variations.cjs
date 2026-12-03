const fs=require('fs');let s=fs.readFileSync('src/App.tsx','utf8');
s=s.replace("const [review,setReview]", "const [branch,setBranch]=useState<GameData|null>(null);\n const [review,setReview]");
s=s.replace("function fresh(start=INITIAL){setData", "function fresh(start=INITIAL){setBranch(null);setData");
s=s.replace("function explore(line:Line){const g", "function explore(line:Line){if(!branch)setBranch({...data,moves:[...data.moves]});const g");
s=s.replace("setData(d=>({...d,moves:[...d.moves.slice(0,d.cursor),value]", "if(data.cursor<data.moves.length&&!branch)setBranch({...data,moves:[...data.moves]});setData(d=>({...d,moves:[...d.moves.slice(0,d.cursor),value]");
s=s.replace('<section className="heatmap-card">',`{branch&&<button className="return-variation outline-btn" onClick={()=>{setData(branch);setBranch(null);notify('Main game restored')}}><BookOpen size={15}/> Return to main game</button>}<section className="heatmap-card">`);
s=s.replace("notify('Variation opened. Original game saved locally.')", "notify('Variation opened. Use Return to main game to restore.')");
fs.writeFileSync('src/App.tsx',s);
