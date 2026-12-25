// node build-page.cjs <game tree> <out.html> : the tree's own page plus valley-data.js, valley.js and page.js. The game's files are read, never written.
const fs=require('fs'),path=require('path'),[,,tree,out]=process.argv,d=path.join(tree,'drive3'),read=f=>fs.readFileSync(d+'/'+f,'utf8')
const list=eval(read('build.cjs').match(/\[('base'[^\]]+)\]/)[0]);let page=read('page.html').replace('/*CONTROL*/',()=>read('controls.css'))
for(const n of ['sky','atlas','materials','main'])page=page.replace('@'+n+'@',()=>read((n==='main'?'../work/':'')+n+'.txt').trim())
page=page.replace('/*THREE*/',()=>'/*'+read('LICENSE')+'*/\n'+read('three.min.js')).replace('/*GAME*/',()=>[...list.map(k=>read(k+'.js')),...['valley-data','valley','ruin','pixel','paint','hud-fonts','glass-hud','page'].map(k=>fs.readFileSync(__dirname+'/'+k+'.js','utf8'))].join('\n'))
fs.writeFileSync(out,page)
