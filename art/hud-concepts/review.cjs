// node review.cjs <v0.19 tree> <out.html> : a playable comparison page. build-test.cjs plus a bar that switches version, light, weather and language,
// and physical FM keys wired through haKeyAt(). The bar belongs to this page only, it is not part of the game proposal.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),[,,tree,out]=process.argv
execFileSync('node',[path.join(__dirname,'build-test.cjs'),tree,out]);let page=fs.readFileSync(out,'utf8')
for(const f of ['fm-open-road','route-seven-bulletin'])page=page.split("'audio/"+f+".mp3'").join("'data:audio/mpeg;base64,"+fs.readFileSync(path.join(tree,'audio',f+'.mp3')).toString('base64')+"'")
const code=`
;(()=>{
 const css=document.createElement('style');css.textContent='#hudBar{position:fixed;left:8px;top:8px;z-index:60;display:flex;gap:4px;flex-wrap:wrap;max-width:46vw}#hudBar button{min-width:40px;min-height:38px;padding:4px 8px;border:1px solid #7d8a78;border-radius:5px;background:#1b2a2ee0;color:#efe6c8;font-size:13px}#hudBar button[aria-pressed=true]{background:#e5d9b4;color:#1f2a26;font-weight:700}#radioHotspot{display:none!important}';document.head.append(css)
 const bar=document.createElement('div');bar.id='hudBar';document.body.append(bar);const now={style:'A',scene:'day',lang:'zh'},all=[]
 const add=(g,v,t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{now[g]=v;f(v);mark()};bar.append(b);all.push([b,g,v])},mark=()=>all.forEach(([b,g,v])=>b.setAttribute('aria-pressed',String(now[g]===v)))
 const scene=s=>{if(mode==='cover'||mode==='intro'){$('cover').hidden=true;mode='drive'}
  const key=s==='rain'?'downpour':'calm';fronts.length=0;for(let k=0;k<400;k++)forecast(k*400);const f=fronts.find((q,j)=>j>0&&q.key===key&&q.end-q.start>240);weatherAge=f.start+(f.end-f.start)*.4;journeyMinutes=s==='night'?1290:s==='rain'?840:600;fuel=s==='night'?7:30}
 for(const k of 'ABC')add('style',k,{A:'A 墨水屏',B:'B 机械表',C:'C 抬头'}[k],haStyle)
 for(const [k,t] of [['day','白天'],['night','夜间·低油'],['rain','下雨']])add('scene',k,t,scene)
 for(const [k,t] of [['zh','中'],['en','EN']])add('lang',k,t,haLanguage)
 mark();let from=null;const w=$('world')
 w.addEventListener('pointerdown',e=>from=[e.clientX,e.clientY,performance.now()])
 addEventListener('pointerup',e=>{if(!from||Math.hypot(e.clientX-from[0],e.clientY-from[1])>9||performance.now()-from[2]>450||mode!=='drive')return;from=null
  const k=haKeyAt(e.clientX,e.clientY);if(k)$({power:'radioPower',prev:'radioTune',next:'radioTune',up:'radioUp',down:'radioDown'}[k]).onclick()})
 const wait=setInterval(()=>{if($('start').disabled||!HA.ok)return;clearInterval(wait);$('start').addEventListener('click',()=>setTimeout(()=>{mode='drive';transfer=null;fixed=true;d=60;wagon.position.set(pathAim(60),.012,-60);wagon.rotation.y=-Math.atan((pathAim(62)-pathAim(58))/4);lane=0;steer=0;speed=0;stopped=false;chase=false;head=tilt=0;warmth=60;integrity=72;utilities.charge=80;scene(now.scene);mark()},60))},100)
})()`
const i=page.lastIndexOf('</script>');fs.writeFileSync(out,page.slice(0,i)+code+page.slice(i))
