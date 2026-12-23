// Renders the preview sheets in this folder. Run `node drive3/build.cjs` first; needs Playwright, sharp and Chrome.
const {chromium}=require('playwright'),sharp=require('sharp'),path=require('path'),{pathToFileURL}=require('url')
const PI=Math.PI
;(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:640}});page.on('pageerror',e=>{throw e})
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1}) // stills only
  await page.goto(pathToFileURL(path.resolve(__dirname,'../../outputs/风过旷野-云墙与仪表.html')).href)
  await page.waitForSelector('#start:enabled',{timeout:90000})
  await page.evaluate(()=>{
   openStudio();renderer.setPixelRatio(1)
   window.still=([pose,t,angle,tilt,target,r],w,h)=>{
    studioPose=pose;poseStudio(t);renderer.setSize(w,h,false)
    let g=target==='head'?studioHero.head.position.clone().add(V(0,-.02,0)):V(...target)
    studioCam.position.copy(g).add(V(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(r))
    studioCam.aspect=w/h;studioCam.updateProjectionMatrix();studioCam.lookAt(g);renderer.setRenderTarget(null);renderer.render(studioScene,studioCam)
    return renderer.domElement.toDataURL('image/png')
   }
   window.inGame=(o,w,h)=>{
    studioOpen=false;$('cover').hidden=true;mode='drive';clock=7.3;d=o.d??45;speed=12;turn=o.turn||0;shift=o.shift||0
    wagon.position.set(route(d),.012,-d);wagon.rotation.y=followAngle=0;chase=!!o.chase;boom=o.boom||3.25;head=o.head||0;tilt=o.tilt||0
    camera();pose(turn,shift);camera()
    if(window.walkerRoot)walkerRoot.visible=false
    if(o.walk){
     // The integration recipe from README.md
     if(!window.walkerRoot){window.walkerRoot=group(scene);window.walker=createHero(walkerRoot)}
     walkerRoot.visible=true;outside.visible=true;view.visible=pilot.visible=false
     walkerRoot.position.set(route(d)-2.1,.02,-d+1.2);walkerRoot.rotation.y=-.12;walker.walk(.12)
     cam.fov=42;cam.updateProjectionMatrix();cam.position.set(route(d)-1.4,1.55,-d+6.4);cam.lookAt(route(d)-.9,1.15,-d);scene.userData.sky.position.copy(cam.position)
    }
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();paintFrame();return renderer.domElement.toDataURL('image/png')
   }
  })
  const png=s=>Buffer.from(s.split(',')[1],'base64')
  async function sheet(name,list,cols,w,h,fn='still'){
   let parts=[];for(const [i,a] of list.entries())parts.push({input:png(await page.evaluate(([f,a,w,h])=>window[f](a,w,h),[fn,a,w,h])),left:i%cols*w,top:Math.floor(i/cols)*h})
   await sharp({create:{width:cols*w,height:Math.ceil(list.length/cols)*h,channels:3,background:'#9db4b3'}}).composite(parts).jpeg({quality:88}).toFile(path.join(__dirname,name))
  }
  const body=[0,.78,0]
  await sheet('turnaround.jpg',[PI,PI-.75,PI/2,0].map(a=>['stand',1,a,.03,body,3.55]),4,420,760)
  await sheet('head.jpg',[PI,PI-.65,PI/2,.35].map(a=>['stand',1,a,.03,'head',.74]),4,480,520)
  const S=[-.41,.98,-.16]
  await sheet('seated.jpg',[[PI,.1],[PI-.75,.12],[PI/2,.04]].map(([a,t])=>['seat',0,a,t,S,2.6]).concat([['shift',.9,PI-.75,.12,S,2.6]]),4,480,560)
  await sheet('hands.jpg',[['stand',1,PI-.5,.03,[.205,.70,-.02],.5],['seat',0,PI-.2,.55,[-.41,1.0,-.42],.8],['seat',0,1.35,.75,[-.28,1.02,-.46],.5],['shift',.9,PI*.6,.45,[.0,.77,-.2],.55]],4,480,460)
  await sheet('walk.jpg',[0,1,2,3,4,5,6,7].map(k=>['walk',k*1.28/1.25/8,PI/2+.3,.05,body,3.9]),8,300,520)
  await sheet('in-game.jpg',[{},{shift:.5},{chase:1,head:PI+.35,tilt:-.12},{walk:1}],2,960,540,'inGame')
 }finally{await browser.close()}
})()
