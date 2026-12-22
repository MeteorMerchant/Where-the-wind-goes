// A small collection of hand-painted UV regions and a print-like screen pass.
const swatches=new Map()
function paint(tile,tint=0xffffff,repeatX=1,repeatY=1){
 const id=[tile,tint,repeatX,repeatY].join()
 if(swatches.has(id))return swatches.get(id)
 let img=$('atlas'),n=img.naturalWidth/3,c=document.createElement('canvas')
 c.width=c.height=416
 c.getContext('2d').drawImage(img,tile%3*n+5,Math.floor(tile/3)*n+5,n-10,n-10,0,0,416,416)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(repeatX,repeatY)
 const m=new T.MeshLambertMaterial({map,color:tint,side:T.DoubleSide})
 swatches.set(id,m);return m
}
function face(p,c,x,y,z,w,h,yaw=0){
 let m=mesh(p,new T.PlaneGeometry(w,h),c,x,y,z);m.rotation.y=yaw;m.castShadow=false;return m
}
function rounded(p,c,x,y,z,w,h,d,r=.017){
 let s=new T.Shape(),a=w/2,b=h/2;r=min(r,a*.95,b*.95,d*.42)
 s.moveTo(-a+r,-b+r);s.lineTo(a-r,-b+r);s.lineTo(a-r,b-r);s.lineTo(-a+r,b-r);s.closePath()
 let g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r})
 g.center();g.computeBoundingBox()
 let v=g.attributes.position,u=g.attributes.uv
 for(let i=0;i<v.count;i++)u.setXY(i,v.getX(i)/w+.5,v.getY(i)/h+.5)
 return mesh(p,g,c,x,y,z)
}
let printTarget,screen,flat,format
function preparePrint(){
 printTarget=new T.WebGLRenderTarget(2,2,{colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(2,2),magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 screen=new T.Scene();flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 format=new T.Vector2()
 let ink=new T.ShaderMaterial({
 uniforms:{style:{value:2},paper:{value:printTarget.texture},zmap:{value:printTarget.depthTexture},px:{value:format}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D paper,zmap;
 uniform vec2 px;uniform float style;
 varying vec2 st;
 float grain(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float depth(vec2 p){return 1.-texture2D(zmap,p).r+.000035;}
 vec3 rgb(vec2 p){return sqrt(max(vec3(.0),texture2D(paper,p).rgb));}
 void main(){
 vec2 uv=(floor(st/px)+.5)*px;
 vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
 vec3 col=rgb(uv);
 float z=depth(uv);
 float edge=max(max(depth(uv-x),depth(uv+x)),max(depth(uv-y),depth(uv+y)));
 float border=smoothstep(1.055,1.75,edge/z);
 vec3 mid=(rgb(uv-x)+rgb(uv+x)+rgb(uv-y)+rgb(uv+y))*.25;
 float value=dot(col,vec3(.29,.59,.12));
 float noise=grain(floor(st/px))-.5;
 float brush=grain(floor(st/px/vec2(3.,2.)))-.5;
 col=mix(vec3(value),col,1.075);
 col+=vec3(.032,.047,.105)*(1.-smoothstep(.1,.72,value));
 col+=vec3(.06,.024,-.019)*smoothstep(.58,.98,value);
 col=mix(col,mid,style==1.?.24:-.19)+max(vec3(.0),mid-.78)*.23;
 col=mix(col,vec3(.074,.095,.18),border*.29);
 col+=noise*.031+brush*.014;
 float levels=style==0.?22.:64.;col=floor(max(col,vec3(.0))*levels+.5)/levels;
 gl_FragColor=vec4(col,1.);
 }`
 })
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),ink))
}
function paintFrame(){
 let w=renderer.domElement.width,h=renderer.domElement.height
 const zoom=min(1,[1536,1728,2560][detail]/w,[960,1080,1600][detail]/h)
 w=Math.round(w*zoom);h=Math.round(h*zoom)
 if(printTarget.width!==w||printTarget.height!==h){printTarget.setSize(w,h);format.set(1/w,1/h)}
 screen.children[0].material.uniforms.style.value=detail;renderer.setRenderTarget(printTarget);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(screen,flat)
}
