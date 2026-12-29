const {chromium}=require('playwright-core'),esbuild=require('esbuild'),fs=require('fs');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage();
await page.setContent('<canvas></canvas>');
await page.addScriptTag({content:esbuild.buildSync({entryPoints:['cake.js'],bundle:true,write:false,globalName:'Cake'}).outputFiles[0].text});
const data=await page.evaluate(()=>{
 const canvas=document.querySelector('canvas'),draw=Cake.makeCake(canvas),frames=[];
 for(let i=0;i<48;i++){
   let w=i===0?1317:659,h=i===0?666:333;
   const pts=draw(.162+Math.PI*2*i/48,w,h);
   frames.push([canvas.toDataURL('image/webp',i===0?.95:.82),pts.map(([x,y,s])=>[+(x/w).toFixed(5),+(y/h).toFixed(5)])]);
 }
 return frames;
});
fs.writeFileSync('fallback.json',JSON.stringify(data));console.log('frames',data.length,fs.statSync('fallback.json').size);
}finally{await browser.close()}
})();
