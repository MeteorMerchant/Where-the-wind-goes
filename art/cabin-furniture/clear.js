// Used by clear.cjs inside the running game: hands over every solid of the wagon and every pose of the assemblies, in wagon space.
module.exports=async(p,step=.1)=>p.evaluate(step=>{
 sampleCamp();fixed=true;rearBench.visible=false;openWorkshop();shopSection(false);const inv=()=>{wagon.updateMatrixWorld(true);return wagon.matrixWorld.clone().invert()}
 const tri=(o,M)=>{const g=o.geometry,P=g.attributes.position,I=g.index,m=M.clone().multiply(o.matrixWorld),v=V(),out=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);out.push(+v.x.toFixed(4),+v.y.toFixed(4),+v.z.toFixed(4))}return {p:out,i:I?[...I.array]:[...Array(P.count).keys()]}}
 const out={car:{},sides:{}};let M=inv();for(const [n,g] of Object.entries({shell,inside,outside,roofFittings}))g.traverse(o=>{let on=true;for(let q=o;q&&q!==wagon;q=q.parent)on=on&&q.visible;if(on&&o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.transparent)out.car[n+':'+o.name]=tri(o,M)});shell.children.filter(o=>o.name.startsWith('glass')).forEach(o=>o.traverse(q=>{if(q.isMesh)out.car['glass:'+o.name]=tri(q,M)}))
 for(const side of ['right','left']){
  homeLayout.side=side;applyHomeLayout();M=inv();const S=out.sides[side]={old:{},run:{}};for(const id of ['locker','lamp','battery'])homeParts[id+'Installed'].traverse(o=>{if(o.isMesh)(S.old[id+':'+(o.parent.name||'')+':'+o.id]=tri(o,M))})
  for(const id of FA_IDS){const R=S.run[id]={geo:{},t:[]},N=FA.nodes[id];for(const n in N)R.geo[n]=(q=>({p:[...q.geometry.attributes.position.array].map(v=>+v.toFixed(5)),i:[...q.geometry.index.array]}))(N[n].userData.fa.mesh)
   for(let s=0;s<=FA.mod[id].seconds+.001;s+=step){FA.pose(id,s);const m=inv(),pose={};for(const n in N){let on=true;for(let q=N[n];q&&q!==wagon;q=q.parent)if(q!==homeParts[id+'Installed']&&!q.visible)on=false;if(on)pose[n]=m.clone().multiply(N[n].matrixWorld).elements.map(v=>+v.toFixed(5))}
    R.t.push({s:+s.toFixed(2),pose,roll:id==='bed'&&pose.bed_Blanket?[...N.bed_Blanket.userData.fa.mesh.geometry.attributes.position.array].map(v=>+v.toFixed(4)):null})}
   FA.pose(id)}
 }
 return out},step)
