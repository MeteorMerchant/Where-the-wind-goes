// Atlas grows with the odometer; only field observations get permanent annotations.
function atlas(){
 remember()
 popup('七号公路　/　河谷图幅','<div class="spread"><canvas id="chart" width="940" height="660"></canvas><div id="ledger"></div></div>','','journal')
 let c=$('chart').getContext('2d')
 c.fillStyle='#1e4157';c.fillRect(0,0,940,660)
 const path=(pts,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(let pt of pts)c.lineTo(...pt);c.stroke()}
 for(let i=0;i<950;i+=47){path([[i,0],[i,660]],'#fdfbe41c',1);path([[0,i],[940,i]],'#fdfbe41c',1)}
 let route=[[0,89,512],[150,155,410],[255,240,427],[362,323,352],[530,355,246],[640,468,293],[715,535,272],...(s.branch==='river'?[[876,613,382],[1050,740,406],[1250,824,501]]:[[895,565,169],[1060,730,104],[1250,825,176]])]
 let marks=[]
 function loc(d){
 let j=route.findIndex(p=>p[0]>=d);if(j<=0)return route[j<0?route.length-1:0].slice(1)
 let [z,x,y]=route[j-1],[Z,X,Y]=route[j],f=(d-z)/(Z-z)
 return [x+(X-x)*f,y+(Y-y)*f]}
 for(let d=0;d<s.d;d+=4)marks.push(loc(d))
 const here=loc(s.d);marks.push(here)
 c.save();c.beginPath()
 for(let j=0;j<marks.length;j+=3){let [x,y]=marks[j],rad=121+hash(j)*20;c.moveTo(x+rad,y);c.arc(x,y,rad,0,Math.PI*2)}
 c.clip();c.fillStyle='#e5d9b7';c.fillRect(0,0,940,660)
 for(let i=0;i<29;i++){
 let points=[];for(let y=0;y<=680;y+=7)points.push([i*39-60+Math.sin(y*.015+i*.32)*50+Math.cos(y*.033+i*.25)*14,y])
 path(points,'#8c835744',2)
 }
 for(let i=0;i<155;i++){
 let x=hash(84+i)*910,y=hash(413+i)*620
 if(x>580&&y>300)continue
 path([[x,y],[x+9,y-12],[x+18,y]],'#5b70578c',2)
 }
 let river=[[530,-20],[644,125],[654,207],[727,299],[724,392],[842,471],[823,594],[940,648]]
 path(river,'#92b6b5',57);path(river,'#d2e4d3',2)
 path(marks,'#fcf5da',16);path(marks,'#b35236',7);c.restore()
 c.font='bold 24px serif';c.textBaseline='middle'
 function label(d,l,above=false){
 let [x,y]=loc(d);c.fillStyle='#8a4231';c.beginPath();c.arc(x,y,8,0,7);c.fill()
 let w=c.measureText(l).width+24;y+=above?-48:42;x=clamp(x,w/2+9,931-w/2)
 c.fillStyle='#17384b';c.fillRect(x-w/2,y-19,w,38);c.fillStyle='#fff2ce';c.textAlign='center';c.fillText(l,x,y)
 }
 label(0,'西原');if(s.visited)label(362,'白草坡加油站')
 if(s.branch)label(715,'岔路',true)
 if(s.d>=1250)label(1250,s.branch==='hill'?'南岭中继塔':'沉水公路')
 c.fillStyle='#f8c358';c.strokeStyle='#452d22';c.lineWidth=4;c.beginPath();c.arc(...here,13,0,Math.PI*2);c.fill();c.stroke()
 c.fillStyle='#fff1cd';c.font='22px monospace';c.textAlign='center';c.fillText('N',871,48);path([[871,72],[871,122]],'#ffebc4',3);path([[861,84],[871,68],[881,84]],'#ffebc4',3)
 $('ledger').innerHTML='<b>六月二十一日　·　'+(s.d/1000).toFixed(2)+' km</b><p>'+[s.tuned?'南岭有人在报天气。':'手摇收音机，93.6 MHz。',s.visited?'加油站的维修间还开着。':s.passed?'路过白草坡，没有停。':'从西原出发，沿七号公路回家。',s.fixed?'后窗装好了。今晚能睡个好觉。':s.glass?'找到侧窗，还缺密封胶带。':s.tape?'收好了胶带，还缺侧窗。':'右后窗漏雨。',s.branch==='hill'?'上山，去找广播的源头。':s.branch?'沿河走，看看旧桥。':'',s.marked?'旧桥已淹没。绕行北岸。':'',s.sent?'把路况传给了南岭。':''].filter(Boolean).join('<br>')+'</p>'
}
