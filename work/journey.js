let place=0,locked=false,clean=false,elapsed=0,save=null,s={},last=0,autosave=true
const key='wind-road-v02'
try{save=JSON.parse(localStorage.getItem(key));muted=localStorage.getItem(key+'muted')==='1'}catch{autosave=false}
function remember(){
 if(!place)return
 save={...s,place};try{localStorage.setItem(key,JSON.stringify(save))}catch{autosave=false}
}
const names=['','西原 · 清晨','','','沉水公路','','七号公路','白草坡加油站','旧维修间','南岭中继塔','湖边 · 入夜']
const hints={
 1:'清晨五点，贴在后窗上的塑料布又被吹开了。',6:'七号公路。地图上，顺着这条路一直往东就是家。',
 7:'屋檐下停着两只燕子。修车铺的门还开着。',8:'以前在家里的修车铺，爸爸总让我先量两遍。',
 9:'旧桥沉在水里。远处还有几栋楼露着屋顶。',4:'白线一直伸进了水里。桥已经看不见了。',
 10:'今晚在湖边过夜。'
}
function points(){
 return {
 1:[['tuned',10,58,'收音机'],['sky',55,39,'车窗'],['paper',78,77,'旧图册']],
 6:[['grass',22,72,'草浪'],['window',73,67,'破损后窗']],
 7:[['pump',42,61,'油泵'],['garage',82,56,'进入维修间']],
 8:[['glass',28,53,'侧窗玻璃'],['tape',60,72,'密封胶带'],['tools',83,73,'旧工具']],
 9:[['mark',40,57,'观察旧桥'],['send',91,34,'中继塔']],
 4:[['mark',73,60,'观察水位'],['send',25,70,'路边留言']],
 10:[['bed',25,47,s.fixed?'新车窗':'塑料布'],['lamp',71,40,'营灯'],['atlas',56,76,'图册']]
 }[place]||[]
}
const talk=(title,t,acts=btn('close','收起','primary'),type='talk',can=true)=>popup(title,'<p>'+t+'</p>',acts,type,can)
function paint(){
 const wide=place===0||place===6
 if(wide)bg.drawImage($('main'),0,0,1600,900)
 else if(place!==5){
 let im=place>6?$('extra'):$('map'),k=({1:0,4:3,7:0,8:1,9:3,10:2})[place],w=im.width/2,h=im.height/2
 bg.drawImage(im,k%2*w+2,Math.floor(k/2)*h+2,w-4,h-4,0,0,1600,900)}
}
function hud(){
 tools.innerHTML=(place&&place!==5?tool('look','只看风景 · H','eye'):'')+(place?tool('atlas','公路图册 · M','book'):'')+tool('sound',muted?'打开声音':'静音',muted?'off':'on')+(document.fullscreenEnabled?tool('full','全屏 · F','full'):'')+(place?tool('menu','菜单 · Esc','menu'):'')
}
function render(){
 stage.classList.toggle('home',!place);stage.classList.toggle('driving',place===5)
 track.hidden=place!==5;paint();hud();atmos()
 if(!place){
 play.innerHTML='<div class="intro"><h1>风过旷野</h1><div class="eng">WHERE THE WIND GOES</div>'+btn(save?'resume':'start',save?'继续旅程':'开始旅程','start','<i class="tri"></i>'+(save?'继续旅程':'开始旅程'))+(save?btn('restart','重新开始','restart'):'')+'</div><div class="footnote">第一场雨　/　0.2.0</div>';return}
 if(place===5){
 play.innerHTML='<div class="dash"><span id="nav"></span><span id="speed"></span></div><div class="bottom"><div class="wheel"><button data-key="left">←</button><button data-key="right">→</button><button data-key="gas">加速</button><button data-key="brake">刹车</button></div><div class="wheel">'+btn('park',parked?'继续行驶':'靠边停下')+btn('wipe',wipe?'雨刷 · 开':'雨刷 · 关')+'</div></div><div class="quick" id="how">巡航中　← → 转向　↑ 加速　空格刹车　M 图册</div>'
 ride(0);return}
 let line=hints[place],next=({1:'推开车门',6:'启动车辆',7:'回到公路',8:'回到站外',9:'去湖边扎营',4:'去湖边扎营',10:s.finished?'重读这一夜':'熄灯休息'})[place]
 if(place===8&&s.glass&&s.tape&&!s.fixed){line='尺寸合适，密封胶带也找到了。';next='修好后窗'}
 if(place===8&&s.fixed)line='玻璃严丝合缝。第一次，靠我自己修好了车。'
 if(place===7&&s.fixed)line='雨点打在新玻璃上。今晚床铺能保持干燥了。'
 if(place===10)line=s.fixed?'雨留在了窗外。终于可以把床铺开了。':'后座又湿了。今晚就把驾驶座往后放一点吧。'
 if((place===9||place===4)&&s.marked)line=s.sent?'有人会看到今天的记录。':'旧桥已经划掉。或许还可以给后来的人留个信。'
 let hot=points().map(([id,x,y,l])=>'<button class="hot '+(s[id]||id==='mark'&&s.marked||id==='send'&&s.sent?'done':'')+'" style="left:'+x+'%;top:'+y+'%" data-act="'+id+'" aria-label="'+l+'"><i></i><span>'+l+'</span></button>').join('')
 play.innerHTML=(place===10&&!s.fixed?'<div class="fray"></div>':'')+'<div class="where"><strong>'+names[place]+'</strong><small>'+(['','05:42','','','18:47','','06:10','10:15','10:28','17:50','19:32'][place])+'</small></div>'+hot+'<div class="bottom"><div class="line">'+line+'</div>'+btn('next',next,'primary',next+icon('arrow'))+'</div>'
}
function go(n){
 if(locked)return
 locked=true;closePanel();$('veil').style.opacity=1;resetKeys();speed=0;parked=false
 setTimeout(()=>{place=n;locked=false;remember();render();$('veil').style.opacity=0
 if(n===1&&!s.awake){s.awake=true;remember();talk('大停电后的第三个夏天','一阵风把我吹醒了。\n图册里夹着家门口的照片。只要旧桥还在，今晚就能到家。',btn('close','坐起来','primary'))}
 if(n===5)checkStop()
 },400)
}
function stationChoice(){
 talk('白草坡　·　路边有间维修铺','右边那座红顶棚下，好像有一扇和车身同色的旧车窗。\n云已经压下来了。现在停靠，还是趁雨没下大再赶一段路？',btn('pass','继续赶路')+btn('stop','驶入加油站','primary'),'talk',false)
}
function forkChoice(){
 talk('河谷岔路','远处的桥头看不清了。'+(s.tuned?'广播里提到的中继塔就在山上。':'山上有一座红白相间的铁塔。')+'\n沿河可以直接看水位，上山可以把整座镇子看清。',btn('river','沿河去旧桥')+btn('hill','上山找中继塔','primary'),'talk',false)
}
function checkStop(){
 if(place!==5)return
 if(s.d>=362&&!s.passed&&!s.visited)stationChoice()
 else if(s.d>=715&&!s.branch)forkChoice()
}
function note(id,title,words){
 if(!s[id])chime()
 s[id]=true;remember();render();talk(title,words)
}
function end(){
 s.finished=true;remember();render()
 let response=s.sent?(s.branch==='hill'?'收音机响了一声。「收到，七号公路旧桥中断。多谢。我们在北岸等天亮。」':'我在护栏上系了条红布，把水位和日期留在背面。'):s.marked?'旧桥上那一道新画的铅笔线还很黑。':'回家的那条线，到了水边就断了。'
 talk('第一夜　·　北岸',response+'\n'+(s.fixed?'我在干燥的毯子里翻了个身。雨声听起来很远。':'我把湿了的被角拧干，靠在驾驶座上。明天得找家修车铺。')+'\n我又翻了一页。往北，还有一条没走过的路。',btn('home','回到标题')+btn('atlas','翻开图册','primary'))
}
function act(id){
 if(locked)return
 audio()
 switch(id){
 case 'sound':muted=!muted;try{localStorage.setItem(key+'muted',muted?'1':'0')}catch{}atmos();hud();break
 case 'full':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});break
 case 'close':closePanel();checkStop();break
 case 'home':remember();go(0);break
 case 'restart':talk('重新出发？','新旅程会替换这一页的路线和修车进度。',btn('close','取消')+btn('start','从清晨开始','primary'),'reading');break
 case 'start':s={d:0,branch:''};side=0;go(1);break
 case 'resume':s={...save};go(s.place);break
 case 'look':clean=!clean;play.hidden=tools.hidden=clean;break
 case 'menu':talk('第一场雨','M 翻开图册，H 收起场景标记，F 全屏。\n行车时方向键转向，↑ 加速，空格刹车，P 停车，W 控制雨刷。\n'+(autosave?'沿途自动保存在本浏览器中。':'当前浏览器未开放存储，关闭后进度会丢失。'),btn('home','回到标题')+btn('close','继续旅程','primary'),'reading');break
 case 'atlas':atlas();break
 case 'paper':s.paper=true;atlas();break
 case 'park':parked=!parked;render();break
 case 'wipe':wipe=!wipe;render();break
 case 'stop':s.visited=true;go(7);break
 case 'pass':s.passed=true;closePanel();remember();break
 case 'hill':case 'river':s.branch=id;closePanel();remember();chime();break
 case 'garage':go(8);break
 case 'tuned':note(id,'93.6 MHz　·　南岭','「……昨夜河水又涨了。经过旧桥的朋友，请帮忙核实一下桥面。如果听得见，南岭中继塔还可以用。」\n我把那一小段话又听了一遍。');break
 case 'sky':note(id,'盛夏','六月的第一场雪才化了三天。今天草尖上，全是水。');break
 case 'grass':note(id,'风从西边来','草叶一片一片地翻成银白色。我伸出手，等风跑到这里。');break
 case 'window':note(id,'右后窗　·　维修笔记','上次冰雹把右后侧窗砸了个洞。塑料布撑不了多久。\n我在手心写下两样东西，整块带框侧窗，还有一卷防水密封胶带。');break
 case 'pump':note(id,'停在了 17.4 升','油泵早就空了。找零的铁盒里，一只小鸟用褪色的收据做了窝。');break
 case 'glass':note(id,'带框侧窗','卷尺拉到最后一格。宽度、高度、孔位，和我那辆车一模一样。'+(s.fixed?'旧框已经拆下来了。':'我把窗框搬到了车旁。'));break
 case 'tape':note(id,'密封胶带','揭开最外面那一层，里面还很黏。够沿着窗框贴一整圈了。');break
 case 'tools':note(id,'扳手上的刻字','都是些常见工具。我在机械系上了两年课，拆车窗倒是在家里学会的。');break
 case 'repair':s.fixed=true;remember();render();chime();talk('后窗装好了','我把旧框收在墙角，沿新窗的边缘压了一圈胶带。\n第一滴雨落下来，顺着玻璃的外侧滑了下去。',btn('close','把工具放回原处','primary'));break
 case 'mark':note('marked','在图上划掉旧桥','桥头只剩两根灯柱。北岸的公路还在水面上。\n我把图册摊在膝盖上，给旧桥画了一道短短的斜线。');break
 case 'send':if(!s.marked)talk('还需要确认路况','先亲眼看看旧桥那边的水位，再决定留什么消息。');else note('sent',place===9?'送出路况':'留下路标',place===9?'按住发话键，我念出了地图上的路名和今天的日期。\n「旧桥已经淹没，往北绕行。」\n那头只有一片沙沙声。':'我在护栏内侧写下日期、水位和绕行方向，又系了一条红布。');break
 case 'bed':note(id,'睡前',s.fixed?'手指贴上玻璃，凉凉的。今晚床铺终于没有潮气了。':'胶布又松了。风一吹，塑料布就在耳边响。');break
 case 'lamp':note(id,'一盏小灯','灯光照到对岸时只剩一个小点。要是有人看见，会知道这里也有人。');break
 case 'next':
 if(place===8&&s.glass&&s.tape&&!s.fixed)talk('右后侧窗　·　改装','带框玻璃和密封胶带都齐了。装好它，后座就能重新铺床。',btn('close','再看看')+btn('repair','安装侧窗','primary'))
 else if(place===10)end()
 else go(({1:6,6:5,7:5,8:7,9:10,4:10})[place]);break
 }
}
function resetKeys(){steer=0;gas=false;brake=false}
function keyHold(k,on){
 if(k==='left'||k==='right')steer=on?(k==='left'?-1:1):0
 if(k==='gas')gas=on
 if(k==='brake')brake=on
}
stage.addEventListener('click',e=>{
 if(clean){act('look');return}
 let b=e.target.closest('[data-act]');if(b)act(b.dataset.act)
 else if(e.target===panel&&panel.querySelector('.close'))act('close')
})
stage.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-key]');if(b){b.setPointerCapture(e.pointerId);keyHold(b.dataset.key,true)}})
for(let event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>keyHold(e.target.dataset.key,false))
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',' ':'brake',ArrowDown:'brake'}
window.onblur=resetKeys
window.onkeydown=e=>{
 if(locked||e.ctrlKey||e.metaKey||e.altKey)return
 if(clean){act('look');return}
 const k=e.key.toLowerCase()
 if(!panel.hidden){if((k==='escape'||k==='m'&&$('chart'))&&panel.querySelector('.close'))act('close');return}
 if(place===5&&keys[e.key]){e.preventDefault();keyHold(keys[e.key],true);return}
 if(e.repeat)return
 if(k==='f')act('full')
 if(!place)return
 if(k==='m'||k==='j')act('atlas')
 if(k==='escape')act('menu')
 if(k==='h'&&place!==5)act('look')
 if(k==='w'&&place===5)act('wipe')
 if(k==='p'&&place===5)act('park')
}
window.onkeyup=e=>keyHold(keys[e.key],false)
let driveStart=0
function frame(ms){
 let dt=Math.min(.09,(ms-last)/1000);last=ms;elapsed+=dt
 let t=elapsed
 a.clearRect(0,0,1280,720)
 if(place===5){
 if(panel.hidden&&!locked)ride(dt)
 if($('how'))$('how').hidden=!parked&&s.d>75
 if(parked&&$('how'))$('how').textContent='已靠边　·　按 P 继续行驶'
 }else if(place===10||place===7){
 let inside=place===10
 if(inside){a.save();a.beginPath();a.moveTo(132,46);a.lineTo(785,142);a.lineTo(729,448);a.lineTo(76,410);a.clip()}
 for(let i=0;i<(inside?170:70);i++){
 let x=hash(i*9)*1280,y=(hash(i+43)*720+t*(inside?10+hash(i)*40:470))%720
 a.strokeStyle=inside?'#dbeaff77':'#ddeaff99';a.lineWidth=inside?2.5:1;a.beginPath();a.moveTo(x,y);a.lineTo(x-(inside?.3:4),y+(inside?5:17));a.stroke()}
 if(inside)a.restore()
 }else{
 for(let i=0;i<60;i++){
 let x=((hash(77+i)+t*(place===1?.004:.029)*(.4+hash(i)))%1)*1280,y=268+hash(i+8)*460+Math.sin(i+t)*19
 a.fillStyle='rgba(255,245,185,'+(.39+Math.sin(t+i)*.35)+')';a.fillRect(x,y,1+hash(i+5)*3,1.6)
 }
 }
 requestAnimationFrame(frame)
}
Promise.all(['main','map','extra','cockpit'].map(k=>$(k).decode())).then(()=>{prepare();render();requestAnimationFrame(frame)}).catch(()=>{play.innerHTML='<div class="bottom">画面未载入。请下载完整文件，用 Chrome 或 Edge 打开。</div>'})
