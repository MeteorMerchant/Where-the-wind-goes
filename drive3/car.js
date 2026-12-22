const broken=group(wagon,.891,1.185,1.05),repaired=group(wagon,.891,1.185,1.05),wheel=group(wagon,-.41,.89,-.465),gear=group(wagon,.015,.48,-.24)
const arms=[],skin=0xe9a77a,red=0xb93023,trim=0x303d43
let needle,cloth,shifter
const tires=[],pilot=group(wagon)
const mirrorBuffer=new T.WebGLRenderTarget(576,168),mirrorCam=new T.PerspectiveCamera(23,384/112,.05,790)
const silver=new T.MeshBasicMaterial({map:mirrorBuffer.texture,color:0xcbd9e4})
const mirrors=[-1,1].map(dir=>{
 let target=new T.WebGLRenderTarget(208,112),material=new T.MeshBasicMaterial({map:target.texture,color:0xc4dfec})
 return {dir,target,material,eye:new T.PerspectiveCamera(37,208/112,.05,450)}
})
let mirrorTime=-1,lastD=-1
function reflectRoad(){
 if(mode!=='drive'||clock-mirrorTime<.075&&clock>=mirrorTime)return
 mirrorTime=clock
 mirrorCam.position.copy(wagon.localToWorld(V(0,1.267,2.24)))
 mirrorCam.rotation.set(-.04,wagon.rotation.y+PI,0,'YXZ')
 renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mirrorBuffer)
 silver.visible=false
 for(let s of mirrors)s.material.visible=false
 renderer.render(scene,mirrorCam)
 for(let {dir,target,eye} of mirrors){
 if(abs(lastD-d)<.013&&lastD>=0)continue
 eye.position.copy(wagon.localToWorld(V(1.088*dir,1.049,-.801)))
 eye.rotation.set(-.126,wagon.rotation.y+PI+.302*dir,0,'YXZ')
 renderer.setRenderTarget(target);renderer.render(scene,eye)
 }
 lastD=d;silver.visible=true;for(let s of mirrors)s.material.visible=true
 renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
}
function reflection(p,x,y,z,w,h,u,v){
 let g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setX(i,u+(1-uv.getX(i))*v)
 let m=mesh(p,g,x===0?silver:mirrors[x<0?0:1].material,x,y,z);m.castShadow=m.receiveShadow=false
}
const gaze=group(pilot,-.41,1.266,.006)
function profile(parent,c,rows){
 const p=[],idx=[],n=28
 rows.forEach(([y,w,d,z],j)=>{
 for(let i=0;i<n;i++){
 let a=i/n*2*PI,u=j*n+i,v=j*n+(i+1)%n
 p.push(w*sin(a),y,z-d*cos(a))
 if(j)idx.push(u-n,u,v,v,v-n,u-n)
 }})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
 return mesh(parent,g,c,0,0,0)
}
function lock(p,c,path,r,end=.02){
 let curve=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 let g=new T.TubeGeometry(curve,14,r,8,false),pos=g.attributes.position
 for(let i=0;i<=14;i++){
 let t=i/14,mid=curve.getPointAt(t)
 for(let k=0;k<=8;k++){
 let j=i*9+k,b=V().fromBufferAttribute(pos,j).sub(mid).multiplyScalar(mix(1,end,t*t)).add(mid)
 pos.setXYZ(j,b.x,b.y,b.z)}}
 g.computeVertexNormals();return mesh(p,g,c,0,0,0)
}
function driver(){
 let faceColor=0xffc598,hair=0x292031,ink=0x201825,bronze=0x633e40
 let body=group(pilot,-.41,0,.08)
 profile(body,0xbd312a,[[.685,.113,.091,.02],[.94,.124,.098,-.016],[1.04,.159,.094,-.023],[1.083,.146,.076,-.017],[1.114,.07,.055,-.014],[1.12,.046,.05,-.014]])
 rod(body,faceColor,[0,1.075,-.019],[0,1.219,-.057],.041)
 profile(body,0xffedda,[[.923,.009,.008,-.12],[1.052,.052,.021,-.104],[1.092,.06,.034,-.076],[1.112,.045,.039,-.033]])
 for(let i of [-1,1]){
 lock(body,0x932630,[[i*.084,1.13,-.046],[i*.066,1.065,-.121],[i*.012,.944,-.127]],.024,.28)
 lock(body,0xf7b875,[[i*.065,1.082,-.125],[i*.044,1.034,-.131],[i*.012,.948,-.132]],.004,.8)
 lock(body,red,[[.126*i,1.042,-.01],[.177*i,1.01,-.067],[.217*i,.907,-.127],[.221*i,.849,-.149]],.042,.96)
 }
 profile(gaze,faceColor,[[-.112,.011,.013,-.052],[-.101,.034,.039,-.038],[-.079,.059,.068,-.017],[-.045,.078,.087,-.005],[-.015,.082,.092,-.002],[.057,.084,.084,.003],[.097,.052,.057,.007],[.108,.003,.005,0]])
 oval(gaze,hair,0,.026,.041,.098,.126,.092)
 oval(gaze,hair,0,.09,.004,.092,.064,.098)
 for(let s of [-1,1]){
 oval(gaze,faceColor,.078*s,-.039,.003,.015,.026,.013)
 oval(gaze,0xffc359,.083*s,-.065,-.004,.005,.007,.005)
 let e=group(gaze,s*.033,-.026,-.089);e.rotation.y=-s*.4
 oval(e,0xffeee0,0,0,0,.019,.0105,.004)
 oval(e,ink,0,.001,-.004,.0096,.011,.003)
 oval(e,0x8f5241,0,-.003,-.006,.006,.006,.002)
 oval(e,ink,0,.002,-.007,.005,.008,.002)
 oval(e,0xffffff,.003,.005,-.009,.0027,.0028,.0013)
 lock(e,ink,[[-s*.018,0,-.005],[0,.011,-.007],[s*.016,.009,-.005],[s*.024,.013,0]],.0029)
 lock(e,bronze,[[-s*.016,.021,0],[.002*s,.026,-.002],[s*.021,.023,.002]],.002)
 oval(e,0xf39a80,.008*s,-.019,.003,.014,.004,.003)
 for(let i=0;i<5;i++){
 let x=.065+i*.006
 lock(gaze,i%2?0x382637:hair,[[s*.043,.105,0],[s*x,.052,-.052+i*.012],[s*(x+.003),-.041,-.047+i*.019],[s*(x+.029),-.138-i*.01,.001+i*.02]],.019)
 }
 }
 for(let i=-4;i<=4;i++){
 let x=i*.016
 lock(gaze,i%3?hair:0x412b39,[[.019,.127,-.008],[x*.71,.092,-.068],[x,.048,-.091+abs(x)*.4],[x-.018,.008-.015*cos(i*2),-.101+abs(x)*.48]],.017)
 }
 lock(gaze,hair,[[0,.138,0],[.021,.17,.007],[.047,.168,-.02],[.055,.156,-.03]],.004)
 lock(gaze,0xe59075,[[0,-.04,-.092],[.003,-.051,-.096],[0,-.053,-.092]],.002)
 lock(gaze,0xa14b4c,[[-.012,-.072,-.089],[0,-.073,-.091],[.011,-.071,-.089]],.0018)
 for(let j=0;j<2;j++)rod(gaze,0xffbc4b,[.056,.036+j*.008,-.079],[.079,.05+j*.008,-.058],.0023)
 for(let s of [-1,1]){
 lock(body,0xcd382a,[[s*.042,1.095,-.087],[s*.119,1.096,-.053],[s*.145,1.07,.01]],.024,.68)
 lock(gaze,0x302434,[[s*.069,.084,-.025],[s*.088,.025,-.012],[s*.082,-.061,-.002],[s*.105,-.119,.052]],.017)
 }
 batch(gaze);batch(body)
}
function car(){
 box(shell,gold,0,.61,0,1.86,.57,4.25)
 rounded(shell,gold,0,1.56,.38,1.83,.09,3.13,.04)
 box(shell,0xb6a487,0,1.514,.38,1.73,.03,3.03)
 // Rubber seals and daylight reflected in the intact windows.
 let pane=new T.MeshBasicMaterial({color:0x98cfe8,transparent:true,opacity:.053,side:T.DoubleSide,depthWrite:false})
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

 }
 box(outside,0xf7aa49,s*.716,.724,2.174,.347,.056,.013)
 box(outside,chrome,s*.716,.611,2.174,.347,.023,.013)
 }
 face(shell,pane,0,1.205,1.961,1.734,.581).rotation.x=-.238
 for(let i of [-1,1]){
 rod(shell,black,[i*.838,.929,2.044],[i*.838,1.47,1.912],.019)
 box(outside,trim,i*.82,1.557,.39,.025,.022,3.068)
 box(outside,chrome,i*.935,.879,.12,.021,.024,3.891)
 box(outside,black,i*.875,.413,2.222,.106,.129,.043)
 for(let j=0;j<2;j++)box(outside,chrome,i*.741,.654+j*.058,2.181,.331,.008,.014)
 }
 box(outside,black,.25,.99,2.033,.56,.016,.024).rotation.z=.079
 box(shell,black,0,1.473,1.895,1.77,.04,.036)
 box(shell,black,0,.929,2.04,1.77,.034,.036)
 box(outside,chrome,0,.808,2.138,.49,.042,.078)
 box(outside,black,0,.919,2.069,.84,.019,.019).rotation.z=.095
 for(let i=0;i<5;i++)box(outside,chrome,0,.571+i*.052,-2.169,.989,.01,.015)
 // Cockpit mirror, sun visor, radio vents and wipers.
 rod(inside,trim,[0,1.495,-.918],[0,1.405,-.841],.012)
 rounded(inside,chrome,0,1.392,-.836,.291,.092,.04)
 rounded(inside,black,0,1.392,-.822,.281,.083,.019)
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
 rod(shell,chrome,[x,.935,-.806],[x*1.18,1.011,-.9],.019)
 rounded(shell,chrome,x*1.18,1.02,-.893,.228,.131,.099,.03)
 rounded(shell,black,x*1.18,1.02,-.853,.211,.116,.04)
 reflection(shell,x*1.18,1.02,-.831,.186,.096,0,1)
 box(shell,0xcf3931,.716*dir,.68,2.131,.364,.19,.07)
 box(shell,0xffcc74,.716*dir,.72,-2.137,.32,.172,.065)
 for(let z of [-1.395,1.425]){
 let joint=group(outside,dir*.856,.349,z),hub=group(joint),w=group(hub)
 tires.push(hub);w.rotation.z=PI/2
 for(let j=0;j<24;j++){let a=j*PI/12
 box(w,0x252632,.337*sin(a),0,.337*cos(a),.047,.242,.035).rotation.y=a
 if(j%3===0)cylinder(w,black,.148*sin(a),-dir*.127,.148*cos(a),.025,.019,8)}
 for(let r of [.096,.211,.243,.311])ring(w,r>.22?0x343236:chrome,0,-dir*.125,0,r,.008).rotation.x=PI/2
 batch(w)
 cylinder(w,0x252834,0,0,0,.35,.24,32)
 cylinder(w,0xa7a99e,0,0,0,.216,.252,28)
 cylinder(w,0x535760,0,0,0,.12,.271,16)
 }
 box(inside,petrol,dir*.858,.689,.21,.075,.438,3.37)
 for(let z of [-.29,.923]){
 box(inside,leather,dir*.799,.747,z,.073,.073,.53)
 box(inside,chrome,dir*.782,.845,z,.06,.033,.18)}
 }
 rounded(shell,black,0,.416,2.155,1.92,.115,.104,.04)
 box(shell,chrome,0,.435,2.209,1.81,.029,.008)
 box(shell,trim,0,.649,2.134,.546,.183,.013)
 for(let i of [-1,1]){
 rounded(outside,trim,i*.71,.68,2.133,.392,.224,.055)
 box(outside,black,i*.498,.675,2.135,.012,.402,.012)
 box(outside,black,i*.762,.31,1.79,.31,.39,.05)
 for(let j=0;j<13;j++)box(outside,j%3?0xda4d35:0x9f352d,i*.716+(j-6)*.025,.662,2.17,.008,.065,.012)
 box(outside,cream,i*.501,1.824,1.188,.047,.067,.013)
 }
 for(let j=0;j<5;j++)box(outside,0x62432b,.285+j*.102,.817,2.136,.054,.018,.009)
 rod(outside,trim,[-.58,.272,1.76],[-.58,.272,2.22],.061)
 rod(outside,black,[-.58,.272,2.219],[-.58,.272,2.23],.044)
 box(shell,black,0,.416,-2.155,1.92,.115,.104)
 box(shell,trim,0,.682,-2.14,1.05,.267,.04)
 label(shell,'W  •  07',0,.645,2.15,.493,.136,'#decdb1','#1f322d')
 for(let j=0;j<3;j++)box(outside,black,0,1.666,-.32+j*.82,1.63,.054,.058)
 for(let dir of [-1,1])box(outside,black,.78*dir,1.67,.5,.064,.088,1.98)
 rounded(outside,paint(0),.15,1.84,.75,1.04,.262,.82,.05)
 for(let j=0;j<6;j++)box(outside,chrome,.15,1.771+j*.021,1.163,.816,.009,.007)
 rounded(outside,paint(3),-.1,1.876,-.072,1.11,.33,.618,.06)
 for(let s of [-1,1]){
 box(outside,trim,s*.749,1.765,.52,.043,.051,1.98)
 for(let z of [-.37,.46,1.4])cylinder(outside,trim,s*.749,1.727,z,.026,.17)
 box(outside,chrome,-.1+s*.317,1.892,-.072,.051,.332,.627)}
 let roll=cylinder(outside,0x996b3a,-.545,1.868,.79,.164,.812,24);roll.rotation.x=PI/2
 for(let r of [.073,.128,.155])ring(outside,0x624533,-.545,1.868,1.2,r,.009)
 for(let z of [.553,1.003])ring(outside,trim,-.545,1.868,z,.155,.021)
 rod(outside,black,[.734,1.583,1.382],[.721,2.296,1.652],.008)
 rounded(outside,0x76503c,0,.648,2.128,1.07,.22,.025)
 for(let s of [-1,1]){
 box(outside,chrome,.676*s,1.494,1.953,.166,.043,.047)
 for(let i=0;i<5;i++)box(outside,trim,s*.933,1.055+i*.055,1.801,.015,.029,.092)
 }
 rounded(outside,0x643933,-.17,1.886,1.203,.099,.083,.022)
 box(outside,chrome,-.17,1.887,1.219,.063,.048,.009)
 driver()
 for(let x of [-.18,.49])box(outside,leather,x,1.836,.75,.054,.296,.85)
 // Lower floor only visible from inside.
 shell.children[0].scale.y=.145;shell.children[0].position.y=.39
 for(let i of [-1,1]){box(shell,gold,i*.902,.64,0,.06,.51,4.24);box(shell,gold,0,.632,i*1.99,1.82,.52,.27)}
 box(shell,gold,0,.64,-1.41,1.78,.49,1.06)
 for(let dir of [-1,1]){
 let x=dir*.416
 box(inside,trim,x,.553,.012,.65,.17,.56)
 rounded(inside,paint(3),x,.653,.012,.636,.1,.55)
 box(inside,leather,x,.89,.33,.64,.62,.13).rotation.x=.12
 for(let i=-2;i<=2;i++)rounded(inside,paint(3),x+i*.111,.895,.256,.102,.55,.056).rotation.x=.12
 for(let i of [-1,1])cylinder(inside,chrome,x+i*.091,1.202,.377,.009,.095)
 rounded(inside,paint(3),x,1.253,.388,.295,.152,.116,.048)
 }
 box(inside,leather,0,.615,1.187,1.59,.267,.65)
 box(inside,leather,0,.938,1.493,1.57,.567,.15)
 for(let i=-6;i<=6;i++){
 rounded(inside,paint(3,0xffebd6,.125,1),i*.113,.97,1.406,.114,.468,.063)
 rounded(inside,paint(3,0xffebd6,.125,1),i*.113,.751,1.16,.114,.044,.535)
 for(let y of [.746,1.19])box(inside,0xb88a62,i*.113,y,1.37,.113,.005,.005)}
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
 for(let i of [-1,1]){
 box(repaired,trim,0,0,i*.61,.064,.596,.046)
 box(repaired,trim,0,i*.268,0,.051,.043,1.26)
 box(repaired,0xb2a78a,0,i*.194,.516,.056,.042,.254).rotation.x=-i*.694
 }
 for(let i=0;i<8;i++)rod(repaired,0x98b1bc,[.01,.24,.5-i*.14],[.01,.246-i*.048,.577],.0016)
 repaired.visible=false
 rounded(inside,paint(0,0x9996ab,3,1),0,.736,-.823,1.76,.38,.381)
 box(inside,wood,0,.8,-.622,1.69,.157,.023)
 box(inside,black,-.41,.91,-.669,.59,.217,.13)
 for(let x of [-.54,-.286]){
 let dial=group(inside,x,.908,-.593)
 face(dial,paint(5),0,0,.006,.192,.192)
 ring(dial,chrome,0,0,.008,.094,.003)
 for(let k=0;k<=22;k++){let a=(k/22-.5)*4.56
 box(dial,0xf5d5a2,.076*sin(a),.076*cos(a),.003,.0028,k%2?.009:.017,.004).rotation.z=-a}
 }
 needle=group(wagon,-.54,.908,-.58);box(needle,0xf78849,0,.035,0,.004,.075,.006)
 rounded(inside,black,.023,.771,-.596,.342,.237,.041)
 face(inside,paint(4),.023,.771,-.572,.323,.222)
 for(let x of [-.717,.27]){
 rounded(inside,trim,x,.808,-.59,.109,.169,.052)
 for(let i=0;i<7;i++)box(inside,black,x,.75+i*.019,-.56,.092,.01,.018)}
 for(let i=0;i<48;i++){let a=i/24*PI
 box(wheel,0x986446,.178*sin(a),.178*cos(a),.014,.006,.003,.004).rotation.z=-a}
 ring(wheel,black,0,0,0,.16,.003)
 for(let j=0;j<6;j++)box(inside,black,-.101+j*.047,.728,-.592,.038,.036,.029)
 for(let j of [-1,1])oval(inside,black,.023+j*.181,.8,-.591,.034,.034,.025)
 box(inside,trim,0,.53,-.195,.187,.175,.527)
 shifter=oval(gear,wood,0,.243,0,.029,.033,.029)
 cylinder(gear,chrome,0,.142,0,.011,.185)
 wheel.rotation.x=-.29
 ring(wheel,leather,0,0,0,.179,.015)
 ring(wheel,0x977053,0,0,.009,.18,.004)
 for(let a of [1.48,-1.48,PI]){let q=group(wheel);q.rotation.z=a;box(q,trim,0,.094,0,.036,.166,.016);box(q,chrome,0,.1,.01,.016,.087,.005)}
 oval(wheel,black,0,0,.01,.062,.043,.024)
 oval(wheel,0xd1a261,0,0,.034,.021,.018,.004)
 for(let dir of [-1,1]){
 let sleeve=group(view),cuff=group(view),hand=group(view)
 let points=[[.068,-.50],[.065,-.25],[.059,.045],[.066,.085],[.058,.132],[.059,.21],[.064,.245],[.054,.298],[.060,.33],[.054,.366],[.043,.385],[.043,.431]].map(([x,y])=>new T.Vector2(x,y))
 mesh(sleeve,new T.LatheGeometry(points,24),paint(3,0xff8063,2,1),0,0,0)
 cylinder(cuff,0x7f2a25,0,-.024,0,.046,1)
 for(let i=0;i<3;i++)cylinder(cuff,i===1?0xaf4731:0x5c2928,0,-.285+i*.277,0,.047,.084)
 for(let j=0;j<24;j++)cylinder(cuff,0xc08459,.046*sin(j*PI/12),.312,.046*cos(j*PI/12),.0018,.085,4)
 batch(cuff);cuff.scale.x=cuff.scale.z=.77;sleeve.scale.x=sleeve.scale.z=.81
 // Loft the wrist, metacarpals and knuckle ridge using elliptical sections.
 let xyz=[],idx=[]
 const rows=[[.004,-.021,.093,.026,.019],[.009,-.014,.064,.031,.019],[.014,-.003,.046,.039,.023],[.019,.001,.023,.041,.019],[.022,.001,.005,.038,.012],[.022,0,-.003,.031,.006]]
 for(let [j,[x,y,z,h,r]] of rows.entries())for(let k=0;k<20;k++){
 let a=PI*k/10,t=j*20+k,u=j*20+(k+1)%20
 xyz.push(dir*(x+r*cos(a)),y+h*sin(a),z+.005*cos(a))
 if(j)idx.push(t-20,u-20,t,t,u-20,u)}
 let palm=new T.BufferGeometry()
 palm.setAttribute('position',new T.Float32BufferAttribute(xyz,3));palm.setIndex(idx);palm.computeVertexNormals()
 mesh(hand,palm,skin,0,0,0)
 let digits=group(hand)
 function digit(points,r){
 let curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(dir*x,y,z)))
 let geo=new T.TubeGeometry(curve,20,r,10,false),pos=geo.attributes.position
 for(let i=0;i<=20;i++){
 let center=curve.getPointAt(i/20)
 for(let k=0;k<=10;k++){
 let id=i*11+k,v=V().fromBufferAttribute(pos,id).sub(center).multiplyScalar(1-.23*i/20-.068*sin(i*.5)).add(center)
 pos.setXYZ(id,v.x,v.y,v.z)}}
 mesh(digits,geo,skin,0,0,0)
 let tip=curve.getPoint(1)
 oval(digits,skin,...tip.toArray(),r*.79,r*.79,r*.79)
 }
 for(let j=0;j<4;j++){
 let y=.031-j*.0205,l=[.97,1.07,1,.79][j]
 digit([[.014,y,.037],[.032,y,.009],[.018,y,-.023*l],[-.006,y,-.028*l],[-.018*l,y,-.014],[-.016*l,y,-.002]],.00965-j*.00048)
 }
 digit([[.013,.004,.052],[.002,.018,.041],[-.011,.029,.031],[-.017,.039,.019],[-.015,.046,.009]],.011)
 oval(digits,0xffd0ae,-.021*dir,.043,.014,.004,.006,.005)
 for(let j=0;j<4;j++){
 let y=.031-j*.0205
 rod(digits,0xcc865e,[.024*dir,y-.009,.037],[.034*dir,y-.009,.016],.0009,5)
 }
 batch(digits)
 arms.push({dir,sleeve,cuff,hand,digits})
 }
 batch(inside);batch(shell)
 for(let hub of tires)hub.parent.removeFromParent()
 batch(outside)
 for(let hub of tires)outside.add(hub.parent)
 let contact=new T.MeshBasicMaterial({color:0x101620,transparent:true,opacity:.39,depthWrite:false})
 let shade=mesh(outside,new T.PlaneGeometry(1.93,4.24),contact,0,.017,0)
 shade.rotation.x=-PI/2;shade.castShadow=false
}
function pose(angle,shift){
 wheel.rotation.order='XZY';wheel.rotation.z=angle
 gear.rotation.x=.25*sin(shift*PI*2)
 needle.rotation.z=2.127-speed*.1094
 const shiftAmount=Math.min(ease(shift*3.4),ease((1-shift)*3.4))
 for(let {dir,sleeve,cuff,hand,digits} of arms){
 let a=dir*.99-angle
 let p=V(.179*sin(a),.179*cos(a),.004).applyAxisAngle(V(1,0,0),wheel.rotation.x).add(wheel.position)
 if(dir>0)p.lerp(V(.015,.732,-.24+sin(shift*2*PI)*.06),shiftAmount)
 hand.scale.setScalar(1.03);hand.position.copy(p);hand.rotation.set(-.29,0,angle+dir*.58,'XZY')
 if(dir>0){hand.rotation.z=mix(angle+.58,-.37,shiftAmount);digits.rotation.y=.46*sin(shift*PI*2)**2;hand.position.z+=.055*sin(shift*PI*2)**2;hand.position.y+=.042*sin(shift*PI*2)**2}
 let A=pilot.visible?V(-.41+dir*.221,.858,-.069):V(-.41+dir*.249,.721,-.012),B=V(.004*dir,-.021,.086).applyQuaternion(hand.quaternion).add(hand.position)
 link(sleeve,A,B);link(cuff,B.clone().lerp(A,.159),B)
 }
}
