/* Chapter one: route choice and paper atlas, world coordinates in metres. */
const junction=300,endRoad=438
let leg=0,branch='',discovered={west:true},notes={},routeSample=false,routeSites={}
const routeStops=[181,junction,endRoad]
function nextStop(){return routeStops[leg]||endRoad}
function stopName(){return leg===0?'白草坡':leg===1?'风口岔路':branch==='north'?'旧风塔':'水文站'}
function locatedName(){return d<12?'西原':d<166?'七号公路':d<195?'白草坡':d<288?'风口原野':d<315?'风口岔路':branch==='north'?'风塔支路':'水文支路'}
function branchX(t,b=branch){return (b==='north'?-1:1)*31*ease((t-junction)/98)}
function pathAim(t){
 if(leg===0)return mix(route(t)+lane,7.05,ease((t-143)/34))
 if(leg===1)return mix(7.05,route(t)+lane,ease((t-181)/23))
 return branchX(t)+lane*(1-ease((t-420)/18))
}
function atStop(){return d>=nextStop()-.16&&speed<.3}
function routeArrival(){
 if(leg===0){seen=true;discovered.white=true;say('到了白草坡。维修间里可以回收材料；图册已经添上了下一个路口。',6)}
 else if(leg===1){discovered.fork=true;say('两条旧路。打开图册，选择风塔支路或水文支路。',7)}
 else {discovered[branch]=true;say(branch==='north'?'风塔还站着。棚内也许留有前人的记录。':'水位刻痕还在。到测站看看以前的水线。',7)}
 saveCamp();buttons()
}
function departNext(b=''){
 if(campSample||!atStop()||busy||transfer||mode==='walk'||leg>=2)return false
 if(leg===1&&!['north','water'].includes(b))return false
 if(leg===0){discovered.white=true;leg=1}else{discovered.fork=true;branch=b;leg=2}
 lane=0;stopped=false;cruise=true;keys={};if(mode==='rear')seat();buttons()
 say(leg===1?'离开白草坡。沿路找风口的旧路牌。':branch==='north'?'沿西侧支路前往旧风塔。':'沿东侧支路前往水文站。',5)
 saveCamp();return true
}
function routeButton(){
 if(!campSample&&atStop()&&leg<2&&(mode==='drive'||mode==='rear'))return '<button id="nextLeg">'+(leg===0?'继续旅程':'选择支路')+'</button>'
 return ''
}
function bindRouteButton(){if($('nextLeg'))$('nextLeg').onclick=()=>{if(leg===0)departNext();else popup(true)}}
function siteAction(dist){
 if(leg<2||!atStop()||!branch||notes[branch])return false
 const p=branch==='north'?[-43,-446]:[43,-446]
 if(dist(...p)>2.15)return false
 action('E　查看'+(branch==='north'?'巡检记录':'水位记录'),()=>{
  notes[branch]=true
  if(branch==='north'){say('最后一页：停电后第七次巡检。风向改变得太快，明天先别上坡。',8)}
  else{say('墙上的水位线比旧图高了两米。北侧便道已被洪水冲断。',8)}
  saveCamp()
 });return true
}
function atlasMarkup(){
 let known=!!discovered.white,fork=!!discovered.fork,north=!!discovered.north,water=!!discovered.water
 let u=clamp(d/181),v=clamp((d-181)/119),w=clamp((d-300)/138)
 let playerY=d<181?216-66*u:d<300?150-57*v:93-59*w,playerX=d<300?150:150+(branch==='north'?-84:84)*w
 let trace=d<181?'M150 216L150 '+playerY:d<300?'M150 216L150 150L150 '+playerY:'M150 216L150 150L150 93L'+playerX+' '+playerY
 let line=(path,on,show)=>'<path d="'+path+'" stroke="'+(on?'#9c4d33':show?'#758476':'#a9ab91')+'" stroke-width="'+(on?3.7:2)+'" fill="none" stroke-linecap="round" '+(on?'':'stroke-dasharray="5 5"')+'/>'
 let dot=(x,y,name,on,show)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(on?5:4)+'" fill="'+(on?'#a84f37':'#e6ddbc')+'" stroke="#686d5c"/><text x="'+x+'" y="'+(y-10)+'" text-anchor="middle" fill="#293f3c" font-size="12">'+(show?name:'?')+'</text>'
 return '<div class="atlasPaper"><div class="atlasTitle">七号公路 · 第一页 <small>旧路网 / 实地记录</small></div><svg viewBox="0 0 300 245" role="img" aria-label="旅程图册，虚线表示未走过的道路"><defs><pattern id="paperGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#b7bea3" stroke-opacity=".45" stroke-width=".7"/></pattern></defs><rect x="0" y="0" width="300" height="245" fill="url(#paperGrid)"/><g fill="none" stroke="#98a58c" opacity=".65"><path d="M8 44Q49 19 91 43T139 70 M4 56Q47 32 88 53T132 81 M210 170Q250 137 296 158 M210 184Q250 148 299 171 M209 197Q250 162 299 184"/><path d="M248 0q-28 34 10 67t-10 60" stroke="#7697a1" stroke-width="4" opacity=".65"/></g>'+line('M150 216L150 150',known,true)+line('M150 150L150 93',fork,known)+line('M150 93Q99 66 66 34',north,fork)+line('M150 93Q201 66 234 34',water,fork)+line(trace,true,true)+dot(150,216,'西原',true,true)+dot(150,150,'白草坡',known,true)+dot(150,93,'风口岔路',fork,known)+dot(66,34,'旧风塔',north,fork)+dot(234,34,'水文站',water,fork)+'<circle cx="'+playerX+'" cy="'+playerY+'" r="7" stroke="#fbf0c9" stroke-width="2" fill="#a84f37"/><text x="16" y="232" font-size="10" fill="#5a6458">● 实地确认　┄ 未走过</text></svg><div class="atlasNote">'+(campSample?'营地练习不写入正式图册。':notes.north?'记录：风向异常，旧塔巡检已中断。':notes.water?'记录：水位上涨，北侧便道被冲断。':fork?'岔路口旧路牌仍能辨认两条支路。':known?'白草坡维修间仍可避雨。前方有旧路口。':'从西原出发，先前往白草坡维修。')+'</div></div>'
}
function renderAtlas(){
 $('atlasView').innerHTML=atlasMarkup();$('atlasView').hidden=false
 let controls=$('routeChoices');controls.hidden=!(atStop()&&leg<2&&!campSample&&mode!=='walk'&&!busy&&!transfer)
 controls.innerHTML=leg===0?'<button id="goFork">继续至风口岔路</button>':'<button id="goNorth">西支 · 旧风塔</button><button id="goWater">东支 · 水文站</button>'
 if(controls.hidden)return
 if(leg===0)$('goFork').onclick=()=>{$('dialog').close();departNext()}
 else for(let [id,b] of [['goNorth','north'],['goWater','water']])$(id).onclick=()=>{$('dialog').close();departNext(b)}
}
function hideAtlas(){$('atlasView').hidden=true;$('routeChoices').hidden=true}

function sampleRoute(){
 routeSample=true;begin();d=junction;leg=1;wagon.position.set(0,.012,-d);wagon.rotation.y=0;seen=true;stopped=true;clock=7;weatherAge=0;discovered={west:true,white:true,fork:true};fixed=complete=filmFound=tapeFound=true;spare.visible=tape.visible=false;broken.visible=false;repaired.visible=true;film.scale.z=1;film.position.z=0;repairRoll.visible=false;for(let g of seal)g.visible=true;mode='drive';head=tilt=0;transfer=null;buttons();monitor(0);camera();popup(true)
}
$('sampleRoute').onclick=sampleRoute
