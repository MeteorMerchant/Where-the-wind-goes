// Runs inside the game: for every tool contact of every assembly step, in both layouts and with all other furniture in place,
// looks for an eye position inside the cabin that sees the contact, stays clear of solids and lets both hands work there.
module.exports=async(p,D)=>p.evaluate(()=>{
 sampleCabin();closeWorkshop?.();const out={},log=[],ray=new T.Raycaster(),R=v=>v.toArray().map(q=>+q.toFixed(3))
 for(const side of ['right','left']){
  homeLayout.side=side;applyHomeLayout();const dir=side==='left'?-1:1
  for(const id of FA_IDS){
   for(const q of plans)built[q.id]=q.id!==id;FA.boxCache=null;const M=FA.mod[id],root=homeParts[id+'Installed']
   for(const g of M.tops){
    const f=g.userData.fa;if(!f.s.label)continue
    const list=[...(f.s.tools||[])];const row=(out[f.n]??={right:[],left:[]})[side]
    list.forEach((k,n)=>{
     FA.pose(id,k.t[1]-.001);wagon.updateMatrixWorld(true)
     const pts=k.at.map(v=>{const p=faAt(v).add(root.position);if(f.s.car)p.x-=root.position.x+.55;return p}),at=pts.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/pts.length),axis=faAt(k.axis),wrench=k.type!=='hand',outside=!!f.s.car
     const grips=wrench?[at.clone(),k.type==='spanner'?at.clone().addScaledVector(axis,.01).add(V(0,.12,.05)):at.clone().addScaledVector(axis,.12)]:pts.length>1?[pts[0],pts[1]]:[pts[0],pts[0]]
     const solids=[shell,inside,...plans.map(q=>homeParts[q.id+'Installed'])],B=outside?[]:cabinBodyBoxes();const cand=[]
     for(const d of [.40,.48,.56,.66,.80])for(let el=15;el<=80;el+=10)for(let az=0;az<360;az+=20){
      const e=at.clone().add(V(cos(el*PI/180)*sin(az*PI/180),sin(el*PI/180),cos(el*PI/180)*cos(az*PI/180)).multiplyScalar(d))
      if(outside?(e.z<2.45||e.y<.6||e.y>1.6||abs(e.x)>1.1):(e.y<.72||e.y>1.40||abs(e.x)>.62||e.z<.52||e.z>1.86))continue
      if(B.some(({b})=>b.distanceToPoint(e)<.11))continue
      const look=e.clone().sub(at).normalize();let score=abs(d-.5)*1.5+(wrench&&k.type==='wrench'?abs(look.dot(axis)-.6):0)-.35*dir*look.x*(outside?0:1)+max(0,el-42)*.018
      cand.push({e,score,d})
     }
     cand.sort((a,b)=>a.score-b.score);let best=null
     for(const c of cand.slice(0,160)){
      const eyeW=wagon.localToWorld(c.e.clone());let seen=0
      for(const p of pts){const t=wagon.localToWorld(p.clone().addScaledVector(axis,.012)),v=t.sub(eyeW),L=v.length();ray.set(eyeW,v.normalize());ray.far=L-.03;if(!cabinHits(solids,ray).length)seen++}
      if(seen<(pts.length>1?1:pts.length))continue
      const l=at.clone().sub(c.e).normalize(),q=new T.Quaternion().setFromEuler(new T.Euler(Math.asin(l.y),Math.atan2(-l.x,-l.z),0,'YXZ')),x=V(1,0,0).applyQuaternion(q);let G=grips.map(v=>v.clone());if(wrench)G[0].addScaledVector(x,-.07).y+=.025;if(!wrench&&G[1].clone().sub(G[0]).dot(x)<0)G.reverse()
      const miss=[0,1].map(i=>{cabinSafeHand(cabinHero.arms[i],G[i],c.e,q,.7);const a=cabinHandStatus[i];return a.miss+(a.safe?0:.3)}),two=pts.length>1||k.type==='wrench'&&miss[0]<.02,solo=wrench,use=two?[0,1]:solo?[1]:[miss[0]<miss[1]?0:1],bad=two?miss[1]+.5*miss[0]:miss[use[0]]
      // the sleeves must not lie across the line of sight, nor the arms cross each other
      let cover=0;for(const i of use){const a=cabinHero.arms[i],E=a.cuff.position,W=a.hand.position,S=cabinHandStatus[i].shoulder;for(const [p,rad] of [[E,.055],[E.clone().lerp(W,.5),.05],[E.clone().lerp(W,.85),.04],[S.clone().lerp(E,.6),.06]]){const v=p.clone().sub(c.e),z=v.dot(l);if(z>.03&&z<c.d-.02)cover+=max(0,rad+.02-v.addScaledVector(l,-z).length()*1)}}
      if(use.length===2){const e0=cabinHero.arms[0].cuff.position.clone().sub(c.e).dot(x),e1=cabinHero.arms[1].cuff.position.clone().sub(c.e).dot(x);cover+=max(0,.10-(e1-e0))}
      const _=0,s=c.score+(pts.length-seen)*.3+bad*4+cover*9+(wrench&&!two&&k.type==='wrench'?.12:0)
      if(!best||s<best.s)best={s,c,seen,miss,hand:use[use.length-1],assist:two,cover,safe:cabinHandStatus.map(a=>a.safe)}
     }
     if(best){row.push({eye:R(best.c.e),at:R(at),hand:best.hand,assist:best.assist});log.push([side,f.n,n,k.type,best.seen+'/'+pts.length,best.miss.map(m=>Math.round(m*1000)).join('/')+(best.assist?' both':' one')+(best.cover>.02?' cover '+best.cover.toFixed(2):'')].join(' '))}
     else{row.push(null);log.push([side,f.n,n,k.type,'NONE of '+cand.length].join(' '))}
    })
   }
   built[id]=true;FA.pose(id)
  }
 }
 return {out,log}})
