/* The workshop as a double page of her notebook: the real car, drawn. The game's own workshop does the work (drive3/workshop.js); this file
   changes how it is shown: the picture goes through the pencil-and-wash finish on paper, the panel is a list with a drawing for every piece. */
const SP_I={bed:'M4 34V14M4 27H60V34M4 22H20Q22 16 14 16H4M22 22H58Q60 22 60 27M8 34V38M56 34V38',locker:'M10 8H54V40H10ZM10 24H54M27 16H37M27 32H37',lamp:'M32 4V12M20 12H44L52 26H12ZM24 32L20 40M32 32V42M40 32L44 40',battery:'M8 14H56V40H8ZM16 14V8H24V14M40 14V8H48V14M17 27H27M37 27H47M42 22V32',heater:'M8 8H56V38H8ZM14 38V42M50 38V42M34 23a9 9 0 1 1-18 0a9 9 0 1 1 18 0M25 14V32M16 23H34M42 15H50M42 22H50M42 29H50',water:'M18 14H46V40H18ZM26 14V8H38V14M18 26Q25 22 32 26T46 26M8 6L16 12M56 6L48 12',snork:'M20 44V14Q20 6 30 6H40V14H30Q28 14 28 18V44ZM14 34H34M42 18Q46 24 42 24Q38 24 42 18'}
const SP_N={bed:'床',lamp:'灯',locker:'柜子',battery:'电源',heater:'暖风机',water:'接雨水',snork:'高位进气管'},SP_ON={}
const spIcon=(id,c='')=>'<svg class="spi '+c+'" viewBox="0 0 64 48" aria-hidden="true"><path d="'+SP_I[id]+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>'
{const i0=shopInit;shopInit=function(){const f=!shopScene;i0();if(!f||!shopScene)return
 for(const o of shopScene.children)if((o.isMesh||o.isLineSegments)&&o!==shopMarker&&o!==shopGhost){o.visible=false;o.userData.sp=1}
 shopScene.background=new T.Color(0xf0e6d0);shopScene.fog=null;const s=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.30,color:0x3a4058}));s.rotation.x=-PI/2;s.position.y=-.03;s.material.depthWrite=false;s.receiveShadow=true;shopScene.add(s)}}
// the same brush as outside, turned to its drawing half
{const p0=shopPrint;shopPrint=function(){if(!SK.ok||!SK.mat||!niOn())return p0()
 const s=renderer.getDrawingBufferSize(new T.Vector2()),z=min(1,(touch?1500:1900)*SK.scale/max(s.x,s.y)),w=Math.round(s.x*z),h=Math.round(s.y*z),U=SK.mat.uniforms;if(printTarget.width!==w||printTarget.height!==h){printTarget.setSize(w,h);format.set(1/w,1/h)}
 const keep=['nb','nz','nw','k'].map(n=>[n,U[n].value]),bg=shopScene.background;shopScene.background=SP_ON.bg??=new T.Color(0xfffaf0)
 renderer.setRenderTarget(printTarget);renderer.render(shopScene,shopCam);U.t.value=printTarget.texture;U.z.value=printTarget.depthTexture;U.px.value.set(1/w,1/h);U.nb.value=.80;U.nz.value=0;U.nw.value=3;U.fa.value.set(0,0,0,0);U.fb.value.set(0,0,0,0);U.k.value=max(.8,h/900)
 renderer.setRenderTarget(null);renderer.render(SK.scene,SK.cam);for(const [n,v] of keep)U[n].value=v;shopScene.background=bg}}
const spReady=id=>id==='snork'?NI.snork===1:!!stash[id]&&!built[id]&&(!isUtility(id)||utilityReady(id)),spDone=id=>id==='snork'?NI.snork===2:!!built[id]
{const u0=shopUI;shopUI=function(){u0();if(!niOn())return
 $('workshop').classList.add('sp');document.querySelector('.shopHeader h2').textContent='先弄这几样';document.querySelector('.shopHeader small').textContent='07 号车　改';$('shopExit').textContent='合上本子'
 for(const [i,t] of Object.entries({'shopView-cabin':'车厢','shopView-whole':'全车','shopView-cut':'装在哪','shopView-side':'侧面','shopView-top':'从上看','shopView-explode':'拆开看'}))$(i).textContent=t;$('shopCut').textContent=shopCut?'盖上车壳':'揭开车壳'
 let b=document.getElementById('spList');if(!b){b=document.createElement('div');b.id='spList';document.querySelector('.shopPanel').prepend(b)}
 const ids=['bed','lamp','battery','heater','water','locker',...(NI.snork?['snork']:[])],cur=['parts','systems'].includes(shopTab)?shopId:'',sig=ids.map(id=>[spDone(id),spReady(id),!!stash[id]]).join()+cur+shopTab+!!shopJob;if(sig!==SP_ON.sig){SP_ON.sig=sig;b.innerHTML=''
  for(const id of ids){const e=document.createElement('button'),done=spDone(id),rdy=spReady(id),half=!done&&!rdy&&stash[id];e.type='button';e.className='spRow'+(done?' done':rdy?' ready':'')+(id===cur?' on':'');e.disabled=!!shopJob
   e.innerHTML='<i>'+(done?'<svg viewBox="0 0 24 24"><path d="M3 13L9 20L22 3" fill="none" stroke="#c9433c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')+'</i>'+spIcon(id)+'<b>'+SP_N[id]+'</b><small></small>';e.lastChild.textContent=done?'装好了':rdy?'可以装了':half?(id==='heater'&&built.bed?'先装电源':'先装床'):'缺 '+{bed:'木板、旧毯',lamp:'旧灯',battery:'电瓶',heater:'风机',water:'水罐',locker:'旧箱子'}[id]
   e.onclick=()=>{if(id==='snork'){if(NI.snork===1){closeWorkshop();goSnorkStart()}return}shopTab=isUtility(id)?'systems':'parts';SP_ON.sig='';shopSelect(id,'cut')};b.append(e)}
  const n=document.createElement('p');n.className='spMore';n.innerHTML='<i></i>？　<span>想到什么，再往上加</span>';b.append(n);const g=document.createElement('button');g.type='button';g.className='spBag';g.textContent='翻翻储物格';g.onclick=openCargo;b.append(g)}
 const p=plans.find(p=>p.id===shopId);if(p&&cur){$('shopPart').textContent=SP_N[p.id];$('shopInstall').textContent=built[p.id]?'装好了':spReady(p.id)?'动手装':'还装不了'}}}
