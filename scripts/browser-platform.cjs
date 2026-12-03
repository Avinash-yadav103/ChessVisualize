const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

(async()=>{
 fs.mkdirSync('.local',{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const base=process.env.BASE_URL||'http://localhost:5174';
  const page=await browser.newPage({viewport:{width:1440,height:1100},colorScheme:'light'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));await page.goto(base);
  const nav=async name=>{const viewport=page.viewportSize();await page.locator(viewport.width<=520?'.mobile-nav':'.sidebar nav').getByRole('button',{name,exact:true}).click()};
  const cell=s=>page.getByRole('gridcell',{name:new RegExp('^'+s+',')});
  const move=async san=>{await page.getByLabel('Move in standard algebraic notation').fill(san);await page.locator('.move-input').evaluate(form=>form.requestSubmit())};
  const library=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cp.library')||'[]'));
  await nav('Home');await page.waitForSelector('.home-hero');await page.screenshot({path:'.local/platform-home-light.png',fullPage:true});
  await page.getByRole('button',{name:'Play chess',exact:true}).click();
  assert.equal(await page.locator('.time-grid button').count(),11);assert.equal(await page.locator('.level-grid button').count(),5);
  await page.locator('.choice-row button').filter({hasText:'Two players'}).click();
  await page.locator('.time-grid button').filter({hasText:'3 | 2'}).click();
  await page.getByLabel('White player',{exact:true}).fill('Alice');await page.getByLabel('Black player',{exact:true}).fill('Bob');
  await page.screenshot({path:'.local/platform-setup-light.png',fullPage:true});
  await page.getByRole('button',{name:'Start local game',exact:true}).click();
  assert.match(await page.locator('.play-panel').innerText(),/Local two-player/);
  assert.equal(await page.getByRole('button',{name:'First move',exact:true}).isDisabled(),true);
  await move('f3');await page.waitForTimeout(1250);
  assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('cp.session')).times.b<180));
  await page.locator('.play-panel').getByRole('button',{name:'Pause',exact:true}).click();
  const frozen=await page.locator('.clock').allTextContents();await page.waitForTimeout(650);assert.deepEqual(await page.locator('.clock').allTextContents(),frozen);
  await page.locator('.play-panel').getByRole('button',{name:'Resume',exact:true}).click();
  await move('e5');await move('g4');await move('Qh4#');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cp.library')||'[]').length===1);
  assert.match(await page.locator('.play-panel').innerText(),/0-1/);assert.match(await page.locator('.play-panel').innerText(),/Checkmate/);
  let games=await library();assert.equal(games[0].white,'Alice');assert.equal(games[0].black,'Bob');assert.equal(games[0].data.moves.length,4);assert.equal(games[0].result,'0-1');
  await page.getByRole('button',{name:'Save game',exact:true}).click();
  await page.getByLabel('Game title',{exact:true}).fill('Fool mate study');await page.getByLabel('Collection tags (comma separated)',{exact:true}).fill('Practice, Beginner');await page.getByLabel('Game notes',{exact:true}).fill('Protect the king before moving flank pawns.');
  await page.getByRole('button',{name:'Save full game',exact:true}).click();
  assert.equal((await library()).length,1);
  await nav('Game library');await page.getByRole('button',{name:'Favorite Fool mate study',exact:true}).click();
  await page.getByRole('button',{name:'Favorites',exact:true}).click();await page.getByLabel('Search game library').fill('alice');
  assert.equal(await page.locator('.library-game').count(),1);
  await page.getByLabel('Search game library').fill('does not exist');assert.equal(await page.locator('.library-game').count(),0);
  await page.getByLabel('Search game library').fill('');
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:/^Export 1 games$/}).click();const download=await downloadPromise;
  const pgn=fs.readFileSync(await download.path(),'utf8');assert.match(pgn,/\[Black "Bob"\]/);assert.match(pgn,/Qh4#/);
  await page.screenshot({path:'.local/platform-library-light.png',fullPage:true});
  await page.getByRole('button',{name:'Replay game',exact:true}).click();
  assert.match(await page.locator('.move-counter').innerText(),/4\s*\/\s*4/);
  await page.getByRole('button',{name:'Previous move',exact:true}).click();await page.getByRole('button',{name:'Previous move',exact:true}).click();
  await page.getByRole('button',{name:'Save game',exact:true}).click();await page.getByRole('button',{name:'Save full game',exact:true}).click();
  games=await library();assert.equal(games[0].data.moves.length,4);assert.equal(games[0].data.cursor,2);assert.match(games[0].pgn,/Qh4#/);
  await nav('Game library');await page.getByRole('button',{name:'Import PGN',exact:true}).click();
  await page.getByLabel('PGN',{exact:true}).fill('[Event "Black-to-move study"]\n[White "Carol"]\n[Black "Dan"]\n[Result "*"]\n[SetUp "1"]\n[FEN "4k3/3p4/8/8/8/8/4P3/4K3 b - - 0 23"]\n\n23... d5 24. e4 *');
  await page.getByRole('button',{name:'Load PGN',exact:true}).click();if(await page.getByRole('button',{name:'Favorites',exact:true}).getAttribute('aria-pressed')==='true')await page.getByRole('button',{name:'Favorites',exact:true}).click();
  await page.getByRole('button',{name:'Open Black-to-move study',exact:true}).click();
  const row=page.locator('.history-row').first();assert.match(await row.innerText(),/23/);assert.equal(await row.locator('button').first().innerText(),'—');assert.equal(await row.locator('button').nth(1).innerText(),'d5');
  await page.locator('.panel-tabs').getByRole('button',{name:'Openings',exact:true}).click();await page.getByLabel('Search opening reference').fill('Italian');await page.locator('.opening-list button').first().click();
  assert.match(await page.locator('.current-opening').innerText(),/Italian Game/);assert.match(await page.locator('.move-counter').innerText(),/6\s*\/\s*6/);
  await page.locator('.panel-tabs').getByRole('button',{name:'Analysis',exact:true}).click();
  await page.getByLabel('Search depth',{exact:true}).selectOption('6');await page.getByLabel('Analysis candidate lines').selectOption('2');
  await page.getByRole('button',{name:'Start analysis',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.candidate').length===2,{},{timeout:60000});
  await page.getByLabel('Analysis candidate lines').selectOption('5');await page.waitForFunction(()=>document.querySelectorAll('.candidate').length===5,{},{timeout:60000});
  await page.getByLabel('Evaluation bar',{exact:true}).uncheck();assert.equal(await page.locator('.eval-track').count(),0);
  await page.getByLabel('Best-move arrow',{exact:true}).uncheck();assert.equal(await page.locator('.arrows line').count(),0);
  await page.getByRole('button',{name:'Toggle theme',exact:true}).click();await nav('Play');
  await page.locator('.choice-row button').filter({hasText:'Computer'}).click();await page.locator('.level-grid button').filter({hasText:'Starter'}).click();await page.getByRole('button',{name:'Black',exact:true}).click();await page.locator('.time-grid button').filter({hasText:'Untimed'}).click();
  await page.getByRole('button',{name:'Start computer game',exact:true}).click();
  await page.waitForFunction(()=>/1\s*\/\s*1/.test(document.querySelector('.move-counter')?.textContent||''),{},{timeout:60000});
  await page.waitForTimeout(500);assert.match(await page.locator('.move-counter').innerText(),/^1\s*\/\s*1$/);
  await move('b6');await page.locator('.play-panel').getByRole('button',{name:'Pause',exact:true}).click();await page.waitForTimeout(700);assert.match(await page.locator('.move-counter').innerText(),/^2\s*\/\s*2$/);
  await page.locator('.play-panel').getByRole('button',{name:'Resume',exact:true}).click();await page.waitForFunction(()=>/3\s*\/\s*3/.test(document.querySelector('.move-counter')?.textContent||''),{},{timeout:60000});
  await page.locator('.play-panel').getByRole('button',{name:'Take back move',exact:true}).click();assert.match(await page.locator('.move-counter').innerText(),/^1\s*\/\s*1$/);
  await page.locator('.play-panel').getByRole('button',{name:'Resign game',exact:true}).click();assert.match(await page.locator('.play-panel').innerText(),/1-0/);
  await page.screenshot({path:'.local/platform-play-dark.png',fullPage:true});
  await page.locator('.play-panel').getByRole('button',{name:'New setup',exact:true}).click();await page.locator('.choice-row button').filter({hasText:'Two players'}).click();await page.locator('.time-grid button').filter({hasText:'Custom'}).click();
  await page.getByLabel('Minutes per player').fill('1');await page.getByLabel('Increment in seconds').fill('5');await page.getByLabel('Current board position').check();
  const position=await page.evaluate(()=>JSON.parse(localStorage.getItem('cp.game')).moves.length);
  assert.equal(position,1);await page.getByRole('button',{name:'Start local game',exact:true}).click();
  await page.locator('.play-panel').getByRole('button',{name:'Offer draw',exact:true}).click();await page.getByRole('button',{name:'Accept draw',exact:true}).click();assert.match(await page.locator('.play-panel').innerText(),/Draw by agreement/);
  const config=await page.evaluate(()=>JSON.parse(localStorage.getItem('cp.session')).match.config);assert.equal(config.seconds,60);assert.equal(config.increment,5);assert.notEqual(config.startFen,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  await page.reload();await nav('Game library');assert((await library()).length>=4);
  for(const width of [1440,1024,820,390,320]){
   await page.setViewportSize({width,height:900});
   for(const label of ['Home','Play','Games']){
    await nav(width<=520?label:label==='Games'?'Game library':label);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${label} overflow at ${width}`);
   }
  }
  await page.setViewportSize({width:390,height:844});await nav('Home');await page.screenshot({path:'.local/platform-home-mobile.png',fullPage:true});await nav('Play');await page.screenshot({path:'.local/platform-setup-mobile.png',fullPage:true});
  // Restore a live clock with less than a second left and require a genuine timeout/archive.
  const flag=await browser.newPage({viewport:{width:1440,height:1000}});flag.on('pageerror',error=>errors.push(error.message));
  await flag.addInitScript(()=>{
   const initial='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
   localStorage.setItem('cp.game',JSON.stringify({start:initial,moves:['e4'],cursor:1}));
   localStorage.setItem('cp.session',JSON.stringify({match:{id:'timeout-test',human:'w',startedAt:new Date().toISOString(),config:{opponent:'local',side:'w',level:'starter',seconds:60,increment:0,name:'White',startFen:initial,assist:false}},mode:'local',paused:false,ending:null,times:{w:60,b:.3}}));
   localStorage.setItem('cp.library','[]');
  });
  await flag.goto(base);await flag.waitForFunction(()=>JSON.parse(localStorage.getItem('cp.library')||'[]').some(game=>game.id==='timeout-test'),{},{timeout:10000});
  assert.equal(await flag.evaluate(()=>JSON.parse(localStorage.getItem('cp.library'))[0].result),'1-0');
  assert.deepEqual(errors,[]);
  console.log('Platform passed: configured local/computer games, skill-limited real engine moves, clocks/pause/timeout, checkmate/draw/resignation, archive/full history, PGN import/export, search/favorites/tags, openings, analysis controls, persistence, themes, and five responsive widths.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
