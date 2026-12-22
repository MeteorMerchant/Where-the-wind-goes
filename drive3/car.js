const broken=group(wagon,.891,1.185,1.05),repaired=group(wagon,.891,1.185,1.05),wheel=group(wagon,-.41,.89,-.465),gear=group(wagon,.015,.48,-.24)
const arms=[],skin=0xe9a77a,red=0xb93023,trim=0x303d43
let needle,cloth,shifter
const mirrorBuffer=new T.WebGLRenderTarget(384,112),mirrorCam=new T.PerspectiveCamera(23,384/112,.05,790)
const silver=new T.MeshBasicMaterial({map:mirrorBuffer.texture,color:0xcbd9e4})
let mirrorTime=-1
function reflectRoad(){
 if(mode!=='drive'||clock-mirrorTime<.075&&clock>=mirrorTime)return
 mirrorTime=clock
 mirrorCam.position.copy(wagon.localToWorld(V(0,1.267,2.24)))
 mirrorCam.rotation.set(-.04,wagon.rotation.y+PI,0,'YXZ')
 renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mirrorBuffer)
 silver.visible=false;renderer.render(scene,mirrorCam);silver.visible=true;renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
}
function reflection(p,x,y,z,w,h,u,v){
 let g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setX(i,u+(1-uv.getX(i))*v)
 let m=mesh(p,g,silver,x,y,z);m.castShadow=m.receiveShadow=false
}
function car(){
 box(shell,gold,0,.61,0,1.86,.57,4.25)
 box(shell,gold,0,1.56,.38,1.83,.09,3.13)
 box(shell,0xb6a487,0,1.514,.38,1.73,.03,3.03)
 // Rubber seals and daylight reflected in the intact windows.
 let pane=new T.MeshBasicMaterial({color:0x98cfe8,transparent:true,opacity:.118,side:T.DoubleSide,depthWrite:false})
 for(let s of [-1,1]){
 let x=s*.906
 for(let z of [-.316,1.02]){
 if(z<0||s<0)box(shell,pane,x,1.2,z,.008,.54,1.21).castShadow=false
 for(let y of [.944,1.46])box(shell,black,x,y,z,.036,.026,1.21)
 for(let i of [-1,1])box(shell,black,x,1.2,z+i*.613,.036,.53,.025)
 box(outside,trim,x*1.03,.655,z+.607,.01,.507,.014)
 box(outside,chrome,x*1.045,.78,z+.387,.024,.044,.178)
 box(inside,trim,s*.81,.65,z,.025,.18,1.076)
 }
 box(outside,trim,s*.939,.509,0,.021,.053,4.16)
 box(outside,chrome,s*.944,.525,0,.024,.012,4.105)
 for(let z of [1.425,-1.395]){
 for(let i=0;i<15;i++){
 let a=(i-7)*.195
 box(outside,trim,s*.957,.35+.378*cos(a),z+.378*sin(a),.071,.046,.086).rotation.x=a}
 for(let i=0;i<6;i++)rod(outside,black,[s*.992,.349+.148*sin(i*PI/3),z+.148*cos(i*PI/3)],[s*1.001,.349+.148*sin(i*PI/3),z+.148*cos(i*PI/3)],.025)
 }
 box(outside,0xf7aa49,s*.716,.724,2.174,.347,.056,.013)
 box(outside,chrome,s*.716,.611,2.174,.347,.023,.013)
 }
 box(shell,pane,0,1.205,1.961,1.734,.581,.012).rotation.x=-.238
 box(shell,black,0,1.473,1.895,1.77,.04,.036)
 box(shell,black,0,.929,2.04,1.77,.034,.036)
 box(outside,chrome,0,.808,2.138,.49,.042,.078)
 box(outside,black,0,.919,2.069,.84,.019,.019).rotation.z=.095
 for(let i=0;i<5;i++)box(outside,chrome,0,.571+i*.052,-2.169,.989,.01,.015)
 // Cockpit mirror, sun visor, radio vents and wipers.
 rod(inside,trim,[0,1.495,-.918],[0,1.405,-.841],.012)
 box(inside,black,0,1.392,-.836,.279,.086,.035)
 reflection(inside,0,1.393,-.812,.257,.068,0,1)
 box(inside,0xbaa88b,-.447,1.482,-.927,.622,.032,.26)
 for(let s of [-1,1]){
 rod(shell,trim,[s*.414-.13,.952,-1.247],[s*.414+.205,.978,-1.229],.009)
 box(shell,black,s*.414+.108,.982,-1.228,.592,.015,.019).rotation.z=.044
 for(let k=0;k<7;k++)box(inside,black,.402+k*.044,.93,-.703,.024,.013,.081)
 }
 box(inside,black,.535,.737,-.611,.48,.009,.02)
 box(inside,chrome,.535,.78,-.6,.105,.028,.024)
 box(inside,trim,0,.474,.056,1.68,.015,2.29)
 box(shell,gold,0,.91,-1.6,1.85,.055,1.04)
 for(let dir of [-1,1]){
 let x=dir*.894
 for(let z of [.28,1.735])box(shell,gold,x,1.2,z,.085,.68,.092)
 rod(shell,gold,[x,.85,-1.265],[x,1.56,-.93],.057)
 rod(shell,gold,[x,.85,2.045],[x,1.56,1.88],.071)
 box(shell,black,x,.913,.3,.074,.04,3.32)
 box(shell,gold,x*1.044,.74,0,.021,.038,4.12)
 box(shell,chrome,x*1.053,.81,.074,.036,.038,.21)
 box(shell,black,x*1.18,1.02,-.893,.22,.123,.099)
 reflection(shell,x*1.18,1.02,-.831,.186,.096,dir<0?.05:.48,.47)
 box(shell,0xcf3931,.716*dir,.68,2.131,.364,.19,.07)
 box(shell,0xffcc74,.716*dir,.72,-2.137,.32,.172,.065)
 for(let z of [-1.395,1.425]){
 let w=group(outside,dir*.856,.349,z);w.rotation.z=PI/2
 cylinder(w,0x252834,0,0,0,.35,.24,32)
 cylinder(w,0xa7a99e,0,0,0,.216,.252,28)
 cylinder(w,0x535760,0,0,0,.12,.271,16)
 }
 box(inside,petrol,dir*.858,.689,.21,.075,.438,3.37)
 for(let z of [-.29,.923]){
 box(inside,leather,dir*.799,.747,z,.073,.073,.53)
 box(inside,chrome,dir*.782,.845,z,.06,.033,.18)}
 }
 box(shell,black,0,.416,2.155,1.92,.115,.104)
 box(shell,black,0,.416,-2.155,1.92,.115,.104)
 box(shell,trim,0,.682,-2.14,1.05,.267,.04)
 label(shell,'W  •  07',0,.645,2.143,.43,.119,'#decdb1','#1f322d')
 for(let j=0;j<3;j++)box(outside,black,0,1.666,-.32+j*.82,1.63,.054,.058)
 for(let dir of [-1,1])box(outside,black,.78*dir,1.67,.5,.064,.088,1.98)
 box(outside,wood,.15,1.83,.75,1.04,.28,.82)
 for(let x of [-.18,.49])box(outside,leather,x,1.836,.75,.054,.296,.85)
 // Lower floor only visible from inside.
 shell.children[0].scale.y=.145;shell.children[0].position.y=.39
 for(let i of [-1,1]){box(shell,gold,i*.902,.64,0,.06,.51,4.24);box(shell,gold,0,.632,i*1.99,1.82,.52,.27)}
 box(shell,gold,0,.64,-1.41,1.78,.49,1.06)
 for(let dir of [-1,1]){
 let x=dir*.416
 box(inside,trim,x,.553,.012,.65,.17,.56)
 box(inside,0x8a6046,x,.653,.012,.636,.1,.55)
 box(inside,leather,x,.89,.33,.64,.62,.13).rotation.x=.12
 for(let i=-2;i<=2;i++)box(inside,0x896048,x+i*.111,.895,.256,.102,.55,.056).rotation.x=.12
 for(let i of [-1,1])cylinder(inside,chrome,x+i*.12,1.23,.377,.012,.14)
 oval(inside,leather,x,1.302,.388,.223,.102,.079)
 }
 box(inside,leather,0,.615,1.187,1.59,.267,.65)
 box(inside,leather,0,.938,1.493,1.57,.567,.15)
 for(let i=-6;i<=6;i++){
 box(inside,0x8a5f45,i*.113,.97,1.406,.105,.453,.053)
 box(inside,0x94644c,i*.113,.751,1.16,.106,.034,.497)}
 for(let x of [-.52,.52])oval(inside,leather,x,1.27,1.483,.213,.102,.076)
 box(inside,0x455e57,-.549,.879,1.191,.329,.225,.235)
 box(inside,0xae874d,-.549,.893,1.067,.288,.117,.037)
 for(let x of [-.647,-.451]){
 box(inside,leather,x,.904,1.181,.036,.209,.288)
 box(inside,chrome,x,.885,1.032,.039,.031,.014)}
 for(let x of [-.33,.33]){
 box(inside,trim,x,.806,1.355,.063,.12,.056)
 box(inside,red,x,.868,1.355,.05,.024,.042)}
 for(let x of [-.763,.763])rod(inside,trim,[x,1.41,1.66],[x*.47,.81,1.335],.021,6)
 box(inside,0xc9b191,.248,.783,1.144,.298,.022,.188).rotation.y=.28
 box(inside,petrol,.248,.797,1.144,.295,.011,.187).rotation.y=.28
 box(inside,chrome,.292,.807,1.138,.021,.009,.171)
 box(inside,wood,0,.54,1.823,1.73,.1,.45)
 // Torn right rear window: uneven shards, radiating fractures and tape.
 let glass=new T.MeshBasicMaterial({color:0xa6d4db,transparent:true,opacity:.53,side:T.DoubleSide,depthWrite:false})
 for(let j=0;j<26;j++){
 let pt=(k,outer)=>{let a=k/26*2*PI,y=sin(a),z=cos(a),f=outer?1/max(abs(y),abs(z)):.41+.43*abs(sin((k%26)*5.031));return [0,y*.284*f,z*.573*f]}
 let A=pt(j,true),B=pt(j+1,true),C=pt(j+1,false),D=pt(j,false)
 let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...A,...C,...D],3))
 mesh(broken,b,glass,0,0,0).castShadow=false;rod(broken,0xe8f8fc,D,C,.004)
 if(j%3===1)rod(broken,0xe2f2e8,D,A,.0023)
 }
 for(let i of [-1,1])box(broken,0xd4b77d,-.027,i*.164,i*.331,.015,.056,.574).rotation.x=.38
 cloth=box(broken,0xae422f,-.041,.162,-.42,.025,.28,.067)
 box(repaired,new T.MeshBasicMaterial({color:0x80bbc7,transparent:true,opacity:.18,depthWrite:false}),0,0,0,.018,.58,1.24)
 for(let i of [-1,1])box(repaired,black,0,0,i*.61,.064,.596,.04)
 repaired.visible=false
 box(inside,trim,0,.736,-.823,1.76,.38,.381)
 box(inside,wood,0,.8,-.622,1.69,.157,.023)
 box(inside,black,-.41,.91,-.669,.59,.217,.13)
 for(let x of [-.54,-.286]){
 let dial=group(inside,x,.908,-.593)
 ring(dial,chrome,0,0,0,.091,.005)
 for(let k=0;k<=22;k++){let a=(k/22-.5)*4.56
 box(dial,0xf5d5a2,.076*sin(a),.076*cos(a),.003,.0028,k%2?.009:.017,.004).rotation.z=-a}
 }
 needle=group(wagon,-.54,.908,-.58);box(needle,0xf78849,0,.035,0,.004,.075,.006)
 label(inside,'FM    93.6',.023,.807,-.601,.28,.067,'#182128','#ffd994',89)
 for(let j=0;j<6;j++)box(inside,black,-.101+j*.047,.728,-.592,.038,.036,.029)
 for(let j of [-1,1])oval(inside,black,.023+j*.181,.8,-.591,.034,.034,.025)
 box(inside,trim,0,.53,-.195,.187,.175,.527)
 shifter=oval(gear,wood,0,.243,0,.047,.041,.047)
 cylinder(gear,chrome,0,.142,0,.011,.185)
 wheel.rotation.x=-.29
 ring(wheel,leather,0,0,0,.179,.015)
 ring(wheel,0x977053,0,0,.009,.18,.004)
 for(let a of [1.48,-1.48,PI]){let q=group(wheel);q.rotation.z=a;box(q,trim,0,.094,0,.036,.166,.016);box(q,chrome,0,.1,.01,.016,.087,.005)}
 oval(wheel,black,0,0,.01,.062,.043,.024)
 oval(wheel,0xd1a261,0,0,.034,.021,.018,.004)
 for(let dir of [-1,1]){
 let sleeve=cylinder(view,red,0,0,0,.05,1),cuff=cylinder(view,0x872d25,0,0,0,.046,1),hand=group(view)
 oval(hand,skin,0,0,.024,.033,.048,.028)
 for(let i=0;i<4;i++){
 let y=(i-1.5)*.019
 oval(hand,skin,-.004*dir,y,.004,.03,.0108,.021)
 oval(hand,skin,-.023*dir,y,.016,.012,.01,.018)}
 oval(hand,skin,-dir*.028,.015,.028,.013,.031,.014).rotation.z=-dir*.48
 arms.push({dir,sleeve,cuff,hand})
 }
 batch(inside);batch(shell);batch(outside)
 let contact=new T.MeshBasicMaterial({color:0x101620,transparent:true,opacity:.39,depthWrite:false})
 let shade=mesh(outside,new T.PlaneGeometry(1.93,4.24),contact,0,.017,0)
 shade.rotation.x=-PI/2;shade.castShadow=false
}
function pose(angle,shift){
 wheel.rotation.order='XZY';wheel.rotation.z=angle
 gear.rotation.x=.25*sin(shift*PI*2)
 needle.rotation.z=2.26-speed*.217
 const shiftAmount=Math.min(ease(shift*3.4),ease((1-shift)*3.4))
 for(let {dir,sleeve,cuff,hand} of arms){
 let a=dir*.99-angle
 let p=V(.179*sin(a),.179*cos(a),.004).applyAxisAngle(V(1,0,0),wheel.rotation.x).add(wheel.position)
 if(dir>0)p.lerp(V(.015,.732,-.24+sin(shift*2*PI)*.06),shiftAmount)
 hand.position.copy(p);hand.rotation.z=angle*.77-dir*.48
 let A=V(-.41+dir*.277,.632,-.026),B=p.clone().add(V(.006*dir,-.025,.059))
 link(sleeve,A,B);link(cuff,B.clone().lerp(A,.115),B)
 }
}
