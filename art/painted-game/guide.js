/* Guidance: where to stop, what is there, what is still lying around. A name over the place while driving, a light on every single thing
   when on foot, the list in the atlas. Nothing that can be picked up is ever refused in this chapter. */
cargoCanCollect=(o=>id=>niOn()||o(id))(cargoCanCollect)
cargoDimensions=(o=>b=>niOn()?b==='bag'?{w:6,h:5}:{w:8,h:10}:o(b))(cargoDimensions)
const GD={box:document.createElement('div'),pool:[],beams:[]};GD.box.id='gd';document.body.append(GD.box)
const GD_AT={181:['film','tape','bed','wrap'],905:['lamp','fuel'],1650:['battery','heater','parts'],2400:['water','locker','meal']},GD_NAME={film:'防水棚膜',tape:'密封胶带',bed:'睡铺材料',wrap:'保温袋',lamp:'暖光灯',fuel:'燃油罐',battery:'生活电源',heater:'暖风机',parts:'备用零件',water:'储水器',locker:'储物柜',meal:'干粮'}
function gdItems(){
 if(GD.items)return GD.items;const plan=id=>plans.find(p=>p.id===id),sup=id=>supplyPlans.find(p=>p.id===id);GD.items=[]
 for(const [s,l] of Object.entries(GD_AT))for(const id of l){const p=plan(id)||sup(id),root=id==='film'?spare:id==='tape'?tape:plan(id)?homeParts[id]:supplyMeshes[id],at=id==='film'?{x:11.88,z:-205.5}:id==='tape'?{x:13.85,z:-205.5}:p;GD.items.push({id,s:+s,name:GD_NAME[id],root,get x(){return at.x},get z(){return at.z},done:id==='film'?()=>filmFound:id==='tape'?()=>tapeFound:plan(id)?()=>!!(stash[id]||built[id]):()=>!!pickedSupplies[id]})}
 if(RR.item)GD.items.push(RR.item)
 return GD.items
}
{const g=gdItems;gdItems=()=>NI.phase==='pre'?PN.step==='load'?PN.items:[]:g()}
const gdLeft=s=>gdItems().filter(q=>q.s===s&&!q.done())
{const h=homeScene;homeScene=()=>{h();const g=new T.CylinderGeometry(.16,.24,2.9,14,1,true);g.translate(0,1.45,0);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:1}},vertexShader:'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float t,k;varying vec2 u;varying float f;void main(){float a=pow(1.-u.y,1.7)*f*(.72+.28*sin(t*2.6-u.y*5.));gl_FragColor=vec4(vec3(.42,1.,.72)*a*k,1.);}'});GD.mat=m
 for(const q of gdItems()){const b=new T.Mesh(g,m);b.position.set(q.x,.02,q.z);b.visible=false;b.renderOrder=5;scene.add(b);const r=new T.Mesh(new T.RingGeometry(.34,.42,30),new T.MeshBasicMaterial({color:0x7fe0b0,transparent:true,opacity:.8,depthWrite:false,fog:false}));r.rotation.x=-PI/2;b.add(r);GD.beams.push([b,q,r])}
 // painted arrow boards: one well before every place, one at the turn-in
 for(const [s,t] of [[NI_STOPS[0],'翻倒的货车'],[NI_STOPS[1],'加油站'],[NI_STOPS[2],'营地'],[NI_STOPS[3],'水文站']]){const g=group(scene);for(const [a,x] of [[150,'前方 150 米'],[22,'↘']]){const q=s.d-a,p=group(g,nrX(q)+6.1,0,-q);p.rotation.y=niYaw(q);niBoard(p,a>100?t+'　'+x:t+' '+x,0,0,2.5,1.55,0,'#e0aa35','#2b2620')}batch(g)}}}
function gdMark(i,x,y,z,text,sub,cls){
 let e=GD.pool[i];if(!e){e=document.createElement('div');e.innerHTML='<b></b><span></span><i></i>';GD.box.append(e);GD.pool.push(e)}
 if(GD.off>=2&&cls!=='here'){const t=V(x,y,z).applyMatrix4(cam.matrixWorldInverse),w=V(x,y,z).project(cam);if(t.z>0||abs(w.x)>.9){e.hidden=true;return}}const p=V(x,y,z).project(cam),c=V(x,y,z).applyMatrix4(cam.matrixWorldInverse),back=c.z>0;let u=back?(c.x>0?1:-1):p.x,v=back?-.1:p.y,edge=back||abs(u)>.90;if(edge)GD.off++;const here=cls==='here'&&mode==='drive';u=here?clamp(u,-.35,.35):clamp(u,-.94,.94);v=here?clamp(v,.18,.46):clamp(v,-.45,.74);
 let X=(u*.5+.5)*innerWidth,Y=(.5-v*.5)*innerHeight;for(const q of GD.put)if(abs(q[0]-X)<(edge?200:96)&&abs(q[1]-Y)<40)Y=q[1]-42;GD.put.push([X,Y])
 e.className=(cls||'')+(edge&&!here?u>0?' edge r':' edge l':'');e.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px)';const a=(edge&&!here&&u<0?'← ':'')+text+(edge&&!here&&u>0?' →':'');if(e.f!==a){e.f=a;e.children[0].textContent=a}if(e.s!==sub){e.s=sub;e.children[1].textContent=sub||''}e.hidden=false
}
function gdTick(){
 let n=0;GD.put=[];GD.off=0;if(niOn()&&mode==='walk')$('shelterHotspot').hidden=true;const at=mode==='walk'?-walkPos.z:d,on=niOn()&&NI.ready&&!CG.on&&!workshopOpen&&!hiddenUI&&!busy&&mode!=='cover'&&mode!=='intro'&&mode!=='rear'&&!niIs('night','sleep','dawn')&&!transfer;if(GD.mat)GD.mat.uniforms.t.value=clock
 for(const [b,q,r] of GD.beams){b.visible=niOn()&&!q.done()&&!niIs('night','sleep','dawn')&&abs(at-q.s)<170&&!CG.on;if(b.visible){const s=1+.12*sin(clock*3);r.scale.set(s,s,1)}}
 if(GD.mat)GD.mat.uniforms.k.value=mode==='walk'?.62:.85
 cam.updateMatrixWorld(true)
 if(on&&mode==='drive'){
  const S=[{d:181,name:'白草坡',x:12.8,z:-200},...NI_STOPS.filter(niOpen).map(s=>({d:s.d,name:s.name,x:nrX(s.d)+9,z:-s.d}))].filter(s=>s.d>at-14&&(gdLeft(s.d).length||s.d===3290&&!niIs('after','end')||s.d===4060||s.d===4262&&!NI.map[4262]||s.d===5860||s.d===181&&!seen)),far=x=>niFar(max(0,x))
  const a=S[0];if(a&&a.d-at<900){const left=gdLeft(a.d).length,here=abs(a.d-at)<26,ping=a.d-at<95&&left,nm=emName(a);if(ping)emPing();gdMark(n++,a.x,nrY(a.d)-GO.O+(a.d-at>140?9:5.2),a.z,here&&speed<.2?nm+(left?' · 下车去拿':''):here?nm+' · 在这儿停车':nm+' '+far(a.d-at),ping?'表在响，附近有 '+left+' 样东西':emNote(a.d),(here?'here':'')+(emKnown(a.d)?'':' gap'))}}
 if(on&&mode==='walk'){
  const L=[...gdItems(),...emPosts()].filter(q=>!q.done()&&Math.hypot(q.x-walkPos.x,q.z-walkPos.z)<55).map(q=>({...q,name:q.name,x:q.x,z:q.z,D:Math.hypot(q.x-walkPos.x,q.z-walkPos.z)})).sort((a,b)=>a.D-b.D)
  for(const q of L){const y=q.root.getWorldPosition(V()).y+(q.D<4?.62:1.0);gdMark(n++,q.x,y,q.z,q.name,q.D>3?Math.round(q.D)+' 米':'','item'+(q.map?' map':'')+(q.D<3?' near':''))}
  if(!L.length&&!(NI.phase==='pre'&&PN.step!=='load')&&Math.hypot(wagon.position.x-walkPos.x,wagon.position.z-walkPos.z)>4&&(!niIs('end')||NI.fin)&&!(niIs('gorge')&&d>5800&&!GO.fin)&&!AW.to&&!NI_STOPS.every(s=>abs(s.d-d)>40))gdMark(n++,wagon.position.x,2.3,wagon.position.z,NI.phase==='pre'?'都装好了，上车':'这里都拿完了，回车上','','here')}
 for(let i=n;i<GD.pool.length;i++)GD.pool[i].hidden=true
 for(const m of discoveryMarks)if(niOn())m.tag.visible=false
}
{const u=discoveryUpdate;discoveryUpdate=()=>{u();gdTick()}}
{const p0=paintFrame;paintFrame=function(){if(CG.on||workshopOpen)for(const e of GD.pool)e.hidden=true;p0()}}
// the atlas lists what the watch has heard, place by place
{const p0=popup;popup=map=>{p0(map);if(map&&niOn()&&$('dialog').open){const S=[{d:181,name:'白草坡'},...NI_STOPS.filter(s=>GD_AT[s.d]||s.d===5050)];$('journal').textContent=(NI.phase==='race'?'云墙在身后 '+niFar(niGap())+'，跟得上，追不上\n':'')+S.filter(s=>niOpen(s)).map(s=>{const l=gdLeft(s.d),near=(mode==='walk'?-walkPos.z:d)>s.d-95;return emName(s)+'：'+(!near?emKnown(s.d)?emNote(s.d):'得自己去看':l.length?l.map(q=>q.name).join('、'):'拿完了')}).join('\n')+(NI.radio||niIs('gorge')?'':'\n水文站：有棚有墙，靠河')}}}
