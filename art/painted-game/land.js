/* Things to see from far off on the open stretches, so that no two kilometres look the same. Quiet, empty, nothing on fire:
   a goods train that stopped where the current ran out, and the wind farm past the gauging station, still turning. */
const LD={rot:[]}
function ldScene(){
 // ---- the train: along the plain, on its own line
 {const G=LD.train=group(scene),e=27,ru=paint(1,0x8d4f36),cols=[0x8d4f36,0x4f6d74,0xa57a3c,0x6d6f5c,0x7a3f38],ang=t=>-Math.atan2(nrX(t+2)-nrX(t-2),4),pt=t=>[nrX(t)+e*Math.cos(ang(t)),-t-e*-sin(ang(t))*-1]
  const Y=(x,z)=>max(0,rlHeight(x,z))
  for(let t=360;t<640;t+=7){const [x,z]=pt(t),g=group(G,x,Y(x,z)+.12,z);g.rotation.y=ang(t);box(g,mat(0x6b655a),0,-.10,0,3.6,.34,7.1);for(let i=0;i<6;i++)box(g,mat(0x4a3a2c),0,.10,-3+i*1.17,2.5,.10,.24);for(const s of [-1,1])box(g,mat(0x7a5a48),s*.72,.22,0,.07,.13,7.05)}
  for(let i=0;i<13;i++){const t=392+i*15.2,[x,z]=pt(t),g=group(G,x,Y(x,z)+.42,z),c=paint(1,cols[(i*3+1)%5]);g.rotation.y=ang(t);for(const q of [-5,5])for(const w of [-.9,.9]){const o=cylinder(g,mat(0x2c2a2c),0,.36,q+w,.42,1.6,14);o.rotation.z=PI/2}box(g,mat(0x33312f),0,.86,0,2.5,.26,13.6)
   if(i===0){box(g,paint(1,0xb5482f),0,2.35,1.2,2.6,2.7,10.4);box(g,paint(1,0xb5482f),0,1.75,-5.2,2.6,1.5,2.6);box(g,mat(0xe8dfc6),0,1.7,0,2.64,.30,13.0);box(g,mat(0x26333c),0,3.0,-4.02,2.2,.85,.06);for(const s of [-1,1])box(g,mat(0x26333c),s*1.31,3.0,-2.9,.04,.8,1.5);box(g,mat(0x33312f),0,3.8,1.6,1.6,.25,7);continue}
   if(i%5===3){for(const s of [-1,1])for(let k=0;k<7;k++)rod(g,mat(0x6a6a66),[s*1.2,1,-6+k*2],[s*1.2,2.3,-6+k*2],.05,5);for(let k=0;k<5;k++){const L=cylinder(g,paint(1,0x8a6a48),[-.75,0,.75,-.38,.38][k],k<3?1.35:2.0,0,.36,11.5,12);L.rotation.x=PI/2}continue}
   if(i%5===1){const T1=cylinder(g,c,0,2.15,0,1.25,12.4,20);T1.rotation.x=PI/2;cylinder(g,mat(0x33312f),0,3.5,0,.4,.35,14);rod(g,mat(0x6a6a66),[1.1,1,.4],[.5,3.45,.4],.04,5);continue}
   box(g,c,0,2.45,0,2.6,2.95,13.0);for(let k=0;k<9;k++)for(const s of [-1,1])box(g,c,s*1.33,2.45,-6+k*1.5,.06,2.85,.10);const op=i%4===2;for(const s of [-1,1]){box(g,op?mat(0x1c1b1e):paint(1,0x6d4634),s*1.34,2.35,0,.05,2.4,2.4);if(op)box(g,c,s*1.40,2.35,2.3,.07,2.5,2.4)}box(g,mat(0x5a5650),0,3.98,0,2.7,.12,13.2)}
  batch(G)}
 // ---- the wind farm
 LD.w=group(scene);const wh=mat(0xe9e6dc);for(const [t,e,h,p] of [[3470,-74,44,0],[3580,66,48,1.3],[3700,-112,50,2.2],[3790,58,46,.6],[3880,118,52,3],[3985,-62,46,1.9],[4090,92,50,.3],[3630,190,54,2.7],[3840,-210,56,1]]){const x=nrX(min(t,4090))+e,z=-t,y=rlHeight(x,z),g=group(LD.w,x,y-.4,z);g.rotation.y=.75;const m=new T.Mesh(new T.CylinderGeometry(.75,1.7,h,16),wh);m.position.y=h/2;g.add(m);rounded(g,wh,0,h+.4,.6,2.0,2.0,6.0,.6);const r=group(g,0,h+.4,-3.2);oval(r,wh,0,0,0,1.0,1.0,1.2);for(let i=0;i<3;i++){const b=group(r);b.rotation.z=i*PI*2/3+p;const q=new T.BufferGeometry(),L=h*.46;q.setAttribute('position',new T.Float32BufferAttribute([-.55,.6,.1,.75,.6,-.1,1.15,L*.22,-.15,-.5,L*.22,.12,.18,L,0,-.22,L,0],3));q.setIndex([0,1,2,0,2,3,3,2,4,3,4,5,2,1,0,3,2,0,4,2,3,5,4,3]);q.computeVertexNormals();b.add(new T.Mesh(q,new T.MeshLambertMaterial({color:0xe9e6dc,side:T.DoubleSide})))}LD.rot.push([r,t%200===80?0:.55+.12*sin(t)])}
}
{const h=homeScene;homeScene=()=>{h();if(NI.ready&&RL.ok&&!LD.w)ldScene()}
 const n0=niTick;niTick=dt=>{n0(dt);if(!LD.w)return;const t=mode==='walk'?-walkPos.z:d,O=GO.O||0;LD.train.visible=t<1050&&!niIs('pre');LD.w.visible=t>2950&&t<4900&&!niIs('pre');LD.w.position.y=t>4080?-O:0;if(LD.w.visible)for(const [r,s] of LD.rot)r.rotation.z-=dt*s*(1+.8*clamp(wetness))}}
