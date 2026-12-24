// node pack.mjs : furniture_runtime.glb + assembly.json -> furniture.glb (desktop) + furniture_lite.glb (touch) and drive3/furniture-art-data.js
// Quantised, meshopt-compressed, WebP textures. Uses the packages installed for ../whitegrass (npm install there first).
import {createRequire} from 'module'
import {pathToFileURL} from 'url'
import fs from 'fs'
import path from 'path'
const here=path.dirname(new URL(import.meta.url).pathname),nm=here+'/../whitegrass/node_modules/'
const from=async n=>{const p=JSON.parse(fs.readFileSync(nm+n+'/package.json')),e=p.exports?.['.']??p.exports,f=[e?.import,e?.default,e?.node,p.module,p.main].map(q=>typeof q==='object'?q?.default:q).find(q=>typeof q==='string');return import(pathToFileURL(nm+n+'/'+f))}
const {NodeIO}=await from('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=await from('@gltf-transform/extensions'),{reorder,quantize,cloneDocument,compactPrimitive,prune}=await from('@gltf-transform/functions'),{MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier}=await from('meshoptimizer')
const sharp=createRequire(import.meta.url)(nm+'sharp')
await MeshoptEncoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const doc=await io.read(here+'/furniture_runtime.glb'),count=d=>d.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((q,p)=>q+p.getIndices().getCount()/3,0),0)
const KEEP=/Blanket|_Water$|Film|CupWater|Stream|Bolt|Nut|Slat/ // the blanket is unrolled row by row, the rest is small already
const lite=cloneDocument(doc)
for(const m of lite.getRoot().listMeshes())for(const p of m.listPrimitives()){
 if(KEEP.test(m.getName()))continue
 const ix=new Uint32Array(p.getIndices().getArray()),P=p.getAttribute('POSITION').getArray(),N=p.getAttribute('NORMAL').getArray(),U=p.getAttribute('TEXCOORD_0').getArray(),n=P.length/3,at=new Float32Array(n*5)
 for(let i=0;i<n;i++)at.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2],U[i*2+1]],i*5)
 const [r]=MeshoptSimplifier.simplifyWithAttributes(ix,P,3,at,5,/Mattress/.test(m.getName())?[.004,.004,.004,.6,.6]:[.004,.004,.004,.02,.02],null,Math.floor(ix.length/3*.42)*3,.0022,['ErrorAbsolute'])
 p.setIndices(lite.createAccessor().setType('SCALAR').setArray(r.slice()).setBuffer(lite.getRoot().listBuffers()[0]));compactPrimitive(p)
}
const png=here+'/textures/furniture.png',out={}
for(const [name,d,w,q] of [['furniture',doc,2048,86],['furniture_lite',lite,1024,82]]){
 const tex=await sharp(png).resize(w).webp({quality:q,alphaQuality:92,smartSubsample:true}).toBuffer();fs.writeFileSync(here+'/textures/'+name+'.webp',tex)
 d.createExtension(EXTTextureWebP).setRequired(true);for(const t of d.getRoot().listTextures())t.setImage(new Uint8Array(tex)).setMimeType('image/webp')
 const seen=new Set();let hi=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('TEXCOORD_0');if(seen.has(a))continue;seen.add(a);const u=a.getArray();for(let i=0;i<u.length;i+=2)hi=Math.max(hi,u[i])}
 if(hi>8)throw Error('U out of range '+hi)
 await d.transform(prune({keepLeaves:true,keepExtras:true,keepAttributes:true}))
 // vertex order of the blanket is part of its interface, so it skips the reordering
 const rolled=d.getRoot().listMeshes().find(m=>m.getName()==='bed_Blanket').listPrimitives()[0],hold=rolled.getIndices(),spare=['POSITION','NORMAL','TEXCOORD_0','COLOR_0'].map(k=>[k,rolled.getAttribute(k)]);rolled.setIndices(null);spare.forEach(([k])=>rolled.setAttribute(k,null))
 await d.transform(reorder({encoder:MeshoptEncoder,target:'size',cleanup:false}));rolled.setIndices(hold);spare.forEach(([k,a])=>rolled.setAttribute(k,a))
 await d.transform(prune({keepLeaves:true,keepExtras:true,keepAttributes:true}))
 const game=cloneDocument(d);for(const t of game.getRoot().listTextures())t.dispose()
 for(const [k,e] of [['file',d],['game',game]]){
  if(k==='game'){const s=new Set();for(const m of e.getRoot().listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('TEXCOORD_0');if(s.has(a))continue;s.add(a);const u=a.getArray();for(let i=0;i<u.length;i+=2)u[i]/=8;a.setArray(u)}}
  await e.transform(quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:16,quantizeColor:8,pattern:k==='game'?/^(POSITION|NORMAL|TEXCOORD_0)$/:/^(POSITION|NORMAL)$/}))
  e.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER})
  const b=Buffer.from(await io.writeBinary(e));if(k==='file'){fs.writeFileSync(here+'/'+name+'.glb',b);console.log(name,count(e),'tris',b.length>>10,'KB')}else out[name]={glb:b.toString('base64'),tex,kb:b.length>>10}
 }
}
// work-side eye positions found by views.cjs in the running game go into the part they belong to
const info=JSON.parse(fs.readFileSync(here+'/assembly.json'));if(fs.existsSync(here+'/views.json')){const V=JSON.parse(fs.readFileSync(here+'/views.json'));for(const m of Object.values(info.modules))for(const n in m.parts)if(V[n])m.parts[n].views=V[n];fs.writeFileSync(here+'/assembly.json',JSON.stringify(info,null,1))}
const js='/* Generated by art/cabin-furniture/pack.mjs. Original Blender art for the bed, the heater and the rain-water store. */\nconst FA_ART={glb:"'+out.furniture.glb+'",lite:"'+out.furniture_lite.glb+'",paint:"data:image/webp;base64,'+out.furniture.tex.toString('base64')+'",info:'+JSON.stringify(info)+'}\n'
fs.writeFileSync(here+'/../../drive3/furniture-art-data.js',js);console.log('game: glb',out.furniture.kb,'KB, lite',out.furniture_lite.kb,'KB, texture',out.furniture.tex.length>>10,'KB, js',js.length>>10,'KB')
