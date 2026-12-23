// node drive3/build.cjs && node art/cabin-furniture/build-inspect.cjs  ->  outputs/cabin-furniture-inspect.html : the built game plus inspect.js
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),src=fs.readFileSync(root+'/outputs/风过旷野-白草坡维修间.html','utf8'),i=src.lastIndexOf('init().catch(')
if(i<0)throw Error('init() not found');fs.writeFileSync(root+'/outputs/cabin-furniture-inspect.html',src.slice(0,i)+fs.readFileSync(__dirname+'/inspect.js','utf8')+'\n'+src.slice(i));console.log('outputs/cabin-furniture-inspect.html')
