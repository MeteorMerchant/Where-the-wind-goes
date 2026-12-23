/* Named mechanical subassemblies remain separate after batching. Each operation
   works at its mounting point, with short, bounded motion and a local pivot. */
function assemblyPart(parent,name,motion='seat'){
 const g=group(parent);g.name=name;g.userData.assembly={name,motion};return g
}
function finishAssembly(root){
 for(const g of root.children){
  if(!g.userData.assembly)continue
  batch(g);g.updateWorldMatrix(true,true)
  const bounds=new T.Box3().setFromObject(g),inv=g.matrixWorld.clone().invert()
  if(bounds.isEmpty())continue
  const pivot=bounds.getCenter(V()).applyMatrix4(inv)
  // Rebase geometry around its own joint, preserving the assembled appearance.
  for(const m of g.children)m.position.sub(pivot)
  g.position.add(pivot)
 }
}
const assemblyRecipes={
 bed:{seconds:8.8,steps:['固定床架','展开支撑','铺放床垫','扣好织物']},
 locker:{seconds:8.0,steps:['固定柜壳','推入抽屉','装好台面','绑紧杯具']},
 lamp:{seconds:6.4,steps:['固定灯座','卡入灯罩','接好线缆','通电验灯']},
 battery:{seconds:7.6,steps:['固定托盘','放入电池','压紧绑带','连接端子']},
 heater:{seconds:7.2,steps:['固定底座','安装暖风芯','装上风栅','连接旋钮']},
 water:{seconds:8.4,steps:['固定支架','放入水罐','旋紧滤芯','接好水龙头']}
}
function assemblyPose(part,t){
 part.m.position.copy(part.p);part.m.quaternion.copy(part.q);part.m.scale.copy(part.s)
 if(t<=0){part.m.visible=false;return}
 part.m.visible=true;const u=ease(t),motion=part.m.userData.assembly?.motion
 // No piece crosses the cabin: drawers slide from their own openings, lids
 // turn on their joints, straps tighten in place, casings lower onto brackets.
 if(motion==='slide')part.m.position.z-=.055*(1-u)
 else if(motion==='hinge')part.m.rotateX(-.18*(1-u))
 else if(motion==='tighten')part.m.scale.y*=.82+.18*u
 else if(motion==='turn')part.m.rotateY((1-u)*.55)
 else if(motion==='seat')part.m.position.y+=.045*(1-u)
}
