const spare=group(scene),tape=group(scene)
function station(){
 let b=group(scene)
 wall(b,cream,15,2,-210,17,4,.28)
 for(let x of [6.6,23.4])wall(b,cream,x,2,-205,.24,4,10)
 for(let x of [8.45,19.4]){
 let w=x<10?3.8:8.2
 wall(b,cream,x,1.8,-200,w,3.6,.25)
 box(b,petrol,x,.52,-199.84,w,1,.15)
 box(b,black,x,2.04,-199.8,w-.54,1.66,.13)
 box(b,0x476474,x,2.04,-199.7,w-.69,1.48,.08)
 for(let i=-1;i<2;i++)box(b,cream,x+i*(w-.6)/4,2.04,-199.63,.075,1.5,.06)
 box(b,cream,x,2.09,-199.61,w-.56,.06,.06)
 }
 box(b,rust,15,3.8,-204.9,17.8,.58,11.2)
 box(b,cream,15,4.15,-204.9,18,.16,11.3)
 box(b,petrol,12.8,3.31,-199.84,5.05,.5,.28)
 label(b,'修 理    /    SERVICE',12.8,3.3,-199.68,4.6,.46)
 label(b,'白 草 坡     •     07',18.9,3.8,-199.27,6,.52,'#af412b','#fff6d9')
 for(let x of [10.4,15.23])box(b,petrol,x,1.59,-199.93,.14,3.2,.32)
 box(b,surface(0,0xafaba1,3,3),15,.025,-205,16.8,.045,10)
 for(let x of [9.5,17.5]){
 wall(b,petrol,x,2.5,-190,.36,5,.4)
 box(b,cream,x,.53,-190,.5,1,.53)
 for(let u of [-1,1])rod(b,petrol,[x,3.83,-190],[x+u*1.7,5,-190],.09)
 }
 box(b,cream,13,5.03,-190,16,.36,10)
 box(b,rust,13,5.34,-190,16.1,.52,10.1)
 box(b,cream,13,5.63,-190,16.2,.09,10.2)
 for(let x=5.35;x<21;x+=1.56)box(b,petrol,x,4.82,-190,.06,.09,9.98)
 label(b,'07    /    WEST FIELD',12.8,5.36,-184.92,5.8,.47,'#9a392d','#fff1cf')
 for(let x of [10,16.8]){
 wall(b,cream,x,.1,-189,2.4,.19,1.48)
 for(let i of [-1,1]){
 let X=x+i*.49
 box(b,rust,X,.76,-189,.8,1.2,.59)
 box(b,cream,X,1.43,-189,.81,.92,.61)
 box(b,black,X,1.53,-188.68,.64,.35,.05)
 label(b,i<0?'17.4   L':'0.00   L',X,1.55,-188.646,.53,.19,'#272f32','#e4bf87',100)
 box(b,petrol,X,1.16,-188.68,.55,.13,.04)
 let curve=new T.CatmullRomCurve3([[.33,1.63],[.58,1.28],[.57,.53],[.4,.36],[.28,1.05]].map(([u,y])=>V(X+u*i,y,-188.57)))
 mesh(b,new T.TubeGeometry(curve,22,.027,7,false),black,0,0,0)
 }}
 wall(b,wood,12.79,.53,-206,4.65,.95,1.18)
 box(b,leather,12.79,1.02,-206,4.9,.1,1.24)
 for(let x of [10.8,12.1,13.4,14.75])box(b,black,x,.55,-205.38,.065,.95,.04)
 for(let x of [11.4,12.7,14])box(b,chrome,x,.84,-205.35,.27,.045,.05)
 for(let x of [8.4,18,21.4]){
 wall(b,petrol,x,1.2,-209,2.8,2.4,.64)
 for(let k=0;k<3;k++){
 box(b,wood,x,.34+k*.7,-208.5,2.94,.08,.66)
 for(let j=0;j<5;j++)box(b,[cream,rust,wood,black,petrol][j],x-1.07+j*.52,.61+k*.7,-208.5,.43,.46,.43)
 }}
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
 const light=new T.PointLight(0xffd08d,15,8);light.position.set(12.6,2.86,-204.9);scene.add(light)
 spare.position.set(11.88,1.47,-205.76)
 for(let i of [-1,1]){box(spare,gold,i*.59,0,0,.08,.77,.09);box(spare,gold,0,i*.36,0,1.2,.065,.09)}
 box(spare,0x6c97ae,0,0,0,1.11,.67,.04)
 rod(spare,0xd6e8e7,[-.46,-.26,.031],[-.09,.31,.031],.012)
 ring(tape,black,0,0,0,.118,.055).rotation.x=PI/2;tape.position.set(13.85,1.14,-205.64)
 box(b,rust,14.55,1.18,-206,.58,.22,.42)
 rod(b,chrome,[12.55,1.1,-205.5],[13.18,1.1,-205.84],.032)
 // Old price sign, buckled curbs and overgrown yard edges
 for(let x of [5.84,7.17])wall(b,petrol,x,2,-174,.098,4,.098)
 box(b,cream,6.51,3.07,-174,1.74,2.2,.14)
 label(b,'07',6.51,3.66,-173.92,1.61,.81,'#a63426','#f7e7c1',117)
 for(let j=0;j<3;j++)label(b,['92   -  -  -','95   -  -  -','D    -  -  -'][j],6.51,3-j*.367,-173.92,1.56,.32)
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
 rod(b,0x7a8539,[X,0,z],[X+.18,.15+rnd()*.6,z],.032,3)}
 }
 for(let x of [9.15,10.92,15.91,17.68]){
 box(b,black,x,.64,-188.69,.077,.65,.04)
 box(b,chrome,x,.74,-188.656,.058,.38,.026)}
 for(let x of [11,15]){
 box(b,chrome,x,3.32,-204,.34,.025,1.81)
 for(let i of [-1,1])cylinder(b,black,x,3.4,-204+i*.65,.027,.32)
 }
 box(b,petrol,12.8,2.2,-209.8,4.71,2.1,.11)
 label(b,'07   /   西 原 养 护 班',12.8,2.91,-209.72,4.32,.48,'#17443a','#fff8db',73)
 for(let k=0;k<14;k++){
 let x=10.81+k*.311,l=.25+(k%4)*.08
 rod(b,chrome,[x,2.38,-209.66],[x,2.38-l,-209.66],.032)
 ring(b,chrome,x,2.44,-209.66,.062,.019)
 cylinder(b,k%2?rust:wood,x,2.32-l,-209.66,.045,.21,8)}
 for(let k=0;k<5;k++){
 let x=16.41+.636*k
 let tire=ring(b,black,x,.546,-205.81,.378,.141);tire.rotation.y=PI/2
 }
 obstacles.push([15.96,19.61,-206.48,-205.05],[6.95,8.56,-198.69,-197.3])
 batch(b)
}
