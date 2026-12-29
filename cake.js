import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function makeCake(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4.5,4.5,2.4,-2.4,.1,60);
  camera.position.set(0,5.75,16);camera.lookAt(0,1.66,0);
  const color=(c,roughness=.54)=>new T.MeshStandardMaterial({color:c,roughness});
  const cream=color(0xffecc8), chocolate=color(0x743420),ear=color(0x511f18),tan=color(0xdf863e),nose=color(0x231318,.31), glaze=color(0x532018,.34),wax=color(0xfff5dc);
  const red=color(0xf53141),pink=color(0xff7599),blue=color(0x50acff),gold=color(0xffb311),white=new T.MeshBasicMaterial({color:0xffffff});
  const root=new T.Group();scene.add(root);
  function add(parent,geo,mat,x=0,y=0,z=0){
    const ob=new T.Mesh(geo,mat);ob.position.set(x,y,z);parent.add(ob);return ob;
  }
  const sphere=new T.SphereGeometry(1,48,32),small=new T.SphereGeometry(1,20,14);
  function oval(parent,mat,x,y,z,a,b,c){
    const ob=add(parent,a<.14?small:sphere,mat,x,y,z);ob.scale.set(a,b,c);return ob;
  }
  function tube(parent,mat,points,r){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    add(parent,new T.TubeGeometry(curve,24,r,10,false),mat);
    for(const i of [0,points.length-1])oval(parent,mat,...points[i],r,r,r);
  }
  function texture(s,fn){
    const c=document.createElement('canvas');c.width=c.height=s;fn(c.getContext('2d'),s);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
  }
  const shade=texture(256,(ctx,s)=>{
    const g=ctx.createRadialGradient(128,128,0,128,128,128);
    for(const [p,a] of [[0,1],[.5,.76],[.72,.4],[.88,.1],[1,0]])g.addColorStop(p,'rgba(70,13,9,'+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,s,s);
  });
  function shadow(parent,x,y,z,w,d,a){
    const o=add(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:a,depthWrite:false}),x,y,z);
    o.rotation.x=-Math.PI/2;
  }
  shadow(root,.1,-.03,.04,9.12,4.4,.28);
  shadow(root,0,-.015,0,7.88,3.46,.44);
  const plate=new T.LatheGeometry([[0,0],[.7,0],[.83,.012],[.94,.07],[.992,.15],[1,.205],[.998,.233],[.987,.25],[.97,.25],[.93,.21],[.88,.169],[.79,.154],[0,.154]].map(p=>new T.Vector2(...p)),160);
  const dish=add(root,plate,color(0x8cdfae,.36));dish.scale.set(4.05,1,1.8);
  const rim=add(root,new T.TorusGeometry(1,.008,10,160),color(0xf3ffd1),0,.249,0);
  rim.rotation.x=Math.PI/2;rim.scale.set(3.964,1.757,2);
  shadow(root,.05,.16,0,7.2,2.8,.34);
  shadow(root,.2,.17,0,6.6,2.19,.46);
  shadow(root,-2.32,.18,.31,2.63,2.04,.34);
  let seed=127;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const crumb=texture(512,(g,s)=>{
    g.fillStyle='#ab532b';g.fillRect(0,0,s,s);
    for(let i=0;i<45000;i++){
      g.fillStyle=rand()<.52?'rgba(75,21,5,.3)':'rgba(255,195,104,.28)';
      g.beginPath();g.arc(rand()*s,rand()*s,rand()*1.75,0,Math.PI*2);g.fill();
    }
  });
  const sponge=color(0xffffff,.87);sponge.map=crumb;sponge.bumpMap=crumb;sponge.bumpScale=.035;
  // A capsule-shaped cake. Sweep each icing profile along the same perimeter.
  const length=3.36,rad=.84,cx=.42,pi=Math.PI,per=2*length+2*pi*rad;
  function edge(u){
    let d=u*per,side=1;
    if(d>=per/2){side=-1;d-=per/2}
    let a=Math.max(0,d-length)/rad;
    return [(Math.min(length,d)-length/2)*side+cx,Math.sin(a)*side,Math.cos(a)*side];
  }
  function layer(profile,mat,drip=false){
    const geo=new T.BufferGeometry(),v=[],uv=[],idx=[],rows=profile.length,N=400;
    for(let i=0;i<=N;i++){
      const u=i/N,[x,dx,dz]=edge(u),phase=u*2*pi;
      const dip=drip?Math.pow(.5+.5*Math.cos(phase*17+.48*Math.sin(phase*8)),1.6)*(.155+.072*Math.sin(phase*7))+.03*Math.sin(phase*9):0;
      profile.forEach(([r,h,k=0],j)=>{
        v.push(x+dx*r,h-dip*k,dz*r);uv.push(u*4,h*.58);
        if(i<N&&j<rows-1){const a=i*rows+j,b=a+rows;idx.push(a,b,a+1,b,b+1,a+1)}
      });
    }
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    add(root,geo,mat);
  }
  layer([[0,.39],[.66,.39],[.78,.44],[.819,.53],[.82,1.47],[.77,1.57],[0,1.58]],sponge);
  for(const h of [.72,1.135]){
    layer([[.8,h],[.83,h+.008],[.846,h+.044],[.844,h+.114],[.824,h+.148],[.8,h+.15]],cream);
    layer([[.82,h+.064],[.848,h+.076],[.85,h+.098],[.84,h+.116],[.823,h+.121]],color(0xaad856));
  }
  layer([[.802,1.46,1],[.845,1.426,1],[.884,1.448,1],[.895,1.49,.95],[.897,1.56,.55],[.892,1.642,.12],[.864,1.74],[.815,1.81],[.72,1.866],[.58,1.89],[.24,1.9],[0,1.9]],glaze,true);
  // Piped vanilla shells along the top edge.
  const swirl=new T.LatheGeometry([[0,0],[.091,0],[.119,.043],[.121,.083],[.108,.123],[.07,.166],[.034,.2],[0,.237]].map(p=>new T.Vector2(...p)),36);
  const pos=swirl.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i),f=1+.14*Math.sin(Math.atan2(z,x)*6+h*24);
    pos.setXYZ(i,x*f+h*h*1.35,h,z*f);
  }
  swirl.computeVertexNormals();
  for(let i=0;i<47;i++){
    const [x,dx,dz]=edge(i/47);
    add(root,swirl,cream,x+dx*.647,1.85,dz*.647).rotation.y=-i/47*pi*2;
  }
  const sugar=[red,color(0xa6ec35),color(0x2ad69e),gold,cream],bit=new T.CapsuleGeometry(.024,.075,4,8);
  for(let i=0;i<108;i++){
    const x=rand()*4-1.6,z=(rand()-.5)*.95;
    const s=add(root,bit,sugar[i%5],x,1.925,z);s.rotation.set(pi/2,0,rand()*pi);
  }
  for(let i=0;i<74;i++){
    let [x,dx,dz]=edge((i+rand()*.65)/74);
    const s=add(root,bit,sugar[i%5],x+dx*.901,1.515+rand()*.135,dz*.901);
    s.rotation.order='YXZ';s.rotation.set(0,Math.atan2(dx,dz),rand()*pi);
  }
  // Paws and curled chocolate tail.
  for(const x of [-1.57,2.17])for(const side of [1,-1]){
    const z=side*.625;
    shadow(root,x,.172,z,1.18,1.12,.69);
    oval(root,chocolate,x,.645,z,.342,.478,.34);
    oval(root,tan,x-.093,.366,z+side*.084,.414,.207,.335);
    for(const k of [-1,0,1])oval(root,tan,x-.25+.142*k,.344,z+side*.285,.124,.145,.143);
  }
  tube(root,chocolate,[[2.6,.98,0],[3.07,1.225,0],[3.4,1.64,0],[3.405,2.01,.025],[3.244,2.192,.044]],.119);
  oval(root,chocolate,-1.834,1.13,0,.7,.865,.75);
  const collar=add(root,new T.TorusGeometry(.746,.108,16,80),color(0x11ac64),-1.899,1.059,0);collar.rotation.z=1.26;
  oval(root,gold,-1.921,.896,.826,.136,.154,.064);
  const head=new T.Group();root.add(head);head.position.set(-2.182,1.779,.12);head.rotation.set(-.078,-.594,.103,'YXZ');
  oval(head,chocolate,0,0,0,.908,.904,.878);
  for(const side of [-1,1]){
    const flap=oval(head,ear,side*.851,-.147,.038,.355,.812,.505);flap.rotation.z=side*.234;flap.rotation.x=.175;
    oval(head,tan,side*.406,.463,.633,.155,.091,.085).rotation.z=side*-.24;
    oval(head,nose,side*.403,.157,.764,.147,.175,.125);
    oval(head,white,side*.403-.034,.224,.871,.041,.045,.02);
    oval(head,white,side*.403+.032,.149,.885,.015,.015,.01);
    oval(head,color(0xcf5645),side*.59,-.106,.652,.118,.066,.048).rotation.y=side*.66;
  }
  oval(head,nose,0,-.421,.979,.305,.212,.301);
  const tongue=oval(head,pink,.048,-.57,1.098,.177,.223,.118);tongue.rotation.x=.402;
  tube(head,red,[[.051,-.523,1.214],[.057,-.61,1.203],[.06,-.663,1.172]],.012);
  oval(head,tan,0,-.204,.92,.503,.344,.593);
  for(const side of [-1,1]){
    oval(head,tan,side*.171,-.305,1.177,.306,.223,.29);
    for(const [x,y,z] of [[.28,-.291,1.449],[.353,-.338,1.403],[.266,-.384,1.435]])
      oval(head,chocolate,side*x,y,z,.022,.022,.022);
  }
  oval(head,nose,0,-.095,1.445,.267,.182,.182);
  oval(head,white,-.044,-.018,1.604,.057,.024,.012).rotation.z=.26;
  const candles=[];
  const waxColors=[color(0x10ba73),gold,color(0x23ca92),gold,color(0x10ba73)];
  for(let i=0;i<5;i++){
    const x=-1.005+i*.791,h=[.99,1.17,1.305,1.126,1.005][i],z=.028;
    const y=1.899+h;
    add(root,new T.CylinderGeometry(.088,.09,h,32),wax,x,1.899+h/2,z);
    let verts=[],index=[];
    for(let j=0;j<=126;j++){
      const a=j/126*2*pi*h/.257;
      for(const d of [0,.126])verts.push(x+.091*Math.sin(a),1.899+Math.min(h,j/126*h+d),z+.091*Math.cos(a));
      const n=j*2;if(j<126)index.push(n,n+2,n+1,n+1,n+2,n+3);
    }
    const stripe=new T.BufferGeometry();stripe.setIndex(index);stripe.setAttribute('position',new T.Float32BufferAttribute(verts,3));stripe.computeVertexNormals();
    add(root,stripe,waxColors[i]);
    tube(root,ear,[[x,y,z],[x+.017,y+.088,z],[x+.007,y+.114,z]],.017);
    candles.push(new T.Vector3(x,y+.075,z));
  }
  // Batch by material so rotation is light enough for phones.
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(ob=>{
    if(!ob.isMesh||ob.material.transparent)return;
    const list=batches.get(ob.material)||[];
    const geo=ob.geometry.clone().applyMatrix4(ob.matrixWorld);
    if(!ob.material.map)geo.deleteAttribute('uv');
    list.push(geo);
    batches.set(ob.material,list);
  });
  const keep=root.children.filter(o=>o.material?.transparent);
  root.clear();root.add(...keep);
  for(const [mat,parts] of batches){
    if(parts.length===1)add(root,parts[0],mat);
    else add(root,mergeGeometries(parts),mat);
  }
  scene.add(new T.HemisphereLight(0xfff5ea,0xffcfbb,1.54));
  const light=(x,y,z,c,p)=>{const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)};
  light(-4,7,4,0xfff5e8,2.18);light(2,4,-4,0xffedcc,3.54);light(3,1,4,0xfff4ff,.54);
  let width,height,scale;
  return (angle,w,h)=>{
    if(width!==w||height!==h){
      width=w;height=h;scale=Math.min(w/8.78,h/4.44);
      camera.right=w/(2*scale);camera.left=-camera.right;
      camera.top=h/(2*scale);camera.bottom=-camera.top;
      camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    }
    root.rotation.y=angle;renderer.render(scene,camera);
    return candles.map(point=>{
      const p=point.clone().applyMatrix4(root.matrixWorld).project(camera);
      return [(p.x+1)*w/2,(1-p.y)*h/2,scale,p.z];
    });
  };
}

