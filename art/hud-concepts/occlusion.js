/* In-page: how much of each screen is hidden by the wheel, the hands or anything else, over the steering range the game uses (turn is clamped to +-1.15).
   The lowest line of A and B, the shelter direction and distance, is counted separately. */
window.hudOcclusion=()=>{
 const out={},hold=[renderer.domElement.width,renderer.domElement.height],flat=(m,test)=>new T.MeshBasicMaterial({color:0xff00ff,toneMapped:false,depthTest:test,fog:false}),rt=new T.WebGLRenderTarget(...hold),buf=new Uint8Array(hold[0]*hold[1]*4)
 const count=(q,row,test)=>{const [w,h]=[q.mesh.geometry.parameters.width,q.mesh.geometry.parameters.height],g=new T.PlaneGeometry(w,h*row),m=new T.Mesh(g,flat(0,test));m.position.copy(q.mesh.position);m.position.y-=h*(1-row)/2;m.position.z+=.0005;m.renderOrder=99;q.mesh.parent.add(m)
  renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,...hold,buf);renderer.setRenderTarget(null);m.removeFromParent();let n=0;for(let i=0;i<buf.length;i+=4)if(buf[i]>200&&buf[i+1]<60&&buf[i+2]>200)n++;return n}
 stage('calm',600)
 for(const st of 'ABC'){haStyle(st);haUpdate(true);for(const n of st==='C'?['C','strip']:[st])for(const [part,row] of [['all',1],['lowest',.29]]){let worst=0,at=0;for(const a of [-1.15,-.8,-.4,0,.4,.8,1.15])for(const s of [0,.5]){posePlayer(a,s);pose(a,s);cam.updateMatrixWorld(true);const full=count(HA.screens[n],row,false),seen=count(HA.screens[n],row,true),v=full?100*(1-seen/full):0;if(v>worst){worst=v;at=[a,s]}}out[n+'.'+part]=[+worst.toFixed(1),at]}}
 rt.dispose();return out
}
