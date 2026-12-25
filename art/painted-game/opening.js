/* The valley as the opening: tunnel, valley, broken bridge, storm wall. A film rendered from art/valley, because that scene is far too heavy
   for a phone beside the game. It ends in the hail that the game itself begins with. Skippable; without the file the game simply starts. */
var skFilmPlay
{
 {const b=document.createElement('button');b.id='skRoad';b.textContent='跳过回忆，直接上路';$('start').after(b)}
 const box=document.createElement('div');box.id='skFilm';box.hidden=true;box.innerHTML='<video playsinline webkit-playsinline preload="auto"></video><p></p><button type="button">跳过</button>';document.body.append(box)
 const v=box.querySelector('video'),p=box.querySelector('p'),SAY=[[1,4.6,'出了这条隧道，就是河谷。'],[9,12.6,'这条路早就封了，一个人也没有。'],[14.6,18.4,'桥断了。旧地图不管用了。'],[21.8,25.4,'云墙压过来了，比上次快。'],[28.7,31.2,'冰雹来了。掉头，回隧道！']]
 let blob='',after=null,black=0,timer=0;fetch('opening.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{blob=URL.createObjectURL(new Blob([b],{type:'video/mp4'}))}).catch(()=>{})
 const say=t=>{const s=SAY.find(a=>t>=a[0]&&t<a[1]);p.textContent=s?s[2]:'';},stop=()=>{if(box.hidden)return;clearInterval(timer);v.pause();box.hidden=true;const f=after;after=null;f?.()}
 const play=done=>{after=done;box.hidden=false;box.classList.remove('out');v.src=blob||'opening.mp4';v.currentTime=0;black=0;v.play().catch(()=>{v.muted=true;v.play().catch(stop)});clearInterval(timer);timer=setInterval(()=>{if(black){const t=28.6+(performance.now()-black)/1000;say(t);if(t>31.4)stop()}else say(v.currentTime)},100)}
 v.onended=()=>{black=performance.now();box.classList.add('out')};v.onerror=()=>stop();box.querySelector('button').onclick=stop
 addEventListener('keydown',e=>{if(!box.hidden){e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();stop()}}},true)
 skFilmPlay=play;$('start').onclick=()=>{unlock?.();begin();pnStart()};$('skRoad').onclick=()=>{unlock?.();begin();pnSkip()}
 const again=document.createElement('button');again.id='filmAgain';again.textContent='重看开头';again.onclick=()=>play(null);$('skTry').before(again)
 function unlock(){try{audio()}catch{}}
}
