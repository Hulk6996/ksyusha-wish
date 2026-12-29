import {makeCake} from './cake.js';
const $=q=>document.querySelector(q);
const block=$('main'),button=$('main .ts-button'),stage=$('#stage'),model=$('#model'),fire=$('#flames'),ctx=fire.getContext('2d'),count=$('#count');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const welcome=$('#welcome');
function openCard(){
  if(!block.inert)return;
  block.inert=false;
  welcome.classList.add('leaving');
  welcome.inert=true;
  button.focus({preventScroll:true});
  setTimeout(()=>welcome.remove(),calm.matches?0:450);
}
$('#open-card').addEventListener('click',openCard);
welcome.addEventListener('keydown',e=>{if(e.key==='Escape')openCard()});
const music=$('#music'),sound=$('#sound');
let audioContext,buffer,source,startedAt=0,offset=0,playing=false,playId=0;
function showPlayback(on){
  playing=on;
  sound.querySelector('span').textContent=on?'Пауза':'Включить трек';
  sound.querySelector('path').setAttribute('d',on?'M5 4H8V16H5ZM12 4H15V16H12Z':'M5 3L17 10L5 17Z');
}
function prepareMusic(){
  try{
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    audioContext??=new AudioEngine();
    audioContext.resume().catch(()=>{});
    if(!buffer)buffer=fetch(music.src).then(r=>r.arrayBuffer()).then(bytes=>audioContext.decodeAudioData(bytes)).catch(()=>null);
  }catch{music.load()}
}
function stopMusic(reset=false){
  ++playId;
  if(source){
    offset+=audioContext.currentTime-startedAt;
    source.onended=null;source.stop();source.disconnect();source=null;
  }
  music.pause();
  if(reset){offset=0;music.currentTime=0}
  showPlayback(false);
}
async function playMusic(){
  const id=++playId;
  const clip=await buffer;
  if(id!==playId||round!==2)return;
  try{
    if(clip&&audioContext.state==='running'){
      source=audioContext.createBufferSource();source.buffer=clip;
      source.connect(audioContext.destination);
      source.onended=()=>{source.disconnect();source=null;offset=0;showPlayback(false)};
      startedAt=audioContext.currentTime;source.start(0,offset%clip.duration);
    }else{
      await music.play();
    }
    if(id===playId)showPlayback(true);
  }catch{if(id===playId)showPlayback(false)}
}
music.addEventListener('ended',()=>showPlayback(false));
sound.addEventListener('click',()=>{
  if(playing)stopMusic();else {prepareMusic();playMusic()}
});
showPlayback(false);
// Backup frames come from the same model with exactly the same camera.
function makeBackup(){
  const frames=JSON.parse($('#fallback').textContent).map(([src,pts])=>{
    const img=new Image();img.src=src;return {img,pts};
  });
  const view=document.createElement('canvas');model.replaceWith(view);
  const g=view.getContext('2d');
  let latest;
  return (angle,w,h)=>{
    const i=Math.round((angle-.162)*48/(Math.PI*2))%48;
    const frame=latest=frames[i],scale=Math.min(w/8.78,h/6);
    const dx=scale*8.78,dy=scale*6;
    function paint(){
      if(latest!==frame)return;
      view.width=w;view.height=h;
      g.drawImage(frame.img,(w-dx)/2,(h-dy)/2,dx,dy);
    }
    if(frame.img.complete)paint();else frame.img.onload=paint;
    return frame.pts.map(([x,y])=>[(w-dx)/2+x*dx,(h-dy)/2+y*dy,scale]);
  };
}
let draw;
try{draw=model.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})?makeCake(model):makeBackup()}
catch{draw=makeBackup()}
model.addEventListener('webglcontextlost',()=>{draw=makeBackup();lastAngle=null});
let active=false,round=0,start=0,lastAngle=null,angle=.162,points,w,h;
function resize(){
  if(!stage.clientWidth||!stage.clientHeight)return;
  let dpr=Math.min(devicePixelRatio*1.25,2.7);
  w=fire.width=Math.round(stage.clientWidth*dpr);h=fire.height=Math.round(stage.clientHeight*dpr*6/4.44);
  lastAngle=null;
}
new ResizeObserver(resize).observe(stage);resize();
const bits=[[6,32,31],[12,70,-40],[21,37,-61],[27,8,35],[35,89,-28],[66,86,33],[78,36,-32],[88,64,43],[93,31,-31],[71,12,70],[4,56,-44],[96,53,35],[24,80,40],[80,78,-30]];
bits.forEach(([x,y,a],i)=>{
  let bit=document.createElement('i');bit.style.cssText='left:'+x+'%;top:'+y+'%;transform:rotate('+a+'deg);background:'+['#ffdf73','#75eaaa','#a6e664','#45af83'][i%4];
  $('.sprinkles').append(bit);
});
function flame(x,y,scale,t,i,level,breeze){
  if(level<=0)return;
  const s=calm.matches?0:Math.sin(t*7.41+i*2.7)+.42*Math.cos(t*18+i);
  ctx.save();ctx.translate(x,y);ctx.scale(scale*level,scale*level);
  let halo=ctx.createRadialGradient(0,-.17,0,0,-.17,.52);
  halo.addColorStop(0,'#ffb320ac');halo.addColorStop(.43,'#ffc03550');halo.addColorStop(.76,'#ffc03511');halo.addColorStop(1,'#ffd34d00');
  ctx.fillStyle=halo;ctx.fillRect(-.56,-.74,1.12,1.12);
  ctx.rotate(breeze*1.18+s*.042);ctx.scale(1-s*.055,1+s*.072);
  const grad=ctx.createLinearGradient(0,-.49,0,0);
  grad.addColorStop(0,'#ff5612');grad.addColorStop(.56,'#ff9212');grad.addColorStop(.92,'#ffb118');grad.addColorStop(1,'#ff7236');
  function drop(height,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(-r*.93,-.016,-r*1.57,-height*.35,.035*s,-height);
    ctx.bezierCurveTo(.035*s+r*.49,-height*.715,r*1.92,-height*.113,0,0);ctx.fill();
  }
  drop(.477,.135,grad);drop(.345,.099,'#ffe857');drop(.233,.065,'#fffbea');ctx.restore();
}
function smoke(x,y,scale,t,i){
  if(t<0||t>1.45||calm.matches)return;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.globalAlpha=.68*(1-t/1.45);
  ctx.beginPath();ctx.lineWidth=.024+t*.02;ctx.lineCap='round';ctx.strokeStyle='#e2f9e9';
  for(let j=0;j<=32;j++){
    const u=j/32,q=t*(.35+.8*u);
    ctx.lineTo(q*(.27+.16*Math.sin(u*6+i+t*4)),-q*.74);
  }
  ctx.stroke();ctx.restore();
}
const turnTime=4,beat=1.2,blowAt=turnTime+1;
let live=5;
function render(t){
  if(round===2)return;
  const sec=t*.001,elapsed=active?(t-start)/1000:0;
  if(active)advance(elapsed);
  if(round===2)return;
  if(lastAngle!==angle){points=draw(angle,w,h);lastAngle=angle}
  ctx.clearRect(0,0,w,h);live=0;
  const wind=active&&!calm.matches?Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(elapsed-blowAt-.06)/.83)))):0;
  for(let i=0;i<5;i++){
    const [x,y,s]=points[i],at=blowAt+(round===1?.54:.27+i*.105);
    const age=active?elapsed-at:0;
    let level=round===2||round===1&&i!==2?0:1;
    if(active&&level&&(i!==2||round===1)){
      level=Math.max(0,Math.min(1,1-age/.165));smoke(x,y,s,age-.12,i);
    }
    flame(x,y,s,sec,i,level,wind);if(level>0)live++;
  }
  stage.dataset.lit=live;
  requestAnimationFrame(render);
}
function pop(el){
  el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
}
const title=$('h1'),hint=$('#hint'),initial=title.innerHTML,help=hint.textContent;
let lastNum=0;
function advance(elapsed){
  const u=Math.max(0,Math.min(1,elapsed/turnTime));
  // Both angular speed and acceleration approach zero at the end.
  angle=.162+(calm.matches||u===1?0:Math.PI*2*(u-Math.sin(2*Math.PI*u)/(2*Math.PI)));
  const n=elapsed<turnTime-2*beat?0:elapsed<turnTime-beat?3:elapsed<turnTime?2:1;
  if(elapsed>=blowAt-.3){
    block.classList.remove('counting');
    count.classList.remove('pop');
    if(elapsed>=blowAt&&lastNum!==-1){
      lastNum=-1;count.textContent='';
      title.innerHTML='Дуй <br>на экран!';hint.textContent='Задувай скорей!';pop(title);
    }
  }else if(n>0&&n!==lastNum){
    block.classList.add('counting');
    count.textContent=n;pop(count);lastNum=n;
  }
  if(round===1&&elapsed>=blowAt+.88&&!calm.matches)block.classList.add('leaving');
  if(elapsed>=blowAt+(round===1&&!calm.matches?1.42:beat)){
    round++;active=false;lastNum=0;count.textContent='';
    if(round===1){
      block.dataset.mode='retry';title.innerHTML='Ну даёшь! <br>Давай ещё раз?';
      hint.textContent='Осталась одна свечка. Теперь дуй сильнее!';
      stage.setAttribute('aria-label','На торте осталась гореть одна свеча');
    }else{
      block.classList.remove('leaving');stage.dataset.lit='0';block.dataset.mode='done';title.innerHTML='С днём рождения, <br>Ксюша!';
      button.querySelector('span').textContent='Ещё разок';stage.setAttribute('aria-label','Все свечи погасли');
      playMusic();celebrate();
    }
    pop(title);button.focus({preventScroll:true});
  }
}
const initialLabel=stage.getAttribute('aria-label');
button.addEventListener('click',()=>{
  if(active)return;
  if(round===2){
    round=0;block.dataset.mode='intro';button.querySelector('span').textContent='Готова';
    title.innerHTML=initial;hint.textContent=help;stage.setAttribute('aria-label',initialLabel);
    stopMusic(true);stopParty();resize();requestAnimationFrame(render);return;
  }
  prepareMusic();active=true;start=performance.now();block.dataset.mode='spin';
  title.innerHTML=round?'Последняя <br>свечка!':'Загадывай <br>желание!';
  hint.textContent='Дуй, когда исчезнет единица';advance(0);
});
let animation;
function stopParty(){
  cancelAnimationFrame(animation);const c=$('#party');c.width=1;c.height=1;
}
function celebrate(){
  if(calm.matches)return;
  const c=$('#party'),g=c.getContext('2d'),W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio,2);
  c.width=W*d;c.height=H*d;g.scale(d,d);
  let particles=[],palette=['#d0ff6b','#fff5ba','#ffb82e','#46c58b','#65efce','#a4ec66'],epoch=performance.now();
  function burst(x,y,delay,n,firework){
    for(let i=0;i<n;i++){
      const a=firework?Math.PI*2*i/n:Math.random()*1.14-2.14+(x>W/2?-.48:.48),v=firework?(90+Math.random()*125):H*(.78+Math.random()*.91);
      particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,firework,delay:delay+Math.random()*.11,color:palette[i%6],size:Math.random()*6+5,i});
    }
  }
  burst(W*.04,H*.81,0,86,false);burst(W*.96,H*.81,.05,86,false);
  for(let j=0;j<6;j++)burst(W*(j%2?.81:.19),H*(.15+Math.random()*.34),j*.45,43,true);
  function paint(now){
    const sec=(now-epoch)/1000;g.clearRect(0,0,W,H);
    for(let p of particles){
      let t=sec-p.delay;if(t<0)continue;
      let s=1-Math.exp(-t*1.34),x=p.x+p.vx*s*.85,y=p.y+p.vy*s*.85+t*t*(p.firework?49:H*.18);
      g.save();g.fillStyle=g.strokeStyle=p.color;g.lineCap='round';g.lineWidth=2.7;
      if(p.firework){
        g.globalAlpha=Math.max(0,1-t);g.beginPath();g.moveTo(x,y);g.lineTo(x-p.vx*(1-s)*.16,y-p.vy*(1-s)*.16);g.stroke();
      }else{
        g.translate(x+17*Math.sin(t*4+p.i),y);g.rotate(t*6+p.i);g.fillRect(-p.size*.5,-3,p.size*1.3,Math.cos(t*7+p.i)*7);
      }
      g.restore();
    }
    if(sec<4.2)animation=requestAnimationFrame(paint);else stopParty();
  }
  animation=requestAnimationFrame(paint);
}
requestAnimationFrame(render);
