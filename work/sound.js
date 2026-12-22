let ac,bus,breeze,rainGain,engine,noise,step=0,muted=false
function audio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 if(!window.AudioContext)return
 ac=new AudioContext();bus=ac.createGain();bus.gain.value=muted?0:.48;bus.connect(ac.destination)
 noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
 let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 function noiseLoop(freq,V,q=.6){
 let s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
 s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=freq;f.Q.value=q;s.connect(f);f.connect(g);g.connect(bus);g.gain.value=V;s.start();return g}
 breeze=noiseLoop(420,.18);rainGain=noiseLoop(4800,0);engine=noiseLoop(103,0,3)
 setInterval(music,410);atmos()
}
function atmos(){
 if(!ac)return
 const t=ac.currentTime
 bus.gain.setTargetAtTime(muted||document.hidden?0:.48,t,.12)
 rainGain.gain.setTargetAtTime(place===10?(s.fixed?.048:.16):place===5&&s.d>415&&s.d<1140?(s.fixed?.083:.14):0,t,.65)
 engine.gain.setTargetAtTime(place===5?.18+speed*.012:0,t,.45)
}
function tone(n,d,v,delay=0,type='sine'){
 if(!ac||muted||document.hidden)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.value=440*2**((n-69)/12)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.022)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.03)
}
function chime(){tone(74,1.1,.095);tone(81,1.5,.052,.12)}
function music(){
 if(muted||document.hidden)return
 let i=step++%64,j=i%8,k=i>>3,c=[[38,54,57,61,64],[38,54,57,61,64],[33,52,56,59,61],[33,52,56,59,61],[35,50,54,57,61],[40,52,56,59,62],[33,49,52,56,59],[33,52,56,59,64]][k]
 if(j===0||j===5)c.forEach((n,m)=>tone(n,j?1.55:3.8,(j?.032:.062)*(m?1:1.9),m*.038))
 if(j===3||j===6)tone(c[j===3?3:4]+12,2,.034,.04)
 if(place===5&&j%4===0)tone(35,.26,.13)
 breeze.gain.setTargetAtTime((s.fixed?.08:.19)+.065*Math.sin(step*.21),ac.currentTime,.25)
}
document.addEventListener('visibilitychange',atmos)
