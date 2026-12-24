const fs=require('fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
fs.mkdirSync('../outputs',{recursive:true})
let page=read('page.html').replace('/*CONTROL*/',()=>read('controls.css'))
for(let name of ['sky','atlas','materials','main'])page=page.replace('@'+name+'@',()=>read((name==='main'?'../work/':'')+name+'.txt').trim())
page=page.replace('/*THREE*/',()=> '/*'+read('LICENSE')+'*/\n'+read('three.min.js')).replace('/*GAME*/',()=>['base','art','land','whitegrass-data','whitegrass','station','station-fallback','regions','car','w07-data','w07','landscape-data','landscape','driver','repair','weather','assembly','utilities','home','life','workshop','furniture-art-data','furniture-art','cabin','cabin-safety','discovery','instruments','route','roadlife','cargo','game'].map(k=>read(k+'.js')).join('\n'))
fs.writeFileSync('../outputs/风过旷野-白草坡维修间.html',page)

