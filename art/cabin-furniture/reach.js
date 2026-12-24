// Runs inside the game: plays every first-person action through the game's own functions in both layouts and records the
// deformed arms, the cup and the food together with every solid of the cabin, all in wagon space. Read by reach.py.
module.exports=async(p,step=.05,keep=2)=>p.evaluate(([step,keep])=>{
 const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}
 const inv=()=>{wagon.updateWorldMatrix(true,true);return wagon.matrixWorld.clone().invert()}
 const world=(o,M)=>{const P=o.geometry.attributes.position,m=M.clone().multiply(o.matrixWorld),v=V(),out=new Float32Array(P.count*3);for(let i=0;i<P.count;i++)v.fromBufferAttribute(P,i).applyMatrix4(m).toArray(out,i*3);return out}
 const index=o=>o.geometry.index?Uint32Array.from(o.geometry.index.array):Uint32Array.from({length:o.geometry.attributes.position.count},(_,i)=>i)
 sampleCabin()
 const S=cabinHero.sleeves,g=S.geometry,sk=g.attributes.skinIndex,sw=g.attributes.skinWeight,bones=S.skeleton.bones.length/2,region=new Uint8Array(sk.count) // 0 upper arm, 1 forearm, 2 palm, 3 fingers; +4 for the right arm
 for(let i=0;i<sk.count;i++){let b=0,w=-1;for(let k=0;k<4;k++){const q=sw.getComponent(i,k);if(q>w){w=q;b=sk.getComponent(i,k)}}region[i]=min(3,b%bones)+(b>=bones?4:0)}
 const out={arm:{i:b64(index(S)),region:b64(region)},runs:[]}
 const solids=()=>{const M=inv(),L={};const take=(id,root)=>root.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh&&(o.material.isMeshLambertMaterial||o.material.isMeshBasicMaterial)&&cabinVisible(o)&&!/Lever|Stream|CupWater|TrayFilm|_Water$|FA_water_Cup/.test(o.name)){let n=o.name||o.parent.name;L[id+':'+n+':'+o.id]={p:b64(world(o,M)),i:b64(index(o))}}})
  take('shell',shell);take('inside',inside);for(const q of plans)take(q.id,homeParts[q.id+'Installed']);return L}
 const acts={water:'接水',cup:'喝水',heater:'暖风开关',collect:'接水槽开关',lamp:'灯开关',lampFar:'灯在另一侧',locker:'抽屉',food:'吃干粮',battery:'看电量'}
 for(const side of ['right','left']){
  homeLayout.side=side;homeLayout.lampSide='left';cabinActive=false;life.cup=0;applyHomeLayout();cabinBoundsKey='';cabinProxyKey='';cabinDrawerTarget=cabinDrawer=0;mode='rear';camera();cabinEye.set(cabinAisle(),1.27,.9)
  for(const key in acts){
   const id=key==='lampFar'?'lamp':key;homeLayout.lampSide=key==='lampFar'?'right':'left';applyHomeLayout()
   life.hydration=30;life.hunger=30;life.rations=2;utilities.water=max(2,utilities.water);utilities.charge=60;keys={};lifeJob=null;cabinTween=cabinPress=cabinAction=cabinRelease=null;if(id==='food')cabinDrawerTarget=cabinDrawer=1;cabinAnimate(0)
   const goal=id==='food'||id==='cup'?null:cabinWorld(id);const R={side,act:acts[key],id,solids:solids(),t:[],cup:null,goal:goal&&wagon.worldToLocal(goal).toArray()};if(!cabinUse(id)){R.refused=true;out.runs.push(R);continue}
   for(let k=0;k<260&&(lifeJob||cabinPress||cabinTween||cabinRelease);k++){
    clock+=step;updateWeather(step);camera();cabinAnimate(step);const M=inv();const F={s:+(k*step).toFixed(2),eye:cabinEye.toArray(),status:cabinHandStatus.map(q=>q&&q.safe)}
    if(k%keep===0&&cabinHero.armRig.visible){cabinHero.armRig.updateMatrixWorld(true);S.skeleton.update();const v=V(),m=M.clone().multiply(S.matrixWorld),P=g.attributes.position,o=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);S.applyBoneTransform(i,v);v.applyMatrix4(m).toArray(o,i*3)}F.arm=b64(o)}
    if(lifeCup.visible&&lifeJob){const c=lifeCup.children.find(q=>q.isMesh);if(c){F.cup=b64(world(c,M));R.cup||(R.cup=b64(index(c)))}}
    R.t.push(F)
   }
   out.runs.push(R)
  }
 }
 return out},[step,keep])
