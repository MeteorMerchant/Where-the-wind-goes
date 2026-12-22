const $=id=>document.getElementById(id),stage=$('stage'),play=$('play'),panel=$('panel'),tools=$('tools'),bg=$('scene').getContext('2d'),a=$('air').getContext('2d')
let place=0,locked=false,save=null,notes=[],choice='',freq=908,finish=false,clean=false
const key='wind-road-prologue-v1'
try{save=JSON.parse(localStorage.getItem(key));muted=localStorage.getItem(key+'mute')==='1'}catch{}
function remember(){
 if(!place||place===5)return
 save={place,notes:[...notes],choice,freq,finish}
 try{localStorage.setItem(key,JSON.stringify(save))}catch{}
}
const icons={
 on:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 off:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .3m8 0 2-.3"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 back:'<path d="M19 12H4m6-6-6 6 6 6"/>',
 arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
function btn(id,label,style='plain',content=label){return '<button class="'+style+'" data-act="'+id+'" aria-label="'+label+'" title="'+label+'">'+content+'</button>'}
function tool(id,label,i){return btn(id,label,'',icon(i))}
const names=['','车厢里的清晨','白草坡站','南岭气象站','沉水公路','','七号公路']
const clock=['','05:42','11:26','15:10','18:47','','07:15']
const dist=[0,0,12.6,8.4,16.2]
const points={
 1:[['radio',9,59,'收音机'],['dawn',56,39,'车窗'],['paper',81,80,'旧地图']],
 6:[['grass',24,73,'草浪'],['wire',78,39,'电线'],['car',84,70,'旅行车']],
 2:[['sign',38,41,'站牌'],['bench',23,68,'长椅'],['rain',74,51,'雨幕']],
 3:[['sock',14,33,'风向袋'],['log',53,59,'值班室'],['box',75,62,'百叶箱']],
 4:[['rail',23,74,'护栏'],['sun',56,45,'水面'],['tower',86,38,'电线杆']]
}
const stories={
 radio:['收音机 · 93.6 MHz','整点报时断了。一个女人轻轻咳了一声。\n「南岭观测点。今天东边有雨。走七号公路的人，过白草坡记得上山。」','原来还有人在报天气。她说，白草坡之后往山上走。'],
 dawn:['第一缕光','我又梦见早高峰了。醒来时，车窗外只有草尖轻轻碰着玻璃。\n大停电后的第一个夏天，城里只剩几扇窗还会亮。到第三年，我也离开了。','第三个夏天。今天是被草尖叫醒的。'],
 paper:['一张折了很多次的地图','七号公路沿着河谷向东，经过白草坡，最后穿过一片浅滩。\n背面是爸爸的字。「听天气，调到 93.6。收不到就把天线拉长。」','爸爸留下的频率是 93.6 MHz。公路尽头画着一条蓝线。'],
 grass:['草浪','风从很远的地方跑过来。先是一小块草变成银色，然后一整片原野都翻了个身。\n我把手伸出去，等它跑到这里。','草叶翻过来的时候，能看见风往哪儿走。'],
 wire:['电线上的燕子','断电以后，电线还留在这里。\n一只燕子挨着另一只落下去。数到第十七只的时候，它们一起飞了。','十七只燕子。也可能有十八只。'],
 car:['小黄','后座拆掉以后，刚好能放下一张床。车顶绑着两床冬被。上个月下过一场六月的雪，我再也不嫌它们占地方了。','扳手、毯子、手摇收音机。家当都在这儿了。'],
 sign:['末班车','站牌上还留着旧时刻表，玻璃后面夹着一张手写的纸条。\n「水漫过白线就别再往前了。山上的小屋可以住人。门往外拉。」','有人特地回来，在站牌上留了一张避雨的纸条。'],
 bench:['长椅下面','我弯腰去捡滚落的瓶盖，发现椅子下面有一排铅笔画的小鱼。\n每条鱼旁边都写了日期。最后一条是昨天画的，尾巴还没涂完。','昨天有人在这里画了一条鱼。我替它涂完了尾巴。'],
 rain:['雨脚','雨从东边扫过来。公路很快就变成了一条河，山坡上的碎石路还露在外面。\n我在屋檐下坐了一会儿，听雨点敲出一阵很密的鼓声。','雨停以前，可以走山路。等一等，低处的路也许会露出来。'],
 sock:['山口的风','风向袋慢慢瘪下来，又向另一边鼓起来。\n云缝里的阳光越铺越宽。我第一次发现，等天气变好也有这么多东西可看。','风转向了。草丛里的虫子又开始叫了。'],
 log:['观测簿','摊开的簿子上，每页都是同一个人的字。\n「昨夜又梦见有人回答了我的广播。醒来以后，照常念了一遍预报。」\n最后一行是今天早上写的。','她每天都在这里，向一条不知道有没有人的公路报天气。'],
 box:['百叶箱','温度计旁压着一支短铅笔和一沓硬纸片。最上面的一张写着「请路过的人补记沿途天气」。','我把白草坡的雨写了下来。明天她会知道，今天有人听见了。'],
 rail:['水位线','护栏上刻着一道道短线，旁边是月份。最高的那道，举起手才够得着。\n我拿钥匙，在今天的水面上方轻轻划了一下。','今天的水位，离最下面那颗螺丝还有两指。'],
 sun:['两片天空','鞋子脱在岸边。脚尖碰到水的时候，云就碎了。\n我站着没动，等它一小片一小片地拼回去。','今天看了两次日落。一次在天上，一次在脚边。'],
 tower:['归鸟','暮色里，燕子一只接一只落到电线上。\n我认不出它们。但这回我数得很慢。','这次是十八只。']
}
function paint(){
 const wide=place===0||place===6
 const im=$(wide?'main':'map')
 if(!im.naturalWidth)return
 if(wide)bg.drawImage(im,0,0,1600,900)
 else if(place!==5){
 let w=im.width/2,h=im.height/2,k=place-1
 bg.drawImage(im,(k%2)*w+2,Math.floor(k/2)*h+2,w-4,h-4,0,0,1600,900)}
}
function hud(){
 tools.innerHTML=(place&&place!==5?tool('look','只看风景','eye'):'')+(place?tool('journal','旅行手记 · J','book'):'')+tool('sound',muted?'打开声音':'关闭声音',muted?'off':'on')+(document.fullscreenEnabled?tool('full','全屏 · F','full'):'')+(place?tool('menu','菜单 · Esc','menu'):'')
}
function render(){
 stage.classList.toggle('home',!place);track.hidden=place!==5
 paint();hud();atmos()
 if(place===0){
 play.innerHTML='<div class="intro"><h1>风过旷野</h1><div class="eng">WHERE THE WIND GOES</div>'+btn(save?'resume':'start',save?'继续旅程':'开始旅程','start','<i class="tri"></i>'+(save?'继续旅程':'开始旅程'))+(save?btn('restart','重新开始','restart'):'')+'</div>';return}
 if(place===5){
 play.innerHTML='<div class="where"><strong>'+names[dest]+'</strong><small id="km"></small></div><div class="progress"><div id="meter"></div></div><div class="bottom"><div class="drive"><button data-key="-1" aria-label="向左">←</button><button data-key="1" aria-label="向右">→</button><button data-key="0">刹车</button></div><div class="line">自动前行　← → 转向　空格刹车</div>'+btn('skip','跳过行车')+'</div>';ride(0);return}
 let line=['','天亮了。被子里还留着一点昨晚的热气。','雨越下越大。前面有两条路。','屋里没人。窗台上的茶还温着。',finish?'明天，沿着水边往北开。':'地图上那条蓝线，原来有这么宽。','','电线一直通到天边。'][place]
 if(place===1&&notes.includes('paper')&&!notes.includes('radio'))line='地图背面写着一个频率，93.6。'
 if(place===1&&notes.includes('radio'))line='她说白草坡要下雨。趁天晴，早点走吧。'
 if(place===3&&notes.includes('box'))line='纸片留在了百叶箱里。风把云吹开了。'
 const next=['','推开车门','选择路线','下山','写下今天','','往东开'][place]
 play.innerHTML='<div class="where"><strong>'+names[place]+'</strong><small>'+clock[place]+'</small></div>'+points[place].map(([id,x,y,l])=>'<button class="hot '+(notes.includes(id)?'done':'')+'" style="left:'+x+'%;top:'+y+'%" data-act="'+id+'" aria-label="'+l+'"><i></i><span>'+l+'</span></button>').join('')+'<div class="bottom"><div class="line">'+line+'</div>'+btn('next',finish?'旅程回顾':next,'primary',(finish?'旅程回顾':next)+icon('arrow'))+'</div>'
}
function closePanel(){panel.hidden=true;panel.innerHTML='';stage.classList.remove('open')}
function popup(title,body,actions='',type='talk',canClose=true){
 panel.className=type;stage.classList.add('open');panel.hidden=false
 panel.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+title+'" class="box '+(type==='journal'?'book':'')+'">'+(canClose?btn('close','关闭','round close',icon('close')):'')+'<h2>'+title+'</h2>'+body+(actions?'<div class="actions">'+actions+'</div>':'')+'</div>'
}
function go(n){
 if(locked)return
 locked=true;$('veil').style.opacity=1;closePanel();steer=0;brake=false
 setTimeout(()=>{place=n;remember();render();$('veil').style.opacity=0;locked=false
 if(place===1&&!notes.length)popup('六月二十一日　·　清晨','<p>咚。咚。咚。\n我睁开眼。一根长得过高的草，正一下下敲着车窗。</p>',btn('close','坐起来','primary'))
 },390)
}
function drive(n){dest=n;side=0;travel=0;velocity=0;travelTime=0;go(5)}
function add(id){if(!notes.includes(id)){notes.push(id);chime();remember();render()}}
function journal(){
 popup('旅行手记　/　六月二十一日','<div class="entries">'+(notes.length?notes.map(id=>'<div class="entry"><b>'+stories[id][0]+'</b>'+stories[id][2]+'</div>').join(''):'<p>新的一页。沿途看看，记下今天遇见的事。</p>')+'</div>','','journal')
}
function tuning(){
 popup('手摇收音机','<div class="tune" id="hz"></div><div id="dial"><button class="round" data-act="minus">−</button><input id="frequency" aria-label="调整频率" type="range" min="880" max="1080" step="1" value="'+freq+'"><button class="round" data-act="plus">+</button></div><p id="msg"></p>',btn('listen','仔细听','primary'),'radio')
 $('frequency').oninput=()=>{freq=+$('frequency').value;station()};station()
}
function station(){
 $('frequency').value=freq;$('hz').textContent='FM '+(freq/10).toFixed(1)+' MHz'
 let d=Math.abs(freq-936)
 $('msg').textContent=d===0?'「……这里是南岭……」':d<=4?'有个声音快要浮出来了。':notes.includes('paper')?'地图上写着 93.6 MHz。':'只有沙沙声。地图背面好像写着什么。'
 tone(50+freq%12,.1,.03)
}
function ending(){
 finish=true;remember();render()
 let text=notes.includes('box')?'早上听见的那个声音，也许明天会念到我写下的那场雨。':'我把水位和日期写在纸上，塞进护栏的缝隙里。下一个人走到这里，就知道水在退了。'
 if(!notes.includes('radio')&&notes.includes('box'))text='明天的天气预报里，也许会有我写下的那场雨。'
 if(notes.includes('bench'))text+='\n我在纸上也画了一条鱼。'
 popup('序章终　·　风过旷野','<p>'+text+'\n今晚就睡在这里。明天，沿着水边往北开。</p>',btn('home','回到标题')+btn('journal','翻开手记','primary'))
}

function action(id){
 if(locked)return
 audio()
 if(id==='sound'){muted=!muted;try{localStorage.setItem(key+'mute',muted?'1':'0')}catch{}atmos();hud();return}
 if(id==='full'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(id==='close'){closePanel();return}
 if(id==='home'){go(0);return}
 if(id==='start'){notes=[];freq=908;choice='';finish=false;go(1);return}
 if(id==='restart'){popup('从清晨重新出发？','<p>开始新旅程会替换上一次的手记和进度。</p>',btn('close','取消')+btn('start','重新出发','primary'),'');return}
 if(id==='resume'){notes=[...save.notes];freq=save.freq;choice=save.choice;finish=save.finish;go(save.place);return}
 if(id==='look'){clean=!clean;play.hidden=tools.hidden=clean;return}
 if(id==='menu'){popup('风过旷野','<p>点选画面里的光点，看看沿途有什么。\n按 J 翻阅手记，按 H 隐藏界面，再点一下恢复。行车时用方向键转向，按住空格刹车。</p>',btn('home','回到标题')+btn('close','继续旅程','primary'),'');return}
 if(id==='journal'){journal();return}
 if(id==='radio'&&!notes.includes('radio')){tuning();return}
 if(id==='minus'||id==='plus'){freq=Math.min(1080,Math.max(880,freq+(id==='plus'?1:-1)));station();return}
 if(id==='listen'){
 if(freq!==936){$('msg').textContent=Math.abs(freq-936)<=4?'差一点。试试旁边的微调按钮。':'一阵杂音。翻翻车里的旧地图，也许有线索。';return}
 id='radio'
 }
 if(id==='skip'){go(dest);return}
 if(id==='hill'){choice='hill';drive(3);return}
 if(id==='low'){choice='low';drive(4);return}
 if(id==='next'){
 if(place===1)go(6)
 else if(place===6)drive(2)
 else if(place===2)popup('雨中的岔路','<p>'+(notes.includes('radio')?'广播里那个女人说，过了白草坡要上山。':'山上有座气象站，塔尖在云里若隐若现。')+'\n也可以在这里等雨停，等积水退了，沿河谷直接去浅滩。</p>',btn('low','等雨停，走河谷')+btn('hill','去山上的气象站','primary'))
 else if(place===3)drive(4)
 else ending()
 return
 }
 if(id==='leave'){add('box');popup('六月二十一日　·　白草坡','<p>「十一点半，东边来的大雨。站台没漏水。谢谢你的预报。」\n我在末尾画了一个很小的太阳，把纸压在铅笔下。</p>',btn('close','合上百叶箱','primary'));return}
 if(stories[id]){
 const [title,story,entry]=stories[id]
 if(id==='box'&&!notes.includes(id)){popup(title,'<p>'+story+'</p>',btn('close','暂时离开')+btn('leave','记下白草坡的雨','primary'));return}
 const old=notes.includes(id)
 add(id);popup(title,'<p>'+(id==='box'?entry:story)+'</p>',btn('close',old?'再看看':'收进手记','primary'))
 }
}
stage.addEventListener('click',e=>{
 if(clean){action('look');return}
 const b=e.target.closest('[data-act]')
 if(b)action(b.dataset.act)
 else if(e.target===panel)closePanel()
})
stage.addEventListener('pointerdown',e=>{
 let b=e.target.closest('[data-key]');if(!b)return
 b.setPointerCapture(e.pointerId)
 if(+b.dataset.key)steer=+b.dataset.key;else brake=true
})
function release(e){let k=e.target.dataset.key;if(k==='0')brake=false;else if(k)steer=0}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release)
window.onblur=()=>{steer=0;brake=false}
window.addEventListener('keydown',e=>{
 if(locked||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(clean){action('look');return}
 if(k==='escape'){if(panel.hidden&&place)action('menu');else closePanel();return}
 if(!panel.hidden)return
 if(place===5&&['arrowleft','a','arrowright','d',' '].includes(k)){
 e.preventDefault();if(k===' ')brake=true;else steer=['arrowleft','a'].includes(k)?-1:1;return}
 if(e.repeat)return
 if(k==='f')action('full')
 else if(k==='j'&&place)action('journal')
 else if(k==='h'&&place&&place!==5)action('look')
 else if(!place&&k==='enter'&&e.target===document.body)action(save?'resume':'start')
})
window.addEventListener('keyup',e=>{if(e.key===' ')brake=false;if(['arrowleft','arrowright','a','d'].includes(e.key.toLowerCase()))steer=0})
let lastTime=0,elapsed=0
function frame(ms){
 let dt=Math.min(.055,(ms-lastTime)/1000);lastTime=ms;elapsed+=dt
 let t=elapsed
 if(place===5)ride(dt)
 a.clearRect(0,0,1280,720)
 if(place===2||place===5&&dest===2&&travel>.67){
 let amount=place===2?1:(travel-.67)*3
 a.strokeStyle='#c3e0ff66';a.lineWidth=1.2;a.beginPath()
 for(let j=0;j<430*amount;j++){
 let x=frac(hash(j+8)-t*.17)*1340,y=frac(hash(j*3)+t*(1.15+hash(j)*.82))*760
 a.moveTo(x,y);a.lineTo(x-3,y+12+hash(j+3)*17)
 }
 a.stroke()
 if(place===2)for(let j=0;j<60;j++){
 let age=frac(hash(j)+t*1.5)
 a.beginPath();a.strokeStyle='rgba(209,230,255,'+(.58*(1-age))+')';a.ellipse(490+hash(j*8)*830,508+hash(j+79)*220,age*13,age*2,0,0,Math.PI*2);a.stroke()}
 }else if(place===4){
 for(let i=0;i<125;i++){let y=352+hash(i)*234,x=723+(hash(i*4)-.5)*(y-270)*1.6
 a.fillStyle='rgba(255,230,159,'+(.35+.35*Math.sin(t*2+i))+')';a.fillRect(x+Math.sin(t+i)*7,y,2+hash(i-5)*14,1.8)}
 }else if(place!==5){
 let inside=place===1
 for(let i=0;i<63;i++){
 let x=frac(hash(i+45)+t*(inside?.003:.044)*(.4+hash(i)))*1280,y=(inside?115:340)+hash(i+8)*(inside?556:400)+Math.sin(i+t)*18
 a.fillStyle='rgba(255,245,185,'+(.39+Math.sin(t+i)*.35)+')'
 a.fillRect(x,y,1+hash(i+5)*3,1.6)
 }
 if(!inside){
 for(let i=0;i<6;i++){
 let x=frac(t*.019+.48)*1550-120-i*18,y=238+Math.sin(t*.35+i*.32)*15+Math.abs(i-2)*8
 let f=Math.sin(t*4+i*.9)*3-1
 a.lineWidth=1.8;a.strokeStyle='#182d48db';a.beginPath();a.moveTo(x-5,y+f);a.lineTo(x,y);a.lineTo(x+5,y+f);a.stroke()
 }}
 }
 requestAnimationFrame(frame)
}
Promise.all([$('main').decode(),$('map').decode()]).then(()=>{render();requestAnimationFrame(frame)})
