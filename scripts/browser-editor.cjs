const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');

(async()=>{
 mkdirSync('.local',{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1100},colorScheme:'light'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const url=process.env.BASE_URL||'http://localhost:5174';
  await page.goto(url);
  await page.getByRole('button',{name:'Custom board',exact:true}).click();
  const editor=page.locator('.custom-editor');
  const square=s=>editor.locator(`[data-editor-square="${s}"]`);
  const piece=name=>editor.getByRole('button',{name:`Place ${name}`,exact:true});
  async function checkSquares(){
   assert.equal(await editor.locator('[data-editor-square]').count(),64);
   assert(await editor.locator('.setup-board').evaluate(el=>{
    const board=el.getBoundingClientRect();
    return Array.from(el.children).every(node=>{const r=node.getBoundingClientRect();return r.top>=board.top-1&&r.bottom<=board.bottom+1&&r.left>=board.left-1&&r.right<=board.right+1});
   }),'Every editor square must fit inside the board');
  }
  await checkSquares();
  async function drag(from,to){
   await from.scrollIntoViewIfNeeded();await to.scrollIntoViewIfNeeded();
   const a=await from.boundingBox(),b=await to.boundingBox();
   await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await page.mouse.up();
  }
  await editor.getByRole('button',{name:'Clear board',exact:true}).click();
  assert(await editor.getByRole('button',{name:'Analyze position',exact:true}).isDisabled());
  await drag(piece('White king'),square('e1'));
  await drag(piece('Black king'),square('e8'));
  await drag(piece('White rook'),square('a1'));
  await drag(piece('Black rook'),square('a8'));
  assert.match(await square('a1').getAttribute('aria-label'),/White rook/);
  await drag(square('a1'),square('a3'));
  assert.match(await square('a1').getAttribute('aria-label'),/empty/);
  assert.match(await square('a3').getAttribute('aria-label'),/White rook/);
  await drag(square('a3'),square('a8'));
  assert.match(await square('a8').getAttribute('aria-label'),/White rook/);
  assert.match(await square('a3').getAttribute('aria-label'),/empty/);
  await drag(square('a8'),editor.locator('[data-editor-trash]'));
  assert.match(await square('a8').getAttribute('aria-label'),/empty/);
  await piece('White knight').click();await square('c3').click();await square('f3').click();
  assert.match(await square('c3').getAttribute('aria-label'),/White knight/);
  assert.match(await square('f3').getAttribute('aria-label'),/White knight/);
  await editor.getByRole('button',{name:'Move pieces',exact:true}).click();
  await square('c3').click();await square('d5').click();
  assert.match(await square('c3').getAttribute('aria-label'),/empty/);
  assert.match(await square('d5').getAttribute('aria-label'),/White knight/);
  await editor.getByRole('button',{name:'Flip editor board',exact:true}).click();
  assert.equal(await editor.locator('[data-editor-square]').first().getAttribute('data-editor-square'),'h1');
  await editor.getByRole('button',{name:'Flip editor board',exact:true}).click();
  await page.screenshot({path:'.local/custom-editor-light.png',fullPage:true});
  await editor.getByRole('button',{name:'Use position',exact:true}).click();
  assert.match(await page.locator('.fen-display code').innerText(),/^4k3\/8\/8\/3N4\/8\/5N2\/8\/4K3 w - - 0 1$/);
  await page.reload();
  assert.match(await page.locator('.fen-display code').innerText(),/3N4/);
  await page.getByRole('button',{name:'Custom board',exact:true}).click();
  await editor.getByRole('button',{name:'Starting position',exact:true}).click();
  await drag(square('h1'),square('h3'));
  assert(!(await editor.getByRole('checkbox',{name:'White O-O',exact:true}).isChecked()));
  assert(await editor.getByRole('checkbox',{name:'White O-O',exact:true}).isDisabled());
  await editor.getByRole('button',{name:'Clear board',exact:true}).click();
  await drag(piece('White king'),square('e1'));await drag(piece('Black king'),square('e8'));
  await drag(piece('White pawn'),square('a8'));
  assert(await editor.getByRole('button',{name:'Analyze position',exact:true}).isDisabled());
  await editor.getByRole('button',{name:'Use as diagram',exact:true}).click();
  await page.getByRole('button',{name:'Custom board',exact:true}).click();
  assert.match(await square('a8').getAttribute('aria-label'),/White pawn/);
  await editor.getByRole('button',{name:'Eraser',exact:true}).click();await square('a8').click();
  await editor.getByRole('button',{name:'Move pieces',exact:true}).click();
  await drag(piece('White rook'),square('a1'));
  await editor.getByLabel('Side to move',{exact:true}).selectOption('b');
  await editor.getByRole('button',{name:'Analyze position',exact:true}).click();
  await page.waitForSelector('.candidate',{timeout:60000});
  assert.equal(await page.locator('.candidate').count(),3);
  assert.match(await page.locator('.fen-display code').innerText(),/ b - - 0 1$/);
  await page.getByRole('button',{name:'Toggle theme',exact:true}).click();
  await page.getByRole('button',{name:'Custom board',exact:true}).click();
  await page.screenshot({path:'.local/custom-editor-dark.png',fullPage:true});
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   await page.getByRole('button',{name:'Custom board',exact:true}).click();
   await checkSquares();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await editor.evaluate(el=>el.scrollWidth<=el.clientWidth),JSON.stringify(await editor.evaluate(el=>Array.from(el.querySelectorAll('*')).filter(node=>node.getBoundingClientRect().right>el.getBoundingClientRect().right+1).map(node=>({class:node.className,width:node.getBoundingClientRect().width})))));
   await page.screenshot({path:`.local/custom-editor-${width}.png`,fullPage:true});
   await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  }
  // Exercise real touch pointer input, including pointer capture, in Chromium.
  const touch=await browser.newPage({viewport:{width:650,height:1000},hasTouch:true,isMobile:true});
  touch.on('pageerror',error=>errors.push(error.message));await touch.goto(url);
  await touch.getByRole('button',{name:'Custom board',exact:true}).click();
  await touch.getByRole('button',{name:'Clear board',exact:true}).click();
  const from=await touch.getByRole('button',{name:'Place White king',exact:true}).boundingBox();
  const to=await touch.locator('[data-editor-square="e1"]').boundingBox();
  const cdp=await touch.context().newCDPSession(touch);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:from.x+from.width/2,y:from.y+from.height/2}]});
  for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+from.width/2+(to.x+to.width/2-from.x-from.width/2)*i/12,y:from.y+from.height/2+(to.y+to.height/2-from.y-from.height/2)*i/12}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.match(await touch.locator('[data-editor-square="e1"]').getAttribute('aria-label'),/White king/);
  assert.deepEqual(errors,[]);
  console.log('Custom editor passed: mouse/touch drags, palette copies, moves, replacement, removal, tap placement, flip, castling cleanup, invalid diagrams, persistence, Stockfish analysis, themes, and mobile overflow.');
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
