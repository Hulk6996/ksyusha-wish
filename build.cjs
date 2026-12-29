const fs=require('fs'),esbuild=require('esbuild');
const read=f=>fs.readFileSync(f,'utf8');
let css='',licenses='';
for(let [name,dir,slug,w] of [['Rubik','@fontsource-variable/rubik','rubik','wght'],['Marck','@fontsource/marck-script','marck-script','400']]){
  for(let subset of ['cyrillic','latin']){
    const data=fs.readFileSync('node_modules/'+dir+'/files/'+slug+'-'+subset+'-'+w+'-normal.woff2').toString('base64');
    css+='@font-face{font-family:'+name+';font-weight:'+(w==='wght'?'300 900':'400')+';src:url(data:font/woff2;base64,'+data+') format("woff2");'+(subset==='cyrillic'?'unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;':'')+'}\n';
  }
  licenses+=read('node_modules/'+dir+'/LICENSE')+'\n';
}
licenses+=read('node_modules/three/LICENSE');
const js=esbuild.buildSync({entryPoints:['app.js'],bundle:true,write:false,minify:true,target:['es2020']}).outputFiles[0].text;
let html=read('page.html').replace('/*STYLE*/',()=>css+read('style.css')).replace('/*APP*/',()=>js).replace('</head>',()=> '<!--\n'+licenses.replaceAll('--','—')+'-->\n</head>');
if(fs.existsSync('fallback.json'))html=html.replace('/*MODEL*/',()=>read('fallback.json'));
if(process.argv.includes('--web')){
  fs.mkdirSync('site',{recursive:true});
  for(const name of ['portrait.png','dynasty.mp3'])fs.copyFileSync(name,'site/'+name);
  fs.writeFileSync('site/index.html',html);
}else{
  for(const [name,type] of [['portrait.png','image/png'],['dynasty.mp3','audio/mpeg']]){
    html=html.replace('src="'+name+'"',()=> 'src="data:'+type+';base64,'+fs.readFileSync(name).toString('base64')+'"');
  }
  fs.writeFileSync('index.html',html);
}
