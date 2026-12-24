// Optional compact web export. Run after build.cjs, with sharp installed.
const fs=require('fs'),sharp=require('sharp'),path=require('path')
async function main(){
 const dest=path.resolve(process.argv[2]||'outputs/mobile')
 fs.mkdirSync(dest,{recursive:true})
 let page=fs.readFileSync(path.join(__dirname,'../outputs/风过旷野-白草坡维修间.html'),'utf8')
 let i=0
 for(let m of page.matchAll(/src="(data:image\/[^"]+)"/g)){
 i++
 const data=await sharp(Buffer.from(m[1].split(',')[1],'base64')).webp({quality:91}).toBuffer()
 page=page.replace(m[1],'data:image/webp;base64,'+data.toString('base64'))
 }
 if(i!==4)throw Error('missing art')
 // Compact preview shares the furniture touch mesh on desktop too; full export keeps both.
 page=page.replace(/const FA_ART=\{glb:"[^"]*"/, 'const FA_ART={glb:""')
 page=page.trimEnd()+'\n'
 fs.writeFileSync(path.join(dest,'index.html'),page)
 fs.writeFileSync(path.join(__dirname,'../outputs/风过旷野-白草坡维修间轻量版.html'),page)
}
main().catch(e=>{console.error(e);process.exitCode=1})

