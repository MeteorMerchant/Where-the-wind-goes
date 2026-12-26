/* Her hands. The arm mesh of drive3/driver.js with longer, parted fingers, joint creases, tendons on the back and a firmer line; the skeleton
   is the same, so every pose still fits. Loaded before the first figure is built. Below: a palm laid flat on something, a grip round something. */
FINGERS.forEach((f,i)=>{f[3]=f[3].map(l=>l*1.13);f[4]*=.90;f[2]*=1.25;f[1]*=1.02})
THUMB[2][1]-=.003;THUMB[2][2]-=.003;THUMB[3][1]-=.008;THUMB[3][2]-=.004
armShape=function(){
 let o=clay();const Y=-UPPER-FORE
 for(let s of [-1,1]){
  const B=s<0?0:ARM,elbow=y=>{let t=ease((-UPPER+.045-y)/.09);return [B,1-t,B+1,t]}
  const wr=(y,a)=>.055*Math.pow(abs(sin(a*1.5+y*74)),2)*(Math.exp(-(((y+UPPER)/.055)**2))+.9*Math.exp(-(((y+.425)/.035)**2)))-.02
  sleeveOf(o,[[.026,.0005,.0005,-.016],[.0245,.020,.022,-.015],[.014,.038,.043,-.010],[-.012,.050,.057,-.003],[-.045,.0545,.061],[-.090,.054,.060],[-.150,.051,.056],[-.215,.048,.052],[-.260,.049,.053],[-.310,.048,.052],[-.355,.046,.049],[-.395,.047,.049],[-.420,.044,.046],[-.430,.036,.039]],seg(30),seg(18),(y,a)=>tint(RED,RED_DEEP,.45*ease(-wr(y,a)*70-.2)+.55*ease((-.422-y)/.006)+(abs(y+.004)<.006?.35:0)),elbow,{sx:s,fold:wr,line:.0017})
  sleeveOf(o,[[-.422,.034,.037],[-.427,.0365,.0395],[-.446,.0350,.0380],[-.465,.0325,.0355],[-.470,.0295,.0325],[-.464,.023,.027]],seg(8),seg(24),(y,a)=>tint(RED_DEEP,RED,.5*(Math.round(a/PI*seg(24)/2)%2)),()=>[B+1,1],{sx:s,line:.0014})
  // wrist and palm; the thumb side (-z) carries the fuller muscle
  const hand=y=>{let t=ease((Y+.014-y)/.026);return [B+1,1-t,B+2,t]}
  sleeveOf(o,[[Y+.050,.0185,.0235],[Y+.016,.0160,.0222],[Y-.004,.0145,.0222,0,-.0005],[Y-.024,.0158,.0262,-.0005,-.0015],[Y-.046,.0152,.0308,-.001,-.0010],[Y-.068,.0122,.0332,0,-.0008],[Y-.082,.0102,.0322,.0005,-.001],[Y-.0885,.0074,.0280,.0005,-.001],[Y-.0905,.0022,.018,.0005,-.001]],seg(20),seg(18),(y,a)=>{let k=0;for(let f of FINGERS)k=max(k,Math.exp(-(((y-Y-f[0]-.003)/.007)**2)-((((-cos(a))*.034-f[1])/.006)**2)));let g=0;if(sin(a)>.2)for(let q of [-.017,0,.0165])g=max(g,Math.exp(-((((-cos(a))*.034-q)/.0026)**2))*ease((Y-.050-y)/.030));return tint(SKIN,SKIN_WARM,(sin(a)>.35?.75*k:0)+(sin(a)<-.35?.22:0)).lerp(new T.Color(0xc77a66),.55*g)},hand,{sx:s,sq:.88,line:.0013})
  FINGERS.forEach(([y,z,sp,len,r],f)=>{
   // knuckle pad: keeps the back of the hand closed when the finger bends away from it
   grid(o,6,8,true,(j,i)=>{let t=PI*j/6,a=i/8*2*PI;return {p:[s*(.0005+r*1.22*sin(t)*cos(a)),Y+y+.0015+r*1.45*cos(t),z+r*1.16*sin(t)*sin(a)],c:tint(SKIN,SKIN_WARM,cos(a)>.3?.42:.1),b:[B+2,1]}},.0007)
   const L=len[0]+len[1]+len[2],b=B+3+f*3,in0=.026,pt=t=>[s*.0008,Y+y-t*cos(sp),z+t*sin(sp)]
   const n=seg(18),m=seg(9)
   grid(o,n,m,true,(j,i)=>{
    let t=mix(-in0,L,j/n),a=i/m*2*PI,q=pt(t),e=max(0,(t-L+r*.95)/(r*.95)),k=mix(1,.90,clamp(t/L))*(1+.055*Math.exp(-(((t-len[0])/.006)**2))+.045*Math.exp(-(((t-len[0]-len[1])/.005)**2)))*Math.sqrt(max(.0025,1-e*e))
    k*=1+.16*(1-ease((t+.004)/.022));if(t<-.012)k*=.80
    let nx=cos(a),dorsal=nx>.45,nail=dorsal&&t>L-.0125&&t<L-.0015
    let w1=ease((t-len[0]+.005)/.010),w2=ease((t-len[0]-len[1]+.004)/.008),w0=ease((t+.013)/.021)
    return {p:[q[0]+s*nx*r*.94*k,q[1]-sin(a)*r*k*sin(sp)*-1,q[2]+sin(a)*r*k*cos(sp)],c:nail?tint(0xffd9cd,0xf3a79a,.25):tint(SKIN,SKIN_WARM,.55*ease((t-L+.016)/.016)+(dorsal?.62*max(Math.exp(-(((t-len[0])/.0035)**2)),Math.exp(-(((t-len[0]-len[1])/.003)**2))):.10)+.62*ease((abs(sin(a))-.55)/.4)),
     b:t<len[0]*.5?[B+2,1-w0,b,w0]:t<len[0]+len[1]*.5?[b,1-w1,b+1,w1]:[b+1,1-w2,b+2,w2]}
   },.0015)
  })
  // thumb
  const T3=THUMB.map(([x,y,z])=>V(s*x,Y+y,z)),dist=[0,T3[0].distanceTo(T3[1]),0,0];dist[2]=dist[1]+T3[1].distanceTo(T3[2]);dist[3]=dist[2]+T3[2].distanceTo(T3[3])
  const pts=[[...T3[0].toArray(),.0122],[...T3[1].toArray(),.0105],[...T3[2].toArray(),.0086],[...T3[3].toArray(),.0070]],b=B+15
  cord(o,pts,seg(18),seg(10),(t,a)=>t>.86&&t<.985&&cos(a)*s>.5?0xffd3c6:tint(SKIN,SKIN_WARM,.5*ease((t-.82)/.18)+.12),t=>{let d=t*dist[3],w1=ease((d-dist[1]+.008)/.016),w2=ease((d-dist[2]+.005)/.010);return d<(dist[1]+dist[2])/2?[b,1-w1,b+1,w1]:[b+1,1-w2,b+2,w2]},{flat:.86,line:.0014})
 }
 return finish(o,true)
}
// everything in the space of the arms' parent. S shoulder, P the point under the fingers' roots, F where the fingers point, N out of the surface
function handFlat(h,i,S,P,F,N,{curl=[.03,.0,.0,.02],thumb=.05,pole,lift=.021}={}){const a=h.arms[i],s=a.dir,q=frameOf(F.clone().normalize(),N.clone().normalize().multiplyScalar(s)),W=P.clone().addScaledVector(N,lift).sub(V(0,-.086,0).applyQuaternion(q));h.reach(a,S,W,q,pole||V(s*.6,-1,.2));h.fingers(a,curl,thumb);return W}
// a hand closed round a stick through P: D the way the stick runs (towards the thumb), B from the stick to the back of the hand
function handRound(h,i,S,P,D,B,{curl=[.70,.76,.80,.84],thumb=.55,pole,k=.030}={}){const a=h.arms[i],s=a.dir,d=D.clone().normalize(),b=B.clone().addScaledVector(d,-B.dot(d)).normalize(),z=d.clone().negate(),x=b.clone().multiplyScalar(s),y=z.clone().cross(x),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)),W=P.clone().sub(V(-s*k,-.080,0).applyQuaternion(q));h.reach(a,S,W,q,pole||V(s*.6,-1,.2));h.fingers(a,curl,thumb);return W}
