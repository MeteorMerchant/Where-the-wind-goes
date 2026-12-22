const $=id=>document.getElementById(id),stage=$('stage'),play=$('play'),panel=$('panel'),tools=$('tools'),bg=$('scene').getContext('2d'),a=$('air').getContext('2d')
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
function closePanel(){panel.hidden=true;panel.innerHTML='';stage.classList.remove('open')}
function popup(title,body,actions='',type='talk',canClose=true){
 panel.className=type;stage.classList.add('open');panel.hidden=false
 panel.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+title+'" class="box '+(type==='journal'?'book':'')+'">'+(canClose?btn('close','关闭','round close',icon('close')):'')+'<h2>'+title+'</h2>'+body+(actions?'<div class="actions">'+actions+'</div>':'')+'</div>'
}
