const {buildSync}=require('esbuild');
require('fs').mkdirSync('.local',{recursive:true});
buildSync({entryPoints:['tests/chess.test.ts'],bundle:true,platform:'node',format:'cjs',outfile:'.local/chess.test.cjs',alias:{'chess.js':'./src/vendor/chess.ts'}});
require('./../.local/chess.test.cjs');
