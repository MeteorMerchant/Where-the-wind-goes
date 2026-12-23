// node pack.mjs : build/raw.glb -> landscape.glb (desktop) + landscape_lite.glb (touch) and drive3/landscape-data.js
// Uses the packages installed for ../whitegrass (npm install there first).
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
const raw=await io.read(here+'/build/raw.glb'),out={},stat={}
for(const [name,keep,ground] of [['landscape',.62,54000],['landscape_lite',.36,21000]]){
 const doc=cloneDocument(raw),R=doc.getRoot(),buf=R.listBuffers()[0],indices=a=>doc.createAccessor().setType('SCALAR').setArray(a).setBuffer(buf);let tris=0
 for(const m of R.listMeshes())for(const p of m.listPrimitives()){
  const n=m.getName(),kind=p.getMaterial().getName(),P=p.getAttribute('POSITION').getArray(),N=p.getAttribute('NORMAL').getArray(),C=p.getAttribute('COLOR_0').getArray(),ix=new Uint32Array(p.getIndices().getArray()),c=P.length/3
  if(kind==='RL_Terrain'){ // smooth meadow becomes a few large faces, ridges keep theirs
   const B=p.getAttribute('_BAKE').getArray(),at=new Float32Array(c*8);for(let i=0;i<c;i++)at.set([N[i*3],N[i*3+1],N[i*3+2],C[i*4]/255,C[i*4+1]/255,C[i*4+2]/255,B[i*4]/255,B[i*4+2]/255],i*8)
   const [r,err]=MeshoptSimplifier.simplifyWithAttributes(ix,P,3,at,8,[4,4,4,6,6,6,2.5,3],null,ground*3,1e4,['ErrorAbsolute','LockBorder']);console.log(name,'terrain',r.length/3,'error',err.toFixed(2),'m')
   // blocks of ground, so that what lies behind the camera is not drawn
   const cells=new Map();for(let i=0;i<r.length;i+=3){let x=0,z=0;for(let k=0;k<3;k++){x+=P[r[i+k]*3]/3;z+=P[r[i+k]*3+2]/3}const key=(x<0?0:1)+'_'+Math.min(4,Math.floor((z+790)/212));if(!cells.has(key))cells.set(key,[]);cells.get(key).push(r[i],r[i+1],r[i+2])}
   const node=R.listNodes().find(q=>q.getName()==='Terrain');for(const [key,list] of cells){const q=p.clone().setIndices(indices(new Uint32Array(list))),mesh=doc.createMesh('Terrain_'+key).addPrimitive(q);compactPrimitive(q);doc.getRoot().listScenes()[0].addChild(doc.createNode('Terrain_'+key).setMesh(mesh))}
   node.dispose();m.dispose();tris+=r.length/3;break
  }
  if(kind==='RL_Solid'&&ix.length>300&&!/_1$/.test(n)){
   const U=p.getAttribute('TEXCOORD_0').getArray(),at=new Float32Array(c*5);for(let i=0;i<c;i++)at.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2],U[i*2+1]*2],i*5)
   const [r]=MeshoptSimplifier.simplifyWithAttributes(ix,P,3,at,5,[.03,.03,.03,.05,.05],null,Math.floor(ix.length/3*keep)*3,.02,['ErrorAbsolute']);p.setIndices(indices(r.slice()));compactPrimitive(p)
  }
  stat[name+':'+n]=(stat[name+':'+n]||0)+p.getIndices().getCount()/3
 }
 await doc.transform(prune({keepLeaves:true,keepExtras:true,keepAttributes:true}),reorder({encoder:MeshoptEncoder,target:'size'}))
 // file for other tools: textures inside, U as is. file for the game: no textures, U/8 (the material's texture transform undoes it)
 const game=cloneDocument(doc)
 {const s=new Set();for(const m of game.getRoot().listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('TEXCOORD_0');if(!a||s.has(a))continue;s.add(a);const u=a.getArray();for(let i=0;i<u.length;i+=2){u[i]/=8;if(u[i]>1)throw Error('U '+m.getName()+u[i])}a.setArray(u)}}
 const size=name==='landscape'?2048:1024,webp=await sharp(here+'/textures/nature.png').resize(size).webp({quality:86,alphaQuality:92,smartSubsample:true}).toBuffer()
 doc.createExtension(EXTTextureWebP).setRequired(true);const tex=doc.createTexture('nature').setImage(new Uint8Array(webp)).setMimeType('image/webp');for(const m of doc.getRoot().listMaterials())if(m.getName()!=='RL_Terrain')m.setBaseColorTexture(tex)
 for(const [k,e] of [['file',doc],['game',game]]){
  await e.transform(quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:16,quantizeColor:8,pattern:k==='game'?/^(POSITION|NORMAL|TEXCOORD_0)$/:/^(POSITION|NORMAL)$/}))
  e.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});const b=Buffer.from(await io.writeBinary(e));if(k==='file')fs.writeFileSync(here+'/'+name+'.glb',b);else out[name]=b
  console.log(name,k,b.length>>10,'KB')
 }
}
const img=async(f,o)=>{const b=await sharp(here+'/textures/'+f+'.png').webp(o).toBuffer();fs.writeFileSync(here+'/textures/'+f+'.webp',b);console.log(f,b.length>>10,'KB');return 'data:image/webp;base64,'+b.toString('base64')}
const colour={quality:86,alphaQuality:92,smartSubsample:true},T={nature:await img('nature',colour),road:await img('road',colour),sprites:await img('sprites',colour),grain:await img('grain',{quality:82}),tar:await img('tar',{quality:82})}
const L=JSON.parse(fs.readFileSync(here+'/layout.json'));L.height.cm=Buffer.from(new Int16Array(L.height.cm).buffer).toString('base64')
const js='/* Generated by art/landscape/pack.mjs. Original art for the road, hills, trees and open country. */\nconst RL_ART={glb:"'+out.landscape.toString('base64')+'",lite:"'+out.landscape_lite.toString('base64')+'",tex:'+JSON.stringify(T)+',info:'+JSON.stringify(L)+'}\n'
fs.writeFileSync(here+'/../../drive3/landscape-data.js',js);fs.writeFileSync(here+'/build/stat.json',JSON.stringify(stat,null,1));console.log('landscape-data.js',js.length>>10,'KB')
