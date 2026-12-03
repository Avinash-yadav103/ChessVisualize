const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');

(async()=>{
 mkdirSync('.local',{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1100},colorScheme:'light'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(process.env.BASE_URL||'http://localhost:5174');
  const cell=s=>page.getByRole('gridcell',{name:new RegExp('^'+s+',')});
  async function load(fen){
   await page.getByRole('button',{name:'Import FEN',exact:true}).click();
   await page.getByLabel('FEN',{exact:true}).fill(fen);
   await page.getByRole('button',{name:'Load FEN',exact:true}).click();
   await page.waitForFunction(()=>!document.querySelector('.modal')||document.querySelector('.modal .error'));
   if(await page.locator('.modal .error').count())throw new Error(await page.locator('.modal .error').innerText());
  }
  async function highlights(source,attacks,moves,captures=[]){
   await cell(source).click();
   assert.deepEqual(await page.locator('.chessboard [data-attack-from]').evaluateAll(nodes=>nodes.map(node=>node.parentElement.getAttribute('aria-label').slice(0,2)).sort()),attacks.sort());
   for(const square of moves){
    assert.equal(await cell(square).locator('[data-move-kind="move"]').count(),1);
    assert.equal(await cell(square).locator('.influence').count(),0);
    assert.equal(await cell(square).locator('.heat-overlay').evaluate(el=>el.style.background),'');
   }
   for(const square of captures)assert.equal(await cell(square).locator('[data-move-kind="capture"]').count(),1);
  }
  await load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  await highlights('e2',['d3','f3'],['e3','e4']);
  assert.match(await page.locator('.selection-guide').innerText(),/move straight forward/);
  assert.match(await cell('e3').getAttribute('aria-label'),/0 friendly, 0 opposing attacks from White pawn/);
  await page.screenshot({path:'.local/pawn-white.png',fullPage:true});
  await page.getByRole('button',{name:'Show whole board',exact:true}).click();
  assert.notEqual(await cell('e3').locator('.heat-overlay').evaluate(el=>el.style.background),'');
  assert.match(await cell('e3').getAttribute('aria-label'),/2 friendly/);
  await page.getByRole('button',{name:'Focus selected piece',exact:true}).click();
  await page.getByRole('button',{name:'Flip board (F)',exact:true}).click();
  assert.equal(await cell('d3').locator('.influence').count(),1);
  assert.equal(await cell('e3').locator('.influence').count(),0);
  await load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1');
  await highlights('e7',['d6','f6'],['e6','e5']);
  await page.getByRole('button',{name:'Toggle theme',exact:true}).click();
  await page.screenshot({path:'.local/pawn-black.png',fullPage:true});
  await load('4k3/8/8/8/3RNR2/4P3/8/4K3 w - - 0 1');
  await highlights('e3',['d4','f4'],[]);
  assert.equal(await cell('e4').locator('.influence').count(),0);
  assert.equal(await page.locator('.chessboard [data-move-kind]').count(),0);
  await load('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
  await highlights('e4',['d5','f5'],['e5'],['d5']);
  await load('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  await highlights('e5',['d6','f6'],['e6'],['d6']);
  assert.equal(await cell('d6').locator('.move-dot').count(),0);
  await load('4k3/7p/8/8/8/8/P7/4K3 w - - 0 1');
  await highlights('a2',['b3'],['a3','a4']);
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);
  console.log('Pawn display passed: both colors, forward moves versus diagonal defense, whole-board toggle, board flip, blocked pawns, captures, en passant, edge files, light/dark, and mobile.');
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
