/* Local collision and action staging in wagon space. No camera/shoulder teleport to reach a prop. */
let cabinProxyKey='',cabinProxies=[],cabinHandStatus=[]
function cabinBodyBoxes(){
 const key=homeLayout.side+':'+plans.map(p=>+!!built[p.id]).join('')+':'+cabinDrawerTarget
 if(key===cabinProxyKey)return cabinProxies
 cabinProxyKey=key;wagon.updateWorldMatrix(true,true);const inv=wagon.matrixWorld.clone().invert(),out=[]
 const add=(id,node)=>{if(!node)return;const b=cabinLocalBounds([node]);if(!b.isEmpty())out.push({id,b:b.expandByScalar(-.012)})}
 for(const id of ['bed','locker','water','heater','battery'])if(built[id]){
  if(FA.ok&&id==='bed')for(const n of ['bed_MattressA','bed_MattressB','bed_MattressC'])add(id,FA.nodes.bed[n])
  else if(FA.ok&&id==='water')add(id,FA.nodes.water.water_Tank)
  else if(FA.ok&&id==='heater')add(id,FA.nodes.heater.heater_Core)
  else add(id,homeParts[id+'Installed'])
 }
 return cabinProxies=out
}
function cabinSegmentClear(a,b,r=.025){
 for(const {b:box} of cabinBodyBoxes()){
  const bounds=box.clone().expandByScalar(r),v=b.clone().sub(a),ray=new T.Ray(a,v.clone().normalize()),hit=ray.intersectBox(bounds,V())
  if(bounds.containsPoint(a)||hit&&hit.distanceTo(a)<v.length()-.025)return false
 }
 return true
}
function cabinSafeHand(arm,grip,eye,q,curl=.7){
 const s=arm.dir,S=eye.clone().add(V(s*.14,-.20,.025).applyQuaternion(q)),palm=grip.clone(),near=eye.clone().sub(grip).normalize()
 palm.addScaledVector(near,.035) // palm thickness stays outside a hard surface; fingers meet the contact
 const handQ=q.clone().multiply(knobGrip(s,grip).q),drop=V(-s*.035,-.075,.004).applyQuaternion(handQ)
 const W=palm.sub(drop),maxReach=(UPPER+FORE)*.96,delta=W.clone().sub(S)
 if(delta.length()>maxReach)W.copy(S).add(delta.setLength(maxReach))
 const poles=[V(s*.8,-1,.2),V(s,0,.2),V(s*.6,1,.2),V(-s*.8,-1,.2),V(0,-1,-1)].map(v=>v.applyQuaternion(q))
 let safe=false
 for(let retreat=0;retreat<8&&!safe;retreat++){
  for(const pole of poles){cabinHero.reach(arm,S.clone(),W,handQ,pole);if(cabinSegmentClear(S,arm.cuff.position,.075)&&cabinSegmentClear(arm.cuff.position,arm.hand.position,.05)){safe=true;break}}
  if(!safe)W.lerp(S,.20)
 }
 cabinHero.fingers(arm,[curl,curl,curl*.95,curl*.8],.5)
 cabinHandStatus[s<0?0:1]={safe,shoulder:S.clone(),wrist:arm.hand.position.clone()}
}
cabinHand=cabinSafeHand
// Lift out of the spout's side before crossing over the tank; lower only after reaching the aisle.
function cabinCarry(start,end,u){
 const high=max(1.15,start.y+.13,end.y+.06),front=max(start.z,end.z)+.15,points=[start,V(start.x,start.y,front),V(start.x,high,front),V(end.x,high,end.z),end]
 const t=clamp(u)*4,k=min(3,Math.floor(t));return points[k].clone().lerp(points[k+1],ease(t-k))
}
function cabinActionEye(id,target){
 const z=id==='food'||id==='locker'?target.z-.32:target.z+.10
 return V(cabinAisle(),id==='drink'?1.12:1.28,clamp(z,.55,1.70))
}
function cabinSeatNear(){return cabinEye.z<.73&&abs(cabinEye.x)<.32}
function installationCamera(job,exterior=false){
 const at=exterior?V(0,.95,2.15):V(...shopSpec(job.id).at)
 return {at:at.toArray(),eye:at.clone().add(V(homeLayout.side==='left'?-1.75:1.75,1.05,1.85)).toArray()}
}

// Build bounds in wagon axes directly. World AABB -> inverse AABB inflates narrow passages when parked at an angle.
function cabinLocalBounds(roots){
 wagon.updateWorldMatrix(true,true);const inv=wagon.matrixWorld.clone().invert(),box=new T.Box3()
 for(const root of roots)root.traverseVisible(m=>{if(!m.isMesh)return;const geo=m.geometry;if(!geo.boundingBox)geo.computeBoundingBox();box.union(geo.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)))})
 return box
}

function installationWorkCamera(job,part){
 const shot=installationShot(job,part),at=V(...shot.at),side=homeLayout.side==='left'?-1:1
 const eye=at.clone().add(job.id==='lamp'?V(side*.32,-.12,.40):V(side*.32,.36,.40));eye.y=max(.65,eye.y)
 return {eye:eye.toArray(),at:at.toArray()}
}
