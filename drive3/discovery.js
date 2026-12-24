/* Quiet, depth-tested salvage hints. Nothing is visible through a wall or after it is collected. */
const discoveryMarks=[]
function discoveryInit(){
 const items=[{id:'film',name:'防水棚膜',root:spare,done:()=>filmFound},{id:'tape',name:'密封胶带',root:tape,done:()=>tapeFound},...plans.map(p=>({id:p.id,name:p.material,root:homeParts[p.id],done:()=>stash[p.id]||built[p.id]})),...supplyPlans.map(p=>({id:p.id,name:p.name,root:supplyMeshes[p.id],done:()=>pickedSupplies[p.id]}))]
 for(const item of items){
  item.root.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(item.root).applyMatrix4(item.root.matrixWorld.clone().invert()),size=b.getSize(V()).clamp(V(.18,.14,.18),V(1.25,1.25,1.25)),center=b.getCenter(V())
  const g=group(item.root);g.name='SalvageHint';g.visible=false
  const mat=new T.LineBasicMaterial({color:item.id==='film'||item.id==='tape'?0xffd789:0xc6e2c4,transparent:true,opacity:.8,depthTest:true,depthWrite:false}),points=[]
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
   const p=V(x*size.x/2,y*size.y/2,z*size.z/2).add(center),len=.065
   for(const a of ['x','y','z']){const q=p.clone();q[a]-=({x,y,z})[a]*len;points.push(...p.toArray(),...q.toArray())}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));g.add(new T.LineSegments(geo,mat))
  const c=document.createElement('canvas');c.width=384;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#20352ee6';ctx.fillRect(4,16,376,65);ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3;ctx.strokeRect(4,16,376,65);ctx.fillStyle='#ffe6ad';ctx.font='24px sans-serif';ctx.textAlign='center';ctx.fillText('◇ '+item.name,192,58)
  const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:true,depthWrite:false}));tag.position.copy(center).add(V(0,size.y*.5+.13,0));tag.scale.set(.72,.18,1);g.add(tag)
  discoveryMarks.push({...item,g,mat,tag,at:center})
 }
}
function discoveryUpdate(){
 for(const m of discoveryMarks){
  const p=m.root.localToWorld(m.at.clone()),dist=p.distanceTo(cam.position)
  m.g.visible=mode==='walk'&&!m.done()&&m.root.visible&&dist<10
  if(!m.g.visible)continue
  m.mat.opacity=.55+.30*(.5+.5*sin(clock*2.3));m.tag.visible=dist<5.5;m.tag.material.opacity=clamp((6-dist)*.7,.35,1)
 }
}
