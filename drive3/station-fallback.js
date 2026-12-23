/* Previous procedural whitegrass station, kept as offline/load-error fallback. */
function legacyStation(){
 let b=group(scene),plaster=paint(1,0xfff9ef,4,1),metal=paint(0)
 wall(b,plaster,15,2,-210,17,4,.28)
 for(let x of [6.6,23.4])wall(b,plaster,x,2,-205,.24,4,10)
 for(let x of [8.45,19.4]){
 let w=x<10?3.8:8.2
 wall(b,paint(1,0xfff9ef,2,1),x,1.8,-200,w,3.6,.25)
 box(b,metal,x,.52,-199.84,w,1,.15)
 box(b,black,x,2.04,-199.8,w-.54,1.66,.13)
 box(b,paint(7,0xb5cad7,3,1),x,2.04,-199.7,w-.69,1.48,.08)
 for(let i=-1;i<2;i++)box(b,cream,x+i*(w-.6)/4,2.04,-199.63,.075,1.5,.06)
 box(b,cream,x,2.09,-199.61,w-.56,.06,.06)
 }
 box(b,paint(1,0xa64d3d,6,1),15,3.8,-204.9,17.8,.58,11.2)
 box(b,cream,15,4.15,-204.9,18,.16,11.3)
 box(b,petrol,12.8,3.31,-199.84,5.05,.5,.28)
 label(b,'修 理    /    SERVICE',12.8,3.3,-199.68,4.6,.46)
 label(b,'白 草 坡     •     07',18.9,3.8,-199.27,6,.52,'#af412b','#fff6d9')
 for(let x of [10.4,15.23])box(b,petrol,x,1.59,-199.93,.14,3.2,.32)
 box(b,surface(0,0xafaba1,3,3),15,.025,-205,16.8,.045,10)
 for(let x of [9.5,17.5]){
 wall(b,paint(0,0xb7c3bd,1,5),x,2.5,-190,.36,5,.4)
 box(b,cream,x,.53,-190,.5,1,.53)
 for(let u of [-1,1])rod(b,petrol,[x,3.83,-190],[x+u*1.7,5,-190],.09)
 }
 box(b,cream,13,5.03,-190,16,.36,10)
 box(b,paint(1,0xb84831,6,1),13,5.34,-190,16.1,.52,10.1)
 box(b,cream,13,5.63,-190,16.2,.09,10.2)
 for(let x=5.35;x<21;x+=1.56)box(b,petrol,x,4.82,-190,.06,.09,9.98)
 label(b,'07    /    WEST FIELD',12.8,5.36,-184.92,5.8,.47,'#9a392d','#fff1cf')
 for(let x of [10,16.8]){
 wall(b,cream,x,.1,-189,2.4,.19,1.48)
 for(let i of [-1,1]){
 let X=x+i*.49
 box(b,rust,X,.76,-189,.8,1.2,.59)
 rounded(b,cream,X,1.43,-189,.81,.92,.61,.074)
 face(b,paint(2),X,1.455,-188.685,.774,.807)
 face(b,paint(8),X,1.431,-189.316,.734,.84,PI)
 rounded(b,trim,X,.316,-189,.834,.193,.672)
 box(b,chrome,X,.907,-188.679,.695,.022,.018)
 for(let j=0;j<6;j++)box(b,leather,X,.5+j*.041,-188.691,.42,.016,.013)
 rod(b,chrome,[X+i*.256,.981,-188.59],[X+i*.34,1.31,-188.606],.034)
 let curve=new T.CatmullRomCurve3([[.33,1.63],[.58,1.28],[.57,.53],[.4,.36],[.28,1.05]].map(([u,y])=>V(X+u*i,y,-188.57)))
 mesh(b,new T.TubeGeometry(curve,22,.027,7,false),black,0,0,0)
 }}
 wall(b,wood,12.79,.53,-206,4.65,.95,1.18)
 box(b,wood,12.79,1.02,-206,4.9,.1,1.24)
 for(let x of [10.524,15.05])box(b,black,x,.55,-205.35,.065,.95,.04)
 for(let x of [11.4,12.7,14])box(b,chrome,x,.928,-205.35,.27,.027,.05)
 for(let x of [8.4,18,21.4]){
 wall(b,petrol,x,1.2,-209,2.8,2.4,.64)
 face(b,paint(6),x,1.28,-208.636,2.65,2.216)
 for(let k=0;k<3;k++)box(b,wood,x,.185+k*1.11,-208.46,2.94,.065,.453)
 for(let j of [-1,1])box(b,metal,x+1.4*j,1.22,-208.44,.095,2.44,.338)
 for(let k=0;k<5;k++)cylinder(b,k%2?rust:metal,x-1.17+k*.176,.369,-208.329,.078,.285)
 }
 for(let i=0;i<4;i++){
 cylinder(b,leather,7.75,.21+i*.32,-198,.49,.31)
 cylinder(b,black,7.75,.37+i*.32,-198,.44,.08)}
 for(let k=0;k<4;k++){let x=20+k%2*1.04,z=-198+Math.floor(k/2)*1.12
 wall(b,wood,x,.56,z,1,1,1);for(let dir of [-1,1])box(b,chrome,x+dir*.4,.56,z,.05,1.03,1.03)}
 for(let j=0;j<150;j++){
 let x=19.4+rnd()*1.8,y=5.58-rnd()*(1.65-abs(x-20.4))
 oval(b,[0x506536,0x88974a,0x3d5532][j%3],x,y,-184.91+rnd()*.15,.115,.14,.06)
 }
 for(let x of [11,15])box(b,new T.MeshBasicMaterial({color:0xffe5a8}),x,3.42,-204,.19,.15,1.64)
 const light=new T.PointLight(0xffd08d,22,8);light.position.set(12.6,2.86,-204.9);scene.add(light)
 spare.position.set(11.88,1.47,-205.76)
 // Salvage a roll of heavy translucent greenhouse film.
 spare.position.y=1.224
 cylinder(spare,0x9dbac1,0,0,0,.146,1.13,36).rotation.z=PI/2
 for(let x of [-.57,.57]){
 cylinder(spare,wood,x,0,0,.072,.068).rotation.z=PI/2
 cylinder(spare,black,x*1.065,0,0,.046,.012).rotation.z=PI/2
 ring(spare,cream,x*.62,0,0,.145,.012).rotation.y=PI/2}
 label(spare,'PE   •   2 m',0,.012,.146,.32,.106)
 spare.rotation.x=-.118;spare.rotation.y=.092
 ring(tape,black,0,0,0,.118,.055).rotation.x=PI/2;tape.position.set(13.85,1.14,-205.64)

 rod(b,chrome,[12.55,1.1,-205.5],[13.18,1.1,-205.84],.032)
 // Old price sign, buckled curbs and overgrown yard edges
 for(let x of [11.84,13.17])wall(b,petrol,x,2,-174,.098,4,.098)
 box(b,cream,12.51,3.07,-174,1.74,2.2,.14)
 label(b,'07',12.51,3.66,-173.92,1.61,.81,'#a63426','#f7e7c1',117)
 for(let j=0;j<3;j++)label(b,['92   -  -  -','95   -  -  -','D    -  -  -'][j],12.51,3-j*.367,-173.92,1.56,.32)
 for(let i=0;i<9;i++){
 let z=-181-i*4.1
 box(b,cream,25.14,.08,z,.23,.17,3.93)
 for(let j=0;j<8;j++){
 let x=24.55+rnd()*.87,Z=z+rnd()*3
 for(let k=0;k<4;k++)rod(b,k%2?0xa8964e:0x778845,[x,0,Z],[x+rnd()*.4,.19+rnd()*.54,Z+rnd()*.3],.022,4)
 }}
 for(let x of [7.3,8.15,8.98,16.2,17.1,18.0]){
 for(let j=0;j<12;j++){
 let X=x+rnd()*.6,z=-199.24+rnd()*.51
 rod(b,0x7a8539,[X,0,z],[X+.18,.15+rnd()*.6,z],.008,3)}
 }
 for(let x of [9.15,10.92,15.91,17.68]){
 box(b,black,x,.64,-188.69,.077,.65,.04)
 box(b,chrome,x,.74,-188.656,.058,.38,.026)}
 for(let x of [11,15]){
 box(b,chrome,x,3.32,-204,.34,.025,1.81)
 for(let i of [-1,1])cylinder(b,black,x,3.4,-204+i*.65,.027,.32)
 }
 for(let k=0;k<5;k++){
 let x=16.41+.636*k
 let tire=ring(b,black,x,.546,-205.81,.378,.141);tire.rotation.y=PI/2
 }
 obstacles.push([15.96,19.61,-206.48,-205.05],[6.95,8.56,-198.69,-197.3])
 // A sunlit side window, rolled-up metal shutter and workbench clutter.
 for(let x of [7.94,10.74,13.54]){
 face(b,paint(7),x,2.17,-209.43,2.75,2.01)
 for(let i=0;i<3;i++)box(b,trim,x-1.35+i*.91,2.18,-209.37,.056,2.08,.08)
 box(b,trim,x,2.15,-209.37,2.78,.055,.085)
 box(b,wood,x,1.112,-209.23,2.81,.127,.314)
 }
 box(b,paint(8,0xe8e1dd,2,1),12.811,3.085,-199.745,4.787,.285,.11)
 for(let j=0;j<7;j++)box(b,trim,12.811,2.946+j*.046,-199.68,4.78,.009,.02)
 for(let x of [10.45,15.16]){
 box(b,metal,x,1.56,-199.675,.128,3.12,.12)
 for(let i=0;i<8;i++)box(b,i%2?0xeab445:trim,x,.203+i*.106,-199.609,.121,.109,.021).rotation.z=.21}
 for(let k=0;k<6;k++){
 let x=10.84+k*.77
 box(b,wood,x,.598,-205.367,.702,.526,.043)
 box(b,metal,x,.79,-205.334,.286,.064,.031)
 for(let i of [-1,1])oval(b,chrome,x+.121*i,.79,-205.315,.015,.015,.009)
 }
 for(let x of [14.523,10.997]){
 rounded(b,paint(1,0xad513d),x,1.243,-206.083,.674,.325,.425,.037)
 box(b,trim,x,1.282,-205.863,.661,.013,.009)
 box(b,trim,x,1.466,-206.09,.22,.031,.034)
 for(let i of [-1,1]){
 box(b,chrome,x+.214*i,1.283,-205.841,.064,.115,.024)
 box(b,trim,x+.102*i,1.427,-206.09,.022,.069,.035)}
 }
 for(let i=0;i<4;i++){
 let x=12.666+i*.232,z=-206.393
 cylinder(b,i%2?metal:rust,x,1.23,z,.091,.319,16)
 for(let y of [1.083,1.346])cylinder(b,chrome,x,y,z,.096,.016)
 cylinder(b,black,x,1.405,z,.048,.053)
 }
 for(let i=0;i<3;i++){
 let x=12.993+i*.21
 rod(b,chrome,[x,1.09,-205.51],[x+.175,1.09,-205.922],.018)
 rod(b,i===0?metal:rust,[x,1.109,-205.51],[x+.067,1.109,-205.67],.037)}
 for(let j=0;j<9;j++){
 let x=6.92+j*2.051
 box(b,trim,x,3.463,-205,.128,.117,9.66)
 }
 for(let x of [9.5,17.5]){
 for(let j=0;j<4;j++)box(b,trim,x,1.05+j*.53,-190,.397,.038,.442)
 for(let z of [-186.55,-193.69]){
 box(b,black,x,4.735,z,1.86,.122,.421)
 box(b,0xffe1af,x,4.661,z,1.713,.046,.341)}
 }
 for(let [X,Y,Z,W] of [[5.2,5.65,-184.87,2.77],[17.81,5.65,-184.86,3.17],[8.28,4.21,-199.187,2.8],[15.32,4.21,-199.18,2.07],[9.6,3.41,-209.15,3.31]]){
 for(let i=0;i<31;i++){
 let x=X+rnd()*W,ht=.18+rnd()**2*1.74
 for(let j=0;j<ht*9;j++){
 let m=mesh(b,new T.IcosahedronGeometry(.106,0),[0x405b40,0x677932,0x939e43,0x344f37][Math.floor(rnd()*4)],x+.071*sin(j),Y-j*.102,Z+.082*rnd())
 m.scale.set(.87,1.51,.36);m.rotation.z=(j%2?1:-1)*rnd()
 }}
 }
 // Projected window bars in local coordinates keep sunlight attached to the room.
 let dapple=new Map()
 b.traverse(o=>{
 if(!o.isMesh||o.position.z> -200.1)return
 let src=o.material
 if(!dapple.has(src)){
 let m=src.clone()
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
 s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 w=vec2(localP.x+localP.z*.47-localP.y*.73+85.13,localP.z-localP.y*.55+208.6);
 vec2 pane=smoothstep(vec2(.018),vec2(.06),abs(fract(w/vec2(.64,1.51))-.5));
 float lit=pane.x*pane.y*smoothstep(.0,.15,w.x)*(1.-smoothstep(3.57,3.78,w.x))*smoothstep(.31,.54,w.y)*(1.-smoothstep(3.81,4.05,w.y));
 outgoingLight=outgoingLight*vec3(.68,.73,.91)+lit*(diffuseColor.rgb*vec3(.71,.53,.31)+vec3(.046,.023,.01));
 #include <opaque_fragment>`)
 }
 dapple.set(src,m)}
 o.material=dapple.get(src)
 })
 batch(b)
}

