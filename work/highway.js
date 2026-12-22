// World units in metres. Project road cross-sections relative to the car's tangent.
const track=$('road'),r=track.getContext('2d',{alpha:false})
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
const hash=i=>{let n=Math.sin(i*78.233+34.1)*43758.5453;return n-Math.floor(n)}
let side=0,steer=0,brake=false,gas=false,speed=0,parked=false,wipe=true,lastKm=-1
const center=z=>18*Math.sin(z*.014)+8*Math.cos(z*.023)+Math.sin(z*.037)*2.8
const height=z=>1.6*Math.sin(z*.022)+1.1*Math.cos(z*.009)
const trees=[],meadows=[]
function sprite(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function prepare(){
 for(let k=0;k<7;k++){
 let b=sprite(200,250)
 b.fillStyle='#4c4336';b.fillRect(95,98,10,151)
 for(let j=0;j<840;j++){
 let t=hash(k*356+j)*6.28,d=Math.sqrt(hash(j*19+k)),x=100+Math.cos(t)*d*(62+k*3),y=95+Math.sin(t)*d*75+hash(j)*21
 b.fillStyle=['#2a4143','#3d5343','#546641','#6e7840','#909342','#b6ac53'][Math.floor(clamp(2.5+(123-x-y)*.02+hash(j*7)*2,0,5))]
 b.beginPath();b.ellipse(x,y,2+hash(j+43)*12,3+hash(j)*10,.45,0,7);b.fill()
 }
 trees.push(b.canvas)
 let g=sprite(300,96)
 for(let j=0;j<800;j++){
 let x=hash(j+98)*300,y=80+hash(j+109)*14,h=(Math.sin(x/300*Math.PI)*.71+.29)*(12+hash(j+k*770)*60)
 g.strokeStyle=['#56622d','#9e9a3e','#b0a849','#e0c673','#727c3b','#f7da84'][j%6]
 g.lineWidth=.9+hash(j+987)*3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-h*.65,x+h*(.07+.44*hash(j+21)),y-h);g.stroke()
 }
 meadows.push(g.canvas)
 }
}
function line(x,y,X,Y,c,w=1){r.strokeStyle=c;r.lineWidth=w;r.beginPath();r.moveTo(x,y);r.lineTo(X,Y);r.stroke()}
function band(a,b,x1,x2,c){
 r.fillStyle=c;r.beginPath();r.moveTo(a.x+a.f*x1,a.y-1.2);r.lineTo(a.x+a.f*x2,a.y-1.2);r.lineTo(b.x+b.f*x2,b.y+1.1);r.lineTo(b.x+b.f*x1,b.y+1.1);r.closePath();r.fill()
}
function ride(dt){
 if(!panel.hidden||locked||document.hidden)dt=0
 speed+=clamp((brake||parked?0:gas?29:17)-speed,-dt*17,dt*8)
 let before=s.d
 s.d=Math.min(1250,s.d+speed*dt);side=clamp(side+steer*dt*Math.min(2.8,speed*.42),-2.32,2.32)
 if(before<362&&s.d>=362&&!s.visited&&!s.passed){s.d=362;speed=0;stationChoice()}
 if(before<715&&s.d>=715&&!s.branch){s.d=715;speed=0;forkChoice()}
 if(s.d>=1250&&!locked){s.d=1250;go(s.branch==='hill'?9:4);return}
 const d=s.d,v=center(d),slope=(center(d+3)-center(d-3))/6,cam=height(d)+1.6, pitch=(height(d+6)-height(d))/6
 const horizon=273+pitch*470+Math.sin(d*.72)*speed*.044
 const proj=z=>{let f=758/(z-d);return {x:640+(center(z)-v-slope*(z-d)-side)*f,y:horizon+(cam-height(z))*f,f}}
 let storm=clamp((d-330)/320)*(1-clamp((d-900)/340))
 let sky=$('main'),W=sky.width,H=sky.height
 r.drawImage(sky,0,30,W*.55,H*.61,-250-slope*310,0,1770,horizon+22)
 if(storm>0){let m=$('map');r.globalAlpha=storm*.94;r.drawImage(m,m.width*.502,3,m.width*.493,m.height*.151,-190-slope*170,0,1650,horizon+10);r.globalAlpha=1}
 for(let k=0;k<3;k++){
 r.fillStyle=['#7995a9','#5d798a','#425f6b'][k];r.beginPath();r.moveTo(0,horizon+70)
 for(let j=0;j<1300;j+=9){
 let t=j+slope*700+d*(.04+k*.08)
 r.lineTo(j,horizon-12+k*11+Math.sin(t*.007+k)*11+Math.sin(t*.025)*3+Math.sin(t*.06)*2)
 }
 r.lineTo(1290,horizon+70);r.fill()
 }
 r.fillStyle='#96985b';r.fillRect(0,horizon+14,1280,720)
 let prev=proj(Math.floor(d)+201)
 for(let z=Math.floor(d)+200;z>d+1;z--){
 let b=proj(z),f=b.f,x=b.x,y=b.y
 if(y<800&&y>=prev.y-1){
 let h=hash(z),river=z>830&&s.branch==='river',asphalt=z>363&&z<409
 let grass=asphalt?'#897e6c':river?'#7e9b9e':h<.33?'#929444':h<.65?'#a69d4e':'#a9a757'
 r.fillStyle=grass;r.fillRect(0,prev.y-.6,1280,y-prev.y+1.5)
 if(river){
 r.fillStyle='rgba(237,177,140,'+(.03+.18*h)+')';r.fillRect(0,prev.y,1280,y-prev.y)
 for(let j=0;j<14;j++){
 r.fillStyle=j%2?'#ffe2be99':'#43647ca1';r.fillRect(hash(z*15+j)*1280,y-(y-prev.y)*hash(j+4),2+hash(z+j)*.65*f,1+f*.008)
 }
 }
 band(prev,b,-4.35,4.35,'#b5a078')
 band(prev,b,-3.95,3.95,h<.4?'#686975':'#6c6c78')
 band(prev,b,-3.84,-3.75,'#f5e3bb');band(prev,b,3.75,3.84,'#ede1ba')
 if(z%9<4)band(prev,b,-.071,.071,'#f1ddb3')
 if(f>14){
 for(let j=0;j<15;j++){
 let dx=hash(z*71+j)*7.32-3.66
 r.fillStyle=j%3?'#30344230':'#ebcdaa31';r.fillRect(x+dx*f,y-(y-prev.y)*hash(z*21+j),.5+hash(j+z)*f*.18,1+f*.005)
 }
 if(h>.77){r.fillStyle=storm>.3?'#a6c0d9aa':'#c0c2be66';r.beginPath();r.ellipse(x+(hash(z+211)-.5)*4.8*f,y,.52*f,.034*f,0,0,7);r.fill()}
 }
 }
 prev=b
 if(y>750)continue
 r.globalAlpha=clamp(1.55-(z-d)*.0067,.15,1)
 for(let dir of [-1,1]){
 let q=x+dir*f*(7+hash(z)*12)
 if(z%4===0&&!(z>328&&z<430)&&!(s.branch==='river'&&z>805&&dir<0)&&hash(z*dir+66)<(z<228?.13:z<530?.38:.67)){
 let size=f*(3.3+hash(z*dir)*7.5)
 if(q>-size&&q<1280+size)r.drawImage(trees[(z+(dir+1))%7],q-size*.4,y-size,size*.8,size)}
 if((z%2===0||f>42)&&!(z>358&&z<410)&&!(s.branch==='river'&&z>830)){
 for(let j=0;j<3;j++){
 let size=(2.3+hash(z+j)*1.8)*f,q=x+dir*f*(4.59+2.65*j+hash(z*dir)*.56)
 let h=size*(.115+.105*hash(z*dir+j+6))
 if(q>-size&&q<1280+size)r.drawImage(meadows[(z+j+dir)%7],q-(dir<0?.86:.14)*size,y-h*.96,size,h)
 }}
 if(z%14===0&&!(z>363&&z<405)){
 let X=x+dir*f*4.32;r.fillStyle='#f0deaf';r.fillRect(X,y-f*.85,.105*f,f*.87);r.fillStyle='#d86b36';r.fillRect(X,y-f*.73,.108*f,f*.18)}
 }
 if(z>830&&s.branch==='river'&&z%5===0){
 for(let sign of [-1,1]){
 let o=proj(z+5),X=x+sign*f*4.14
 line(X,y,X,y-.76*f,'#594f4a',.12*f)
 line(X,y-.7*f,o.x+sign*o.f*4.14,o.y-.7*o.f,'#b1a195',.13*f)
 }
 }
 if(z===394){
 r.globalAlpha=1
 let m=$('extra'),l=x+5.3*f,top=y-8.9*f
 r.save();r.beginPath();for(let [px,py] of [[0,.25],[.19,.04],[.57,.16],[.64,.1],[1,0],[1,1],[0,1]])r.lineTo(l+px*21*f,top+py*9*f)
 r.closePath();r.clip();r.drawImage(m,195,87,638,290,l,top,21*f,9*f);r.restore()
 }
 if(z%38===0&&!(z>355&&z<415)){
 let X=x+f*5.4,Y=y-f*7.7,o=proj(z+(z===342?76:38))
 for(let sign of [-1,1]){
 let end=o.x+(5.4+sign)*o.f
 r.strokeStyle='#353542';r.lineWidth=clamp(f*.019,.75,3);r.beginPath();r.moveTo(X+sign*f,Y);r.quadraticCurveTo((X+sign*f+end)/2,(Y+o.y-7.7*o.f)/2+f*.94,end,o.y-7.7*o.f);r.stroke()
 }
 line(X,y,X,Y-.49*f,'#493b32',.18*f);line(X-.04*f,y,X-.04*f,Y-.45*f,'#a17b55',f*.06)
 line(X-1.23*f,Y,X+1.23*f,Y,'#4e4036',f*.13)
 }
 r.globalAlpha=1
 }
 r.fillStyle='rgba(25,44,78,'+storm*.28+')';r.fillRect(0,0,1280,720)
 if(d>900){r.fillStyle='rgba(250,133,70,'+clamp((d-900)/350)*.19+')';r.fillRect(0,0,1280,720)}
 if(storm>.03){
 let theta=.04+Math.PI*.89*(.5+.5*Math.cos(elapsed*3.8))
 for(let i=0;i<220*storm;i++){
 let px=hash(i)*1280,py=(hash(i*93)*500+elapsed*(8+hash(i+4)*17))%500
 let ang=Math.atan2(485-py,px-595)
 if(wipe&&Math.hypot(px-595,py-485)<478&&ang>.06&&ang<2.94&&hash(i+6)<.78)continue
 r.fillStyle='#d2eafe73';r.beginPath();r.ellipse(px,py,1.1+hash(i)*2,2+hash(i)*3,.14,0,7);r.fill()
 }
 if(wipe){line(595,485,595+420*Math.cos(theta),485-420*Math.sin(theta),'#152231',6)
 line(595+192*Math.cos(theta),485-192*Math.sin(theta),595+472*Math.cos(theta),485-472*Math.sin(theta),'#20242b',11)}
 }
 r.drawImage($('cockpit'),-3+side*2,Math.sin(d*.51)*1.2,1286,723)
 if(d>420){r.fillStyle='rgba(12,26,51,'+(.16*storm)+')';r.fillRect(0,470,1280,250)}
 const leg=d<362?'白草坡加油站':d<715?'河谷岔路':s.branch==='hill'?'南岭中继塔':'沉水公路'
 $('nav').textContent=leg+'　'+Math.ceil((d<362?362:d<715?715:1250)-d)+' m'
 $('speed').textContent=Math.round(speed*3.6)+' km/h'
 if(Math.floor(d/35)!==lastKm){lastKm=Math.floor(d/35);remember();atmos()}
}
