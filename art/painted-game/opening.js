/* The valley as the opening: tunnel, valley, broken bridge, storm wall. A film rendered from art/valley, because that scene is far too heavy
   for a phone beside the game. It ends in the hail that the game itself begins with. Skippable; without the file the game simply starts. */
var skFilmPlay
{
 {const b=document.createElement('button');b.id='skRoad';b.textContent='跳过回忆，直接上路';$('start').after(b)}
 const box=document.createElement('div');box.id='skFilm';box.hidden=true;box.innerHTML='<video playsinline webkit-playsinline preload="auto"></video><p></p><button type="button">跳过</button>';document.body.append(box)
 const v=box.querySelector('video'),p=box.querySelector('p'),SAY=[[.9,'f1'],[8.7,'f2'],[14.6,'f3'],[21.2,'f4'],[28.7,'f5']]
 let blob='',after=null,black=0,timer=0;fetch('opening.mp4').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{blob=URL.createObjectURL(new Blob([b],{type:'video/mp4'}))}).catch(()=>{})
 let cue=0;const say=t=>{while(cue<SAY.length&&t>=SAY[cue][0]){const id=SAY[cue++][1];auVo(id);p.textContent=VO_T[id];until=t+(VO_D[id]||3)+.6}if(t>until)p.textContent=''};let until=0;const stop=()=>{if(box.hidden)return;auHush();clearInterval(timer);v.pause();box.hidden=true;const f=after;after=null;f?.()}
 const play=done=>{after=done;box.hidden=false;box.classList.remove('out');v.src=blob||'opening.mp4';v.currentTime=0;black=0;cue=0;until=0;auPre(...SAY.map(s=>'vo/'+s[1]));v.volume=.75;v.play().catch(()=>{v.muted=true;v.play().catch(stop)});clearInterval(timer);timer=setInterval(()=>{if(black){const t=28.6+(performance.now()-black)/1000;say(t);if(t>31.4)stop()}else say(v.currentTime)},100)}
 v.onended=()=>{black=performance.now();box.classList.add('out')};v.onerror=()=>stop();box.querySelector('button').onclick=stop
 addEventListener('keydown',e=>{if(!box.hidden){e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();stop()}}},true)
 skFilmPlay=play;$('start').onclick=()=>{unlock?.();begin();pnStart()};$('skRoad').onclick=()=>{unlock?.();begin();pnSkip()}
 const again=document.createElement('button');again.id='filmAgain';again.textContent='重看开头';again.onclick=()=>play(null);$('skTry').before(again)
 function unlock(){try{audio()}catch{}}
}
