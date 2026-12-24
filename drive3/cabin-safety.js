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
  else if(id==='bed')for(const part of homeParts.bedInstalled.children.filter(g=>/床垫|毯子|枕头/.test(g.name)))add(id,part)
  else if(id==='water')for(const part of homeParts.waterInstalled.children.filter(g=>/储水罐|过滤盖/.test(g.name)))add(id,part)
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
 const s=arm.dir,ahead=V(0,0,-1).applyQuaternion(q),body=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(-ahead.x,-ahead.z)).slerp(q,.5) // looking down is half neck, half back
 const S=eye.clone().add(V(s*.15,-.20,.02).applyQuaternion(body)),palm=grip.clone(),near=eye.clone().sub(grip).normalize()
 palm.addScaledVector(near,FA.ok&&curl<.5?.012:.035) // palm thickness stays outside a hard surface; fingers meet the contact
 const handQ=q.clone().multiply(knobGrip(s,grip).q),drop=V(-s*(FA.ok&&curl<.5?.052:.035),FA.ok&&curl<.5?-.150:-.075,.004).applyQuaternion(handQ) // an open hand touches with its fingertips, a closed one with the palm
 const W=palm.sub(drop),want=W.clone(),maxReach=(UPPER+FORE)*.96,delta=W.clone().sub(S)
 if(delta.length()>maxReach)W.copy(S).add(delta.setLength(maxReach))
 const poles=[V(s*.8,-1,.2),V(s,0,.2),V(s*.6,1,.2),V(-s*.8,-1,.2),V(0,-1,-1)].map(v=>v.applyQuaternion(body))
 let safe=false
 for(let retreat=0;retreat<8&&!safe;retreat++){
  for(const pole of poles){cabinHero.reach(arm,S.clone(),W,handQ,pole);if(cabinSegmentClear(S,arm.cuff.position,.075)&&cabinSegmentClear(arm.cuff.position,arm.hand.position,.05)){safe=true;break}}
  if(!safe)W.lerp(S,.20)
 }
 cabinHero.fingers(arm,[curl,curl,curl*.95,curl*.8],.5)
 cabinHandStatus[s<0?0:1]={safe,miss:arm.hand.position.distanceTo(want),shoulder:S.clone(),wrist:arm.hand.position.clone()}
}
cabinHand=cabinSafeHand
// Lift out of the spout's side before crossing over the tank; lower only after reaching the aisle.
function cabinCarry(start,end,u){
 const high=max(1.15,start.y+.13,end.y+.06),front=max(start.z,end.z)+.15,points=[start,V(start.x,start.y,front),V(start.x,high,front),V(end.x,high,end.z),end]
 const t=clamp(u)*4,k=min(3,Math.floor(t));return points[k].clone().lerp(points[k+1],ease(t-k))
}
function cabinActionEye(id,target){
 if(!FA.ok&&id==='pour')return V(cabinAisle(),1.28,clamp(target.z+.32,.55,1.7))
 const z=id==='food'||id==='locker'?target.z-(FA.ok&&id==='food'?.46:.32):target.z+.10
 const far=FA.ok&&id==='lamp'&&abs(target.x-cabinAisle())>.55 // lamp on the far side: lean over the bed
 return V(far?target.x+.42*Math.sign(cabinAisle()-target.x):cabinAisle(),1.28,clamp(z,.55,1.70))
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

function installationView(part,contact){const s=part.m.userData.fa?.s;return s?.views?.[homeLayout.side==='left'?'left':'right']?.[contact?s.tools.indexOf(contact):0]||null}
function installationWorkCamera(job,part,contact=null){
 const view=installationView(part,contact);if(view)return {eye:wagon.localToWorld(V(...view.eye)).toArray(),at:wagon.localToWorld(V(...view.at)).toArray()} // checked against the real cabin
 const shot=installationShot(job,part),at=V(...shot.at),side=homeLayout.side==='left'?-1:1
 if(contact){at.set(0,0,0);for(const p of contact.at)at.add(installationToolPoint(job.id,part,p));at.multiplyScalar(1/contact.at.length);wagon.localToWorld(at)}
 const eye=at.clone().add(job.id==='lamp'?V(side*.32,-.12,.40):V(side*.32,.36,.40));eye.y=max(.65,eye.y)
 return {eye:eye.toArray(),at:at.toArray()}
}

function installationContact(part,u){
 const f=part.m.userData.fa;if(!f||u<.28)return null
 const t=f.s.at[0]+clamp((u-.28)/.70)*(f.s.at[1]-f.s.at[0]),index=(f.s.tools||[]).findIndex(k=>t>=k.t[0]&&t<k.t[1])
 return index<0?null:{index,tool:f.s.tools[index]}
}

// The artist's car-wide contacts only override X; Y/Z remain relative to the module mount (same convention as faTool).
function installationToolPoint(id,part,v){
 const root=homeParts[id+'Installed'],p=V(...v).add(root.position)
 if(part.m.userData.fa?.s.car)p.x-=root.position.x+.55
 return p
}

// Which hand can touch a control without meeting furniture; tried once, before the movement starts.
function cabinTouchHand(target,eye,yaw,pitch){
 if(!FA.ok)return 1
 const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),score=[0,1].map(i=>{cabinSafeHand(cabinHero.arms[i],target,eye,q,.2);const a=cabinHandStatus[i];return a.miss+(a.safe?0:1)-.02*abs(a.shoulder.x)}) // equal: the shoulder away from the bed
 return score[1]<=score[0]?1:0
}
