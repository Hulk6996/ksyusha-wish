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
fs.writeFileSync('index.html',html);
