/* Continuous beyond White Grass Hill; each branch has its own physical landmarks. */
let windRotor=null
function chapterLandscape(){
 let g=group(scene),asphalt=pavement(false),gravel=pavement(true)
 // Road forks into two curved, separately rendered branches. The shared original road ends at the fork.
 for(let b of ['north','water']){
  for(let t=300;t<478;t+=3){
   let pts=[]
   for(let at of [t,t+3]){
    let mid=branchX(at,b),yaw=-Math.atan2(branchX(at+1,b)-branchX(at-1,b),2)
    for(let side of [-1,1])pts.push(mid+side*3.55*cos(yaw),.021+(b==='water'?.001:0),-at-side*3.55*sin(yaw))
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,t/30,1,t/30,0,(t+3)/30,1,(t+3)/30],2));geo.setIndex([0,1,2,1,3,2]);geo.computeVertexNormals();mesh(g,geo,asphalt,0,0,0)
  }
 }
 // Soil and grass continue into the outer valley, with no flat backdrop changes.
 let meadow=brushes(false,true),reed=brushes(false),crown=brushes(true)
 for(let i=0;i<(touch?5200:10000);i++){
  let z=-268-rnd()*250,x=(rnd()-.5)*140,t=-z
  if(t<300&&abs(x)<5||t>=300&&Math.min(abs(x-branchX(t,'north')),abs(x-branchX(t,'water')))<4.5)continue
  if(abs(x)>34&&abs(x)<52&&z<-436&&z>-455||x>51&&z<-385&&z>-487)continue
  let h=.28+rnd()*.87,col=new T.Color(x>18?0x9bb6a2:0xceb86d).multiplyScalar(.66+rnd()*.43)
  ;(x>20?reed:meadow).dab(x,-.04,z,.65+rnd()*.9,h,rnd()*PI,col)
 }
 // Old alignment markers, weathered timber posts and dead trees on the dry side.
 for(let b of ['north','water'])for(let t=326;t<470;t+=12){
  let x=branchX(t,b)+(b==='north'?-4.3:4.3)
  box(g,cream,x,.36,-t,.13,.76,.14);box(g,0x8d4231,x,.58,-t,.15,.17,.15)
 }
 for(let i=0;i<23;i++){
  let x=-49-rnd()*36,z=-330-rnd()*174,h=3+2*rnd()
  cylinder(g,wood,x,h*.38,z,.12,h*.76,9)
  for(let a of [0,2.3,4.2]){let u=x+cos(a)*1.15,v=z+sin(a)*1.15;rod(g,wood,[x,h*.48,z],[u,h*.9,v],.07);if(i%4)crown.dab(u,h*.8,v,2.8,2.3,a,new T.Color(0xc2c9a0).multiplyScalar(.65))}
 }
 // Sign and shelter at the junction; pavement is wide enough to stop.
 box(g,gravel,6,-.035,-299,12,.12,16)
 for(let x of [5,8])wall(g,trim,x,1.3,-302,.14,2.6,.14)
 box(g,petrol,6.5,2.13,-302,3.45,.94,.15)
 label(g,'← 旧风塔　　水文站 →',6.5,2.15,-301.9,3.26,.76,'#334d4d','#f1e4bd',60)
 // Shelter at each station, open toward the road with real benches and artifacts.
 for(let b of ['north','water']){
  let sx=b==='north'?-43:43,sz=-448,metal=paint(0,0x8faaa2),plaster=paint(1,0xbabca6)
  box(g,gravel,sx,-.035,sz,12,.10,16)
  wall(g,plaster,sx,1.43,sz-3.3,7.2,2.86,.24)
  for(let side of [-1,1]){
   wall(g,metal,sx+side*3.46,1.42,sz-1.45,.18,2.85,3.8)
   wall(g,trim,sx+side*3.38,1.52,sz+2.75,.17,3.04,.18)
  }
  box(g,b==='north'?rust:petrol,sx,3.1,sz-.15,7.6,.24,6.6)
  for(let i=0;i<12;i++)box(g,cream,sx-3.5+i*.635,3.25,sz-.15,.037,.08,6.65)
  label(g,b==='north'?'北 风　/　巡 检':'河 道　/　水 文',sx,2.81,sz+3.19,4.7,.43,'#46504c','#f6e7c2')
  box(g,wood,sx,.48,sz-2.3,3.7,.13,.58)
  for(let x of [sx-1.55,sx+1.55])box(g,trim,x,.25,sz-2.3,.11,.48,.5)
  // field notebook is readable from the open front, not placed within the collision barrier.
  let book=group(scene,sx,.58,sz+1.05);routeSites[b]=book
  rounded(book,wood,0,0,0,.44,.035,.31,.008)
  box(book,cream,.02,.028,0,.36,.018,.26)
  for(let j=0;j<6;j++)box(book,0x96876c,0,.039,-.1+j*.038,.29,.003,.008)
  // small stand to place the notebook at hand level.
  box(g,wood,sx,.49,sz+1.05,.58,.10,.47)
  for(let side of [-1,1])box(g,trim,sx+side*.23,.22,sz+1.05,.08,.44,.38)
  obstacles.push([sx-.34,sx+.34,sz+.75,sz+1.35])
 }
 // Dry side: weathered lattice wind tower plus power cable and bent anemometer.
 for(let y=0;y<14;y+=2.8){
  let r=1.42-y*.064,r2=1.42-(y+2.8)*.064
  for(let a of [0,1,2,3]){
   let ang=a*PI/2,an=(a+1)*PI/2
   let A=[-52+r*cos(ang),y,-448+r*sin(ang)],B=[-52+r2*cos(ang),y+2.8,-448+r2*sin(ang)],C=[-52+r2*cos(an),y+2.8,-448+r2*sin(an)]
   rod(g,trim,A,B,.079,6);rod(g,chrome,A,C,.036,6);rod(g,trim,B,C,.051,6)
  }
 }
 cylinder(g,cream,-52,14.35,-448,.37,.64);rod(g,chrome,[-52,14.6,-448],[-52,15.4,-448],.045)
 windRotor=group(scene,-52,15.37,-448);for(let a=0;a<3;a++){let ang=a*PI*2/3;rod(windRotor,chrome,[0,0,0],[cos(ang)*.68,0,sin(ang)*.68],.034);oval(windRotor,rust,cos(ang)*.68,0,sin(ang)*.68,.13,.093,.13)}batch(windRotor)
 obstacles.push([-54,-50,-450,-446])
 // Flooded reedbed: irregular shoreline, real perspective, surface ripple.
 let water=new T.MeshLambertMaterial({color:0x608d94,transparent:true,opacity:.92,side:T.DoubleSide})
 const pts=[],uvs=[],idx=[]
 for(let j=0;j<=28;j++){let z=-377-j*4,left=55+sin(j*.46)*3+sin(j*.23)*5
  for(let k=0;k<=1;k++){pts.push(k?104:left,.025,z);uvs.push(k,j/6)}
  if(j<28)idx.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(idx);geo.computeVertexNormals();let lake=mesh(scene,geo,water,0,0,0);lake.castShadow=false
 for(let i=0;i<120;i++){let x=59+rnd()*36,z=-378-rnd()*111;box(g,i%2?0x94b0af:0x537e86,x,.033,z,.5+rnd()*2.7,.008,.016+rnd()*.025)}
 for(let j=0;j<11;j++){let z=-399-j*4,x=52+sin(j*.4)*2;for(let k=0;k<7;k++)rod(g,wood,[x+rnd()*1.5,0,z+rnd()*1.5],[x+rnd()*2,.69+rnd()*.9,z+rnd()*1.5],.021,5)}
 // Broken maintenance footbridge: intact first section, missing span, stranded piers.
 for(let x of [53,59,66,73]){
  box(g,paint(1,0xb3b5a8),x,.4,-459,1.0,1.05,2.2)
  if(x===53||x===59)box(g,wood,x,.96,-459,5.4,.19,2.1)
  for(let side of [-1,1]){rod(g,trim,[x-1.5,.88,-459+side*.95],[x-1.5,1.57,-459+side*.95],.034);if(x===53)rod(g,trim,[x-1.5,1.57,-459+side*.95],[x+1.5,1.57,-459+side*.95],.035)}
 }
 rod(g,trim,[65,.36,-458.2],[68,.72,-458.5],.04);rod(g,wood,[65,.26,-460],[69,.19,-460.6],.10)
 // Flood mark gauge with contrasting red warning stripes.
 wall(g,trim,53.5,1.65,-446,.13,3.3,.13)
 box(g,cream,53.5,1.72,-445.89,.31,2.72,.073)
 for(let j=0;j<19;j++)box(g,j%5?trim:rust,53.5, .47+j*.129,-445.84,j%5?.15:.27,.025,.02)
 label(g,'旧水位',53.5,3.16,-445.83,.55,.23,'#46504c','#f5e5c4')
 crown.finish();meadow.finish();reed.finish();batch(g)
}
function extraRoof(x,z){return (abs(x+43)<3.5||abs(x-43)<3.5)&&z>-451.4&&z<-444.7}

function animateRegion(dt){if(windRotor)windRotor.rotation.y+=dt*(.9+forecast(weatherAge).wind*6)}
