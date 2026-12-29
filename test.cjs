const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const url=process.argv[2]||'file:///'+process.cwd().replaceAll('\\','/')+'/index.html';
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try {
await Promise.all(['desktop','phone','backup'].map(async name=>{
const dims={desktop:[1366,840],phone:[390,844],backup:[320,568]}[name];
const page=await browser.newPage({viewport:{width:dims[0],height:dims[1]},reducedMotion:name==='backup'?'reduce':'no-preference',hasTouch:name!=='desktop'});
const errors=[];page.on('pageerror',err=>errors.push(err.message));
if(name==='backup')await page.addInitScript(()=>{const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){if(t==='webgl2')return null;return ctx.call(this,t,...args)}});
await page.goto(url);await page.waitForSelector('#stage[data-lit="5"]');await page.evaluate(()=>document.fonts.ready);
await page.evaluate(()=>{window.states=[];new MutationObserver(()=>{let a=[document.querySelector('main').dataset.mode,document.querySelector('#count').textContent,document.querySelector('#stage').dataset.lit].join('/');if(states.at(-1)!==a)states.push(a)}).observe(document.querySelector('main'),{subtree:true,attributes:true,childList:true})});
const check=async (mode,lit,tag)=>{
  await page.waitForSelector('main[data-mode='+mode+'] #stage[data-lit="'+lit+'"]',{timeout:6000});
  await page.waitForTimeout(360);
  const sizes=await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]);
  console.log(name,mode,sizes);
  await page.screenshot({path:name+tag+'.png'});
  assert(sizes[0]<=dims[0]&&sizes[1]<=dims[1]+1);
};
const click=async()=>name==='desktop'?page.keyboard.press('Enter'):page.tap('button');
await check('intro',5,'');if(name==='desktop')await page.keyboard.press('Tab');
await click();
if(name==='phone'){await page.waitForTimeout(620);await page.screenshot({path:'spin.png'});await page.waitForTimeout(1300);await page.screenshot({path:'blow.png'})}
await check('retry',1,'-again');await click();await check('done',0,'-end');
await click();await check('intro',5,'-reset');
console.log(name,JSON.stringify(await page.evaluate(()=>states)),errors);assert(!errors.length);
await page.close();
}));
}finally{await browser.close()}
})();
