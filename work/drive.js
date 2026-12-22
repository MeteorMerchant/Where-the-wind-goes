const track=document.querySelector('#road'),r=track.getContext('2d')
let dest=2,travel=0,side=0,steer=0,brake=false,trail=0,velocity=0,travelTime=0
const rect=(x,y,w,h,c)=>{r.fillStyle=c;r.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function stroke(x,y,X,Y,c,w=1){r.strokeStyle=c;r.lineWidth=w;r.beginPath();r.moveTo(x,y);r.lineTo(X,Y);r.stroke()}
const frac=x=>x-Math.floor(x),hash=i=>frac(Math.sin(i*52.43)*43184)
function ride(dt){
 if(locked||!panel.hidden)dt=0
 velocity+=((brake?0:1)-velocity)*Math.min(1,dt*4)
 travelTime+=dt;travel+=dt*velocity/(dest===4?16:13)
 side=Math.max(-1,Math.min(1,side+steer*dt*1.55))
 const u=travel*11,H=197,mid=320-side*13
 r.imageSmoothingEnabled=true
 const img=$('main')
 r.drawImage(img,0,0,img.width*.55,img.height*.645,0,0,640,H+1)
 function axis(p){return mid+44*Math.sin(u*.63+.55)*(1-p)*p*2}
 const storm=dest===2
 r.drawImage(img,0,605,357,247,0,H,322,163)
 r.save();r.translate(640,0);r.scale(-1,1);r.drawImage(img,0,605,357,247,0,H,322,163);r.restore()
 for(let y=H;y<360;y++){
 let p=(y-H)/163,x=axis(p),w=3+p*278,v=Math.floor(45/(p+.012)+u*92),l=hash(v)
 rect(x-w-9*p,y,2*w+18*p,1,l<.45?'#c8ac74':'#94836e')
 rect(x-w,y,2*w,1,l<.33?'#59596a':l<.7?'#5a5b70':'#5e5d70')
 for(let j=0;j<10;j++){
 let a=hash(v+j*711)
 rect(x+w*(a*2-1),y,p*hash(v-j)*14+1,1,j%2?'#484b6055':'#dbc0a833')
 }
 for(let s of [-1,1])rect(x+s*(w-10*p)-2*p,y,4*p+.5,1,'#f4d7ac')
 if(frac(.98/(p+.005)+u*2)<.49)rect(x-p*3,y,6*p+1,1,'#ffe3b5')
 }
 for(let j=0;j<2400;j++){
 let p=.49/(.28+frac(hash(j)*21-u/17)*17),s=j%2?1:-1,x=axis(p)+s*p*(295+hash(j+400)*2500),y=H+p*163
 if(x<0||x>640||y>374)continue
 let h=1+p*(hash(j+48)*16+5)
 stroke(x,y,x+h*(.24+hash(j+55)*.57),y-h,['#f8d457','#5e782d','#ffe69e','#607c40','#84943a'][j%5],1+p*2)
 }
 let last=null
 for(let i=20;i>=-1;i--){
 let z=i+1-frac(u);if(z<.22)continue
 let p=.49/z,x=axis(p)+355*p,y=H+p*163,h=360*p
 if(last){
 for(let a of [-1,1]){r.beginPath();r.moveTo(last.x+a*last.p*24,last.y);r.quadraticCurveTo((x+last.x)/2,(last.y+y-h)/2+55*p,x+a*p*24,y-h);r.lineWidth=Math.max(.7,p*1.5);r.strokeStyle='#312f40';r.stroke()}}
 last={x,y:y-h,p}
 rect(x-5*p,y-h-13*p,10*p,h+13*p,'#41363c');rect(x-5*p,y-h,3*p,h,'#be8753')
 rect(x-p*31,y-h,p*62,6*p,'#392e3c')
 for(let a of [-1,1]){rect(x+a*p*24-3*p,y-h-8*p,p*6,p*9,'#2d3547')
 let b=axis(p)+a*303*p;rect(b,y-45*p,6*p,45*p,'#fff0c4');rect(b,y-37*p,6*p,11*p,'#e56d3a')}
 }
 if(storm)rect(0,0,640,360,'rgba(21,39,85,'+(.08+travel*.49)+')')
 if(dest===4)rect(0,0,640,360,'rgba(254,109,54,'+travel*.27+')')
 let x=Math.round(320+side*103),y=301+Math.round(Math.sin(travelTime*17)*velocity*.9)
 r.save();r.translate(x,y)
 rect(-57,-4,120,9,'#24233888');rect(-50,-8,103,10,'#2d2c42')
 for(let s of [-1,1]){rect(s*38-7,-22,14,23,'#181c2a');rect(s*49-5,-44,10,8,'#252635')}
 rect(-46,-48,92,39,'#302733');rect(-44,-49,88,37,'#e29a39');rect(-41,-64,82,32,'#322834')
 rect(-39,-65,78,29,'#ffe399');rect(-37,-62,74,25,'#161f37');rect(-35,-60,70,19,'#364964')
 rect(-34,-59,68,9,'#65809a');rect(-33,-58,30,3,'#a8c5cc');rect(12,-58,2,18,'#27344a');rect(-25,-50,11,10,'#1c2338')
 rect(-43,-36,86,5,'#ffd477');rect(-41,-18,82,3,'#ffce68');rect(-47,-15,94,7,'#292336');rect(-46,-15,92,2,'#e9d6b5')
 rect(-14,-30,28,12,'#553c34');rect(-12,-28,24,8,'#ffe3a3');rect(-8,-25,15,2,'#816047')
 for(let s of [-1,1]){rect(s*34-11,-32,21,13,'#372432');rect(s*34-9,-30,17,8,brake?'#ff473b':'#b12f2b');rect(s*34-8,-29,15,2,brake?'#ffede0':'#ff8154')}
 rect(-35,-69,70,4,'#282637');rect(-31,-80,31,11,'#472d2b');rect(-30,-79,29,7,'#af5330');rect(1,-84,28,15,'#292632');rect(2,-83,26,11,'#686453');rect(2,-83,26,2,'#b7a172')
 for(let k of [-26,-8,6,22])rect(k,-82,2,13,'#302732')
 r.restore()
 $('km').textContent=(Math.max(0,1-travel)*dist[dest]).toFixed(1)+' km';$('meter').style.width=100*travel+'%'
 if(travel>=1&&!locked)go(dest)
}
