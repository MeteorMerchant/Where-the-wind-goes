/* Voice, music and the noise of things breaking (art/voice, art/score). Files sit beside the page in audio/; without them the words still
   appear and nothing waits. VO_T holds the spoken lines and VO_D their length in seconds, both filled in by build.py. */
const AU={buf:new Map(),music:null,name:'',voice:null,out:null,duck:1}
function auGet(n){if(!AU.buf.has(n)){AU.buf.set(n,null);fetch('audio/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((y,n2)=>ac?ac.decodeAudioData(b,y,n2):n2())).then(b=>{AU.buf.set(n,b);if(AU.want?.n===n){const w=AU.want;AU.want=null;auMusic(w.n,w.loop,w.v,w.at+(performance.now()-w.t0)/1000)}}).catch(()=>{})}return AU.buf.get(n)}
const auReady=()=>ac&&!muted
function auPre(...l){if(ac)for(const n of l)auGet(n)}
function auPlay(n,v=1,{loop=false,at=0,rate=1,pan=0}={}){if(!auReady())return null;const b=auGet(n);if(!b||at>=b.duration)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=loop;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p).connect(ac.destination)}else g.connect(ac.destination);s.start(0,at);return {s,g,v}}
function auMusic(n,loop=false,v=.5,at=0){if(AU.name===n&&at===0)return;auFade(1.2);AU.name=n||'';AU.want=null;if(!n||!ac)return;if(!auGet(n)){AU.want={n,loop,v,at,t0:performance.now()};return}const p=auPlay(n,0,{loop,at});if(p){p.v=v;p.g.gain.setTargetAtTime(v*AU.duck,ac.currentTime,at?0.05:.6);AU.music=p}}
function auFade(sec=1.5){const m=AU.music;AU.music=null;AU.name='';AU.want=null;if(m&&ac){m.g.gain.cancelScheduledValues(ac.currentTime);m.g.gain.setTargetAtTime(0,ac.currentTime,sec/3);setTimeout(()=>{try{m.s.stop()}catch{}},sec*1400+200)}}
function auHush(){if(AU.voice){try{AU.voice.s.stop()}catch{}AU.voice=null}}
function auVo(id){auHush();const p=auPlay('vo/'+id,1);AU.voice=p;if(p){AU.duck=.42;if(AU.music)AU.music.g.gain.setTargetAtTime(AU.music.v*.42,ac.currentTime,.12);p.s.onended=()=>{if(AU.voice===p){AU.voice=null;AU.duck=1;if(AU.music)AU.music.g.gain.setTargetAtTime(AU.music.v,ac.currentTime,.5)}}}return VO_D[id]||3}
// a thought: spoken and written
function think(id,extra=.9){const t=VO_T[id];if(!t)return;auVo(id);say(t,(VO_D[id]||3)+extra)}
// picture stories: cues [[seconds, line id], ...] speak and set the caption; a shot is never shorter than its words
{const p0=cgPlay;cgPlay=(shots,done,o)=>{for(const s of shots){if(s.vo&&!s.cues)s.cues=[[s.at??.45,s.vo]];if(s.cues&&!s._v){s._v=1;const L=s.cues[s.cues.length-1];s.sec=max(s.sec||0,L[0]+(VO_D[L[1]]||3)+(s.tail??.75));s.say='';auPre(...s.cues.map(c=>'vo/'+c[1]));const st=s.start,tick=t=>{while(s._k<s.cues.length&&t>=s.cues[s._k][0]){const id=s.cues[s._k++][1];auVo(id);CG.box.querySelector('p').textContent=VO_T[id];document.body.classList.add('cgsay')}};s.start=()=>{s._k=0;st?.()};if(s.paper){const f=s.paper;s.paper=(u,t)=>{tick(t);f(u,t)}}else{const f=s.late;s.late=(t,u)=>{tick(t);f?.call(s,t,u)}}}}p0(shots,done,o)}
 const e0=cgEnd;cgEnd=()=>{const on=CG.on;if(on)auHush();e0()}}
