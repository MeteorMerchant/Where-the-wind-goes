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
const eyes=[]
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
 let socket=group(gaze,s*.033,-.026,-.085);socket.rotation.y=-s*.4;let e=group(socket);eyes.push(e)
 oval(e,0xffeee0,0,0,0,.019,.0105,.004)
 oval(e,ink,0,.001,-.004,.0096,.011,.003)
 oval(e,0x8f5241,0,-.003,-.006,.006,.006,.002)
 oval(e,ink,0,.002,-.007,.005,.008,.002)
 oval(e,0xffffff,.003,.005,-.009,.0027,.0028,.0013)
 lock(e,ink,[[-s*.018,0,-.005],[0,.011,-.007],[s*.016,.009,-.005],[s*.024,.013,0]],.0029)
 lock(socket,bronze,[[-s*.016,.021,0],[.002*s,.026,-.002],[s*.021,.023,.002]],.002)
 oval(socket,0xef9984,.008*s,-.019,.003,.014,.004,.003)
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
 for(let i=-4;i<=4;i++){
 let x=i*.014
 lock(gaze,0x583844,[[x,.111,-.061],[x-.004,.088,-.081+abs(x)*.35],[x-.009,.071,-.092+abs(x)*.42]],.0021)
 }
 lock(gaze,0x372437,[[0,.06,.105],[.061,.042,.157],[.068,-.044,.182],[.108,-.133,.152],[.154,-.169,.138]],.041)
 oval(gaze,0xc44732,.062,.029,.152,.046,.017,.038)
 for(let i of [-1,1]){
 lock(body,0xcf452e,[[i*.112,1.071,-.092],[i*.09,1.035,-.122],[i*.088,.982,-.129]],.005,.75)
 oval(body,0xffd290,i*.088,.985,-.13,.005,.009,.006)
 }
 for(let eye of eyes){eye.userData.socket=eye.parent;eye.removeFromParent();batch(eye)}
 batch(gaze);batch(body)
 for(let eye of eyes)eye.userData.socket.add(eye)
}
