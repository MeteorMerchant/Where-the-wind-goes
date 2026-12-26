/* What grandpa's system shows, and where. Windscreen: speed, fuel, sky, and now the temperature outside and in. Side window beside her and the
   window behind it: the house part of the car (battery, lamp, heater, rain tank, food, water, cargo). Same light, same film, no floating panels. */
GH.w=touch?2000:2560;GH.GLASS.x1=touch?.74:.52
const GL_CH='车外内生活电源还能用约小时分钟在充没装关开暖风灯雨水正接空满够罐头喝的吃储物格瓶听升度电量不足棚下收起需要封窗低前面有东西向左右绕减速'
const glWord=(c,s,x,y,z,k='#dcf2cf',w=500,al='left')=>{c.fillStyle=c.shadowColor=k;c.shadowBlur=10;c.textAlign=al;c.font=w+' '+z+'px GlassHUD,sans-serif';c.fillText(s,x,y);return c.measureText(s).width}
const glLine=(c,k,w,f)=>{c.strokeStyle=c.shadowColor=k;c.shadowBlur=10;c.lineWidth=w;c.beginPath();f(c);c.stroke()}
{const g0=ghDraw;let was='';ghDraw=function(){
 const D=GH.data,cue=WD.av&&mode==='drive'?WD.av.cue:'',s=JSON.stringify(D)+GH.alert+cue;if(s===was&&GH.sig===was)return;const Q=D.goal;D.goal=null;GH.sig='';g0();D.goal=Q;GH.sig=was=s
 const c=GH.c.getContext('2d'),on='#dcf2cf',low='#a9c7a6',cold='#9fd8ff',hot='#ffc25a';let x=1600
 if(cue){const l=cue==='左',q='#ffc25a';glLine(c,q,11,cue==='减速'?c=>{for(const y of [84,124,164]){c.moveTo(x-6,y);c.lineTo(x+62,y)}}:c=>{const a=l?1:-1,m=x+28;c.moveTo(m+44*a,176);c.quadraticCurveTo(m+44*a,112,m-34*a,112);c.moveTo(m-8*a,84);c.lineTo(m-38*a,112);c.lineTo(m-8*a,140)});glWord(c,'前面有东西',x+104,112,50,'#dcf2cf');glWord(c,cue==='减速'?cue:'向'+cue+'绕',x+104,190,58,q,700)}
 else{const t=D.out??12,k=t<4?cold:on,h=clamp((t+10)/40)
 glLine(c,k,6,c=>{c.moveTo(x+12,150);c.lineTo(x+12,78);c.arc(x+26,78,14,PI,0);c.lineTo(x+40,150);c.arc(x+26,168,24,-.95,PI+.95)});c.fillStyle=k;c.beginPath();c.arc(x+26,168,13,0,7);c.fill();c.fillRect(x+21,160-70*h,10,70*h)
 glWord(c,'车外 '+Math.round(t)+'°',x+78,122,58,k,700);glWord(c,'车内 '+Math.round(D.cabin)+'°',x+78,196,50,D.cabin<9?cold:D.cabin>19?hot:low)}
 if(Q){x=2090;glLine(c,on,6.5,Q[2]?c=>{c.moveTo(x-4,112);c.lineTo(x+46,68);c.lineTo(x+96,112);c.moveTo(x+12,104);c.lineTo(x+12,160);c.moveTo(x+80,104);c.lineTo(x+80,160);c.moveTo(x-2,160);c.lineTo(x+94,160)}:c=>{c.moveTo(x+46,164);c.lineTo(x+46,64);c.lineTo(x+98,64);c.lineTo(x+116,82);c.lineTo(x+98,100);c.lineTo(x+46,100)});glWord(c,Q[0],x+126,122,58);glWord(c,Q[1],x+126,196,50,low)}
 GH.map.needsUpdate=true}}
// ---------- the house panel
const SG={sig:'',k:0}
function sgInit(){
 const c=SG.c=document.createElement('canvas');c.width=1024;c.height=640;const m=SG.map=new T.CanvasTexture(c);m.colorSpace=T.NoColorSpace;m.anisotropy=8;m.minFilter=T.LinearMipmapLinearFilter
 SG.mat=GH.mat.clone();SG.mat.uniforms.t.value=m;SG.scene=new T.Scene();SG.scene.matrixWorldAutoUpdate=false
 // the film behind it: an even, soft-edged sheet
 SG.mat.fragmentShader=SG.mat.fragmentShader.replace(/float e=\(n\(p\*\.35\)[\s\S]*?film\*\(\.88\+\.24\*n\(p\*vec2\(\.12,1\.4\)\)\);[^\n]*/,'float e=(n(p*.35)-.5)*.06,a=smoothstep(.0,.07,u.x+e*.5)*smoothstep(1.,.93,u.x+e*.5)*smoothstep(.0,.16,u.y+e)*smoothstep(1.,.84,u.y+e)*film*(.88+.24*n(p*vec2(.12,1.4)));')
 const quad=(q)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);const m=new T.Mesh(g,SG.mat);m.frustumCulled=false;m.matrixAutoUpdate=false;SG.scene.add(m);return m}
 const X=-.872,q=(z0,z1,y0,y1)=>quad([[X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0]]);SG.side=q(-.30,-.86,.952,1.215);SG.run=q(-.615,-.955,1.045,1.262);SG.back=q(1.17,.71,.965,1.205);SG.at=V(X,1.085,.94)
}
function sgData(){
 const U=utilities,load=(U.heat?.030:0)+(built.lamp&&lampOn?.004:0),raining=wetness>.03,roof=underRoof(wagon.position.x,wagon.position.z),used=Object.entries(cargo).filter(([,p])=>p.box==='car').reduce((n,[id,p])=>{const s=cargoSize(id,p.r);return n+s.w*s.h},0),D=cargoDimensions('car')
 return {bat:built.battery?Math.round(U.charge):null,bt:!built.battery?'':speed>.3?'在充电':load>0?(h=>'够用约 '+(h>=90?Math.round(h/60)+' 小时':max(1,Math.round(h))+' 分钟'))(U.charge/load/60):'没在用',lamp:built.lamp?+lampOn:null,heat:built.heater?+U.heat:null,ht:!built.heater?'没装':U.heat?'开':!fixed?'需要封窗':U.charge<1?'电量不足':'关',water:built.water?U.water.toFixed(1):null,wt:!built.water?'':U.water>=7.95?'满了':raining?roof?'棚下接不到':'正在接雨水':U.water<.05?'空':'',bott:BD.bottles,food:life.rations,cap:[used,D.w*D.h],night:+(daylightAt()<.4)}
}
function sgDraw(){
 const D=sgData(),s=JSON.stringify(D);if(s===SG.sig)return;SG.sig=s;const c=SG.c.getContext('2d'),on='#dcf2cf',low='#a9c7a6',off='#66786a',amber='#ffc25a',blue='#9fd8ff';c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1024,640);c.lineCap=c.lineJoin='round';c.textBaseline='alphabetic'
 // battery first and largest: a body that empties
 {const B=D.bat,k=B===null?off:B<20?amber:on;glLine(c,k,7,c=>{c.roundRect(50,52,250,104,14);c.moveTo(314,86);c.lineTo(314,122)});if(B!==null){for(let i=0;i<8;i++){const f=i<Math.ceil(B/12.5);c.fillStyle=f?k:'#26332a';c.shadowBlur=f?8:0;c.beginPath();c.roundRect(64+i*28.4,66,21,76,4);c.fill()}glWord(c,B+'%',338,136,80,k,700);glWord(c,D.bt,50,214,40,D.bt==='在充电'?on:low)}else{glWord(c,'生活电源',72,122,46,off);glWord(c,'没装',338,122,46,off)}}
 const sw=(y,name,v,t)=>{const x=590,k=v===null?off:v?amber:low;glLine(c,k,6,c=>{c.roundRect(x,y-44,104,54,27)});c.fillStyle=k;c.beginPath();c.arc(v?x+77:x+27,y-17,17,0,7);v===null?0:c.fill();glWord(c,name,x+124,y,52,v===null?off:on,700);glWord(c,t,x+(name.length>1?240:190),y,42,k)}
 sw(118,'灯',D.lamp,D.lamp===null?'没装':D.lamp?'开':'关');sw(214,'暖风',D.heat,D.ht)
 glLine(c,'#44584a',3,c=>{c.moveTo(50,250);c.lineTo(974,250)})
 {const W=D.water,k=W===null?off:blue,x=52;glLine(c,k,6,c=>{c.roundRect(x,284,92,130,12)});if(W!==null){const h=116*clamp(W/8);c.fillStyle=k;c.shadowBlur=8;c.fillRect(x+7,407-h,78,h)}glWord(c,W===null?'雨水罐':W+' 升',x+118,346,W===null?48:64,W===null?off:on,700);glWord(c,W===null?'没装':D.wt||'雨水',x+118,408,42,D.wt==='正在接雨水'?blue:W===null?off:low)}
 const it=(y,n,name,f)=>{const k=n?on:amber;glLine(c,k,6,f);glWord(c,'× '+n,676,y,62,k,700);glWord(c,name,820,y-4,42,low)}
 it(346,D.bott,'瓶水',c=>{c.roundRect(600,304,42,54,8);c.moveTo(612,300);c.lineTo(612,284);c.lineTo(630,284);c.lineTo(630,300)});it(430,D.food,'罐头',c=>{c.roundRect(594,382,54,56,6);c.moveTo(594,396);c.lineTo(648,396)})
 {const x=52,u=D.cap[0]/D.cap[1];glLine(c,'#44584a',3,c=>{c.moveTo(50,472);c.lineTo(974,472)});glWord(c,'储物',x,556,50,low);glLine(c,low,5,c=>{c.roundRect(x+130,516,440,48,8)});c.fillStyle=u>.9?amber:on;c.shadowBlur=8;c.fillRect(x+138,524,424*clamp(u),32);glWord(c,D.cap[0]+' / '+D.cap[1]+' 格',x+600,556,50,on)}
 SG.map.needsUpdate=true
}
// the window behind: it comes up when she looks that way, stays long enough to be read, and clears; look away and back to see it again
function sgGaze(){const f=V(0,0,-1).applyQuaternion(cam.quaternion),c=wagon.localToWorld(SG.at.clone()).sub(cam.position).normalize().dot(f),now=[utilities.heat,lampOn,utilities.collect].join();if(c>.86&&(!SG.gaze||SG.now!==now)){SG.gaze=1;SG.up=4.6}else if(c<.74)SG.gaze=0,SG.up=min(SG.up||0,.3);SG.now=now;SG.up=max(0,(SG.up||0)-elapsed);SG.see=clamp((SG.see||0)+(SG.up>0?2.6:-1.5)*elapsed)}
{const h0=skHud;skHud=function(){h0()
 const cg=CG.on&&CG.on.shots[CG.on.i]?.glass,back=mode==='rear'&&!CG.on,front=mode==='drive'&&!chase&&!CG.on,want=niOn()&&GH.ready&&!(back&&niIs('night'))&&(cg||hudEnabled&&!workshopOpen&&!hiddenUI&&!busy&&!niIs('pre')&&(back||front)&&!transfer)
 if(!want){SG.k=0;SG.see=0;SG.gaze=0;return}if(!GH.c)ghInit();if(!SG.c)sgInit();sgDraw();SG.k=min(1,SG.k+.05);if(back&&!cg)sgGaze();const U=SG.mat.uniforms,l=daylightAt(),r=renderer.getDrawingBufferSize(U.res.value)
 U.z.value=printTarget.depthTexture;U.gain.value=mix(.70,1.0,l)*(front&&speed>4?.80:1)*(back&&!cg?SG.see:1);U.film.value=mix(.30,.50,l)*(back&&!cg?SG.see*.8:1);if(front&&!cg){const f=RD.fv,h=abs(f*2-1);SG.fr=f>.5;U.gain.value*=h;U.film.value*=h*(1-RD.w)}if(back&&!cg&&SG.see<=.004)return;U.sweep.value=cg?cg(CG.on.t):SG.k*1.05
 SG.side.visible=cg?true:front&&!SG.fr;SG.run.visible=!cg&&front&&!!SG.fr;SG.back.visible=!cg&&back;for(const m of [SG.side,SG.run,SG.back])m.matrixWorld.copy(wagon.matrixWorld);const a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.render(SG.scene,cam);renderer.autoClear=a}}
