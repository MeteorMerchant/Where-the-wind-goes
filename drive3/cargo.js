/* One ownership source (supplies/stash); cargo stores placement only.
   Invalid legacy layouts are repacked without deleting any owned item. */
let cargo={},cargoSelection=null,cargoRotation=null,cargoNotice=''
const cargoSpecs={fuel:{w:2,h:3,tint:'#a96646'},parts:{w:2,h:2,tint:'#69818c'},meal:{w:1,h:2,tint:'#b79c68'},wrap:{w:2,h:2,tint:'#a38c70'},radio:{w:2,h:1,tint:'#7c9583'}}
function cargoOwned(){return [...supplyPlans.filter(p=>supplies[p.id]).map(p=>p.id),...plans.filter(p=>stash[p.id]&&!built[p.id]).map(p=>'kit-'+p.id),'radio']}
function cargoSpec(id){return cargoSpecs[id]||{w:id==='kit-bed'?3:2,h:2,tint:'#899075'}}
function cargoName(id){return id==='radio'?'应急/FM 接收机':id.startsWith('kit-')?(plans.find(p=>p.id===id.slice(4))?.material||'设施材料'):supplyPlans.find(p=>p.id===id)?.name||id}
function cargoSize(id,r=false){const s=cargoSpec(id);return r?{w:s.h,h:s.w}:{w:s.w,h:s.h}}
function cargoDimensions(box){return box==='bag'?{w:4,h:3}:{w:6,h:built.locker?8:5}}
function cleanCargo(v={}){const out={};if(!v||typeof v!=='object')return out;for(const [id,p] of Object.entries(v))if(p&&['bag','car'].includes(p.box)&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0)out[id]={box:p.box,x:p.x,y:p.y,r:!!p.r};return out}
function cargoFits(id,box,x,y,r=false,layout=cargo){
 const d=cargoDimensions(box),s=cargoSize(id,r);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+s.w>d.w||y+s.h>d.h)return false
 for(const [k,p] of Object.entries(layout)){if(k===id||p.box!==box)continue;const b=cargoSize(k,p.r);if(x<p.x+b.w&&x+s.w>p.x&&y<p.y+b.h&&y+s.h>p.y)return false}return true
}
function cargoFind(id,box,r=false,layout=cargo){const d=cargoDimensions(box);for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++)if(cargoFits(id,box,x,y,r,layout))return {box,x,y,r};return null}
function cargoSync(){
 const owned=cargoOwned(),old=cargo;cargo={}
 for(const id of owned){const p=old[id];if(p&&cargoFits(id,p.box,p.x,p.y,p.r))cargo[id]={...p}}
 for(const id of owned)if(!cargo[id]){const preferred=id==='radio'||id.startsWith('kit-')?'car':'bag';cargo[id]=cargoFind(id,preferred)||cargoFind(id,preferred,true)||cargoFind(id,'car')||cargoFind(id,'car',true)||{box:'overflow',x:0,y:0,r:false}}
}
function cargoCanCollect(id){cargoSync();return !!(cargoFind(id,'bag')||cargoFind(id,'bag',true))}
function cargoCarReach(){return mode!=='walk'||walkPos.distanceTo(wagon.position)<4}
function cargoMove(id,box,x,y,r=false){
 cargoSync();if(!cargoOwned().includes(id)||id==='radio'||(box==='car'||cargo[id].box==='car')&&!cargoCarReach())return false
 if(!cargoFits(id,box,x,y,r))return false;cargo[id]={box,x,y,r};cargoNotice='已放好 '+cargoName(id);saveCamp();return true
}
function cargoTransfer(id){cargoSync();if(!cargo[id]||id==='radio'||!cargoCarReach())return false;const box=cargo[id].box==='bag'?'car':'bag',p=cargoFind(id,box,cargo[id].r)||cargoFind(id,box,!cargo[id].r);return !!p&&cargoMove(id,box,p.x,p.y,p.r)}
function cargoIcon(id){
 const s=id.startsWith('kit-')?'M8 12h34v24H8z M8 18h34 M17 12V8h16v4 M22 18v18':id==='fuel'?'M15 13h22v29H15z M18 13V7h14v6 M23 19l10 16 M33 19L23 35 M34 7l6 3':id==='parts'?'M12 10l9 9 8-8 7 2-2 8-7 2-8 9-4-4 8-9-7-7z':id==='meal'?'M17 12q10-7 20 0v27q-10 7-20 0z M17 15q10 7 20 0 M20 24h14 M21 30h12':id==='radio'?'M6 17h39v23H6z M10 22h22v8H10z M36 26h5 M37 34h5 M12 17L29 6':'M10 17h31v21H10z M10 21h31 M15 14v27 M35 14v27';return '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="'+s+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>'
}
function cargoRender(){
 cargoSync();const root=$('cargoContainers');root.replaceChildren()
 for(const box of ['bag','car']){
  const d=cargoDimensions(box),section=document.createElement('section'),h=document.createElement('h3');h.textContent=(box==='bag'?'随身袋':'车载'+(built.locker?'储物柜':'固定箱'))+' / '+d.w+'×'+d.h+(box==='car'&&!cargoCarReach()?' · 回车边整理':'');section.append(h)
  const grid=document.createElement('div');grid.className='cargoGrid';grid.style.gridTemplateColumns='repeat('+d.w+',1fr)';grid.style.gridTemplateRows='repeat('+d.h+',1fr)';grid.style.aspectRatio=d.w+'/'+d.h
  for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
   const cell=document.createElement('button');cell.className='cargoCell';cell.style.gridColumn=x+1;cell.style.gridRow=y+1;cell.setAttribute?.('aria-label',(box==='bag'?'随身袋':'车载箱')+'空格 '+(x+1)+','+(y+1));
   cell.onclick=()=>{if(!cargoSelection)return;if(!cargoMove(cargoSelection,box,x,y,cargoRotation??cargo[cargoSelection]?.r))cargoNotice='此处放不下，或需要回到车边。';else cargoRotation=null;cargoRender()}
   cell.addEventListener('dragover',e=>e.preventDefault());cell.addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(cargoOwned().includes(id)){cargoSelection=id;if(!cargoMove(id,box,x,y,cargo[id]?.r))cargoNotice='物件重叠或超出边界';cargoRender()}});grid.append(cell)
  }
  for(const [id,p] of Object.entries(cargo))if(p.box===box){
   const s=cargoSize(id,p.r),b=document.createElement('button');b.className='cargoItem'+(cargoSelection===id?' selected':'');b.style.gridColumn=(p.x+1)+' / span '+s.w;b.style.gridRow=(p.y+1)+' / span '+s.h;b.style.backgroundColor=cargoSpec(id).tint;b.innerHTML=cargoIcon(id);const name=document.createElement('span');name.textContent=cargoName(id);b.append(name);b.title=cargoName(id)+' '+s.w+'×'+s.h;b.draggable=id!=='radio';b.setAttribute?.('aria-label',b.title);b.onclick=()=>{cargoSelection=id;cargoRotation=null;cargoNotice='';cargoRender()};b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',id);cargoSelection=id});grid.append(b)
  }section.append(grid);root.append(section)
 }
 const over=Object.entries(cargo).filter(([,p])=>p.box==='overflow');if(over.length){const n=document.createElement('p');n.textContent='待整理物资（已保留）：'+over.map(([id])=>cargoName(id)).join('、');root.append(n)}
 const id=cargoSelection,p=cargo[id],s=id?cargoSize(id,cargoRotation??p?.r):null
 $('cargoDetails').textContent=id?cargoName(id)+' · '+s.w+'×'+s.h+' 格'+(id==='radio'?' · 开局已装在仪表台，可直接打开 FM':id.startsWith('kit-')?' · 改装用材料': ' · '+(supplyPlans.find(p=>p.id===id)?.detail||'')):'长物件占用多个格位；随身袋和车载空间分别计算。'
 $('cargoHint').textContent=cargoNotice||'点物件，再点空格放置；可旋转、拖放或转移。'
 $('cargoRotate').disabled=!p||id==='radio';$('cargoTransfer').disabled=!p||id==='radio'||!cargoCarReach();$('cargoUse').disabled=!p||!supplyPlans.some(p=>p.id===id)||!supplyUseful(id)||mode==='walk'||busy||!!lifeJob
}
function openCargo(){if(mode==='cover'||busy||lifeJob||shopJob)return;keys={};releasePad();cargoSelection=null;cargoRotation=null;cargoNotice='';$('cargoDialog').showModal();cargoRender()}
function initCargo(){
 $('cargoOpen').onclick=openCargo;$('cargoClose').onclick=()=>$('cargoDialog').close();$('cargoDialog').addEventListener('close',()=>{keys={}})
 $('cargoRotate').onclick=()=>{const id=cargoSelection;if(!id||id==='radio')return;cargoRotation=!(cargoRotation??cargo[id].r);const p=cargo[id];if(!cargoMove(id,p.box,p.x,p.y,cargoRotation))cargoNotice='已旋转预览，请点能放下的空格。';cargoRender()}
 $('cargoTransfer').onclick=()=>{if(!cargoTransfer(cargoSelection))cargoNotice='另一容器空间不足，或需要回到车边。';cargoRotation=null;cargoRender()}
 $('cargoSort').onclick=()=>{if(!cargoCarReach()){cargoNotice='请先回到车边，再一起整理两个容器。';cargoRender();return}const old={...cargo};cargo={};for(const id of cargoOwned().sort((a,b)=>cargoSpec(b).w*cargoSpec(b).h-cargoSpec(a).w*cargoSpec(a).h)){const box=old[id]?.box==='bag'?'bag':'car';cargo[id]=cargoFind(id,box)||cargoFind(id,box,true)||old[id]}cargoSync();cargoNotice='整理完成';saveCamp();cargoRender()}
 $('cargoUse').onclick=()=>{const id=cargoSelection;if(!supplyPlans.some(p=>p.id===id)||mode==='walk'||!supplyUseful(id)||busy||lifeJob)return;$('cargoDialog').close();if(id==='meal'){const r=life.rations;supplies.meal=false;life.rations++;if(!startLifeAction('eat')){supplies.meal=true;life.rations=r}else saveCamp();return}if(id==='fuel')fuel=min(45,fuel+5);if(id==='parts')integrity=min(100,integrity+12);if(id==='wrap')warmth=min(100,warmth+20);supplies[id]=false;delete cargo[id];saveCamp();say(cargoName(id)+'已使用。',3)}
}
