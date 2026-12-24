// node build-test.cjs <game tree> <out.html> : the tree's own page with the two hud-art files added after its last instrument file. Changes nothing in the tree.
const fs=require('fs'),path=require('path'),[,,tree,out]=process.argv,d=path.join(tree,'drive3'),mine=path.join(__dirname,'../../drive3')
const src=fs.readFileSync(d+'/build.cjs','utf8'),list=eval(src.match(/\[('base'[^\]]+)\]/)[0]),read=f=>fs.readFileSync(d+'/'+f,'utf8')
list.splice(list.indexOf('game'),0,'hud-art-data','hud-art')
let page=read('page.html').replace('/*CONTROL*/',()=>read('controls.css'))
for(const n of ['sky','atlas','materials','main'])page=page.replace('@'+n+'@',()=>read((n==='main'?'../work/':'')+n+'.txt').trim())
page=page.replace('/*THREE*/',()=>'/*'+read('LICENSE')+'*/\n'+read('three.min.js')).replace('/*GAME*/',()=>list.map(k=>fs.readFileSync((/^hud-art/.test(k)?mine:d)+'/'+k+'.js','utf8')).join('\n'))
fs.writeFileSync(out,page)
