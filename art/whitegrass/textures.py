"""白草坡 / White Grass: paints the two 2K atlases. Everything is drawn here from noise, strokes and
type; no photograph, scan or generated picture is used. Lettering: Noto CJK (SIL OFL 1.1).
    python3 textures.py            -> textures/wg_surface.png, textures/wg_detail.png, textures/atlas.json
wg_surface: horizontal trim strips, each tiles along U (2048 px = 8 m).
wg_detail : unique art with alpha (signs, paper, labels, foliage, stains)."""
import json, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/textures'; os.makedirs(out,exist_ok=True)
W=2048
rng=np.random.default_rng(707)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
def noise(h,w,cells,seed,wrapy=False):
    """tileable along x value noise; cells = cells across the width"""
    r=np.random.default_rng(seed); cy=max(2,int(round(cells*h/w))+1)
    g=r.random((cy+3,cells),np.float32); g=np.concatenate([g[:,-2:],g,g[:,:3]],1)
    s=w/cells; X=(np.arange(w)+.5)/s+1.5; Y=(np.arange(h)+.5)/s+.5
    mx,my=np.meshgrid(X.astype(np.float32),Y.astype(np.float32))
    return cv2.remap(g,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def fbm(h,w,cells,seed,oct=4,gain=.55):
    v=0;a=1;t=0
    for i in range(oct): v=v+a*noise(h,w,min(w//2,cells*2**i),seed+i*17); t+=a; a*=gain
    v=v/t; lo,hi=np.percentile(v,[1,99]); return np.clip((v-lo)/(hi-lo),0,1)
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ramp(v,cols,soft=.16):
    """stepped palette with soft boundaries and the darker pooled edge of a watercolour wash"""
    n=len(cols); C=np.stack([hexc(c) for c in cols]); x=np.clip(v,0,.9999)*(n-1); i=np.floor(x).astype(int); f=x-i
    f=sstep(.5-soft,.5+soft,f)[...,None]; img=C[i]*(1-f)+C[np.minimum(i+1,n-1)]*f
    edge=np.exp(-((x-np.floor(x)-.5)/.10)**2)[...,None]; return img*(1-.05*edge)
def mixc(img,col,m): m=np.clip(m,0,1)[...,None]; return img*(1-m)+(hexc(col) if isinstance(col,str) else col)*m
def wrapdraw(img,fn,x,ext):
    w=img.shape[1]
    for o in (0,-w,w):
        if x+o+ext>0 and x+o-ext<w: fn(o)
def strokes(img,n,length,width,ang=0,spread=.5,val=9,seed=1,mask=None,alpha=.55):
    """short loaded-brush dabs that pick up the colour below them"""
    r=np.random.default_rng(seed); h,w=img.shape[:2]; lay=img.copy(); src=cv2.GaussianBlur(img,(0,0),2)
    for _ in range(n):
        x,y=r.random()*w,r.random()*h
        if mask is not None and r.random()>mask[int(y),int(x)]: continue
        a=ang+r.normal()*spread; L=length*(.4+r.random()); B=width*(.4+r.random()*.9); c=src[int(y),int(x)]+r.normal()*val+r.normal(size=3)*val*.25
        d=np.array([np.cos(a),np.sin(a)]);p=np.array([-d[1],d[0]]); t=np.linspace(-1,1,7); bend=r.normal()*.12
        up=[d*L*k*.5+p*(B*.5*(1-abs(k)**2.6)+bend*L*k*k) for k in t]; dn=[d*L*k*.5-p*(B*.5*(1-abs(k)**3)-bend*L*k*k) for k in t[::-1]]
        poly=np.array(up+dn)+[x,y]
        def f(o): cv2.fillPoly(lay,[np.round((poly+[o,0])*16).astype(np.int32)],[float(v) for v in np.clip(c,0,255)],cv2.LINE_AA,4)
        wrapdraw(img,f,x,L)
    return img*(1-alpha)+lay*alpha
def line(img,pts,col,wid,alpha=1):
    lay=img.copy(); pts=np.array(pts,np.float32)
    for o in (0,-img.shape[1],img.shape[1]): cv2.polylines(lay,[np.round((pts+[o,0])*16).astype(np.int32)],False,[float(v) for v in hexc(col)],max(1,int(wid)),cv2.LINE_AA,4)
    img[:]=img*(1-alpha)+lay*alpha
def crack(img,x,y,a,n,col='#4a4450',hi='#e8dcc6',seed=0,step=12,wid=2):
    r=np.random.default_rng(seed); P=[(x,y)]
    for _ in range(n):
        a+=r.normal()*.55; x+=np.cos(a)*step*(.5+r.random()); y+=np.sin(a)*step*(.5+r.random()); P.append((x,y))
        if r.random()<.10 and n>8: crack(img,x,y,a+r.choice([-1,1])*1.1,n//3,col,hi,seed+int(x),step,max(1,wid-1))
    line(img,[(p[0]+1.5,p[1]+1.5) for p in P],hi,wid,.35); line(img,P,col,wid,.75)
def chips(img,m,under,lip='#fff3dc',shade='#3b3440',depth=2.0):
    """flaked-off layer: lit lower lip, shadow under the upper lip, so it reads as thickness"""
    b=(m>.5).astype(np.float32); s=cv2.GaussianBlur(b,(0,0),1.0); dy=np.roll(s,int(depth),0)-np.roll(s,-int(depth),0)
    img=img*(1-s[...,None])+under*s[...,None]
    img=mixc(img,shade,np.clip(-dy,0,1)*s*.0+np.clip(dy*-1,0,1)*.0)
    inner=np.clip(np.roll(1-s,int(depth*2),0)*s,0,1); outer=np.clip(np.roll(s,int(depth),0)*(1-s),0,1)
    return mixc(mixc(img,shade,inner*.55),lip,outer*.55)
def drips(h,w,n,seed,lo=.2,hi=.9,wid=(3,14)):
    r=np.random.default_rng(seed); m=np.zeros((h,w),np.float32)
    for _ in range(n):
        x=r.integers(0,w); L=int(h*(lo+(hi-lo)*r.random()**1.6)); y0=int(r.random()**2*h*.3); b=r.integers(*wid); ys=np.arange(y0,min(h,y0+L))
        k=(1-(ys-y0)/L)**.8*(.35+.65*r.random()); xx=(np.arange(-b,b+1)); prof=np.exp(-(xx/(b*.45))**2)
        for j,dx in enumerate(xx): m[ys,(x+dx)%w]=np.maximum(m[ys,(x+dx)%w],k*prof[j])
    return m

S={}; surf=np.zeros((2048,2048,3),np.float32); cur=0
def put(name,img):
    global cur; h=img.shape[0]; surf[cur:cur+h]=np.clip(img,0,255); S[name]=[cur,h]; cur+=h
# ---- plaster wall: 2.5 m of warm lime wash, flaking to grey render ----
h=640; v=fbm(h,W,7,1,5); y=np.linspace(0,1,h)[:,None]
im=ramp(v*.8+.2*fbm(h,W,30,2,3),['#c9b795','#d9c8a4','#e6d7b4','#efe3c4','#f3ead0'])
im=mixc(im,'#a98f78',.38*sstep(.72,1,y+.12*(v-.5))*np.ones_like(v)); im=mixc(im,'#8d9a9a',.28*sstep(.25,0,y+.16*(v-.5))*np.ones_like(v))
im=strokes(im,5200,64,17,0,1.4,6,3)
f=fbm(h,W,9,40,5,.6); fl=sstep(.735,.745,f+.05*sstep(.5,1,y)); under=ramp(fbm(h,W,26,41,4),['#8f8a83','#a39c90','#b3aa9b'])
under=strokes(under,1500,26,9,0,1.5,6,42); im=chips(im,fl,under)
im=mixc(im,'#93603f',drips(h,W,34,5,.15,.6)*.42); im=mixc(im,'#6f6a66',drips(h,W,40,6,.2,.9,(6,26))*.20)
for i in range(16): crack(im,rng.random()*W,rng.random()*h,rng.random()*6,14+rng.integers(26),'#7a6a60',seed=100+i)
put('plaster',im)
# ---- dado: 1 m of oil paint, scuffed at knee height ----
h=256; v=fbm(h,W,9,7,5); y=np.linspace(0,1,h)[:,None]
im=ramp(v,['#2f6460','#37736c','#418078','#4d8d82']); im=strokes(im,2600,70,13,0,.25,6,8)
f=fbm(h,W,16,9,5,.62)+.10*sstep(.45,1,y); under=ramp(fbm(h,W,30,10,4),['#a39a8b','#b9ae99','#cbbfa6']); im=chips(im,sstep(.80,.81,f),under)
for i in range(60):
    x=rng.random()*W; yy=h*(.35+.5*rng.random()); L=30+rng.random()*110; line(im,[(x,yy),(x+L,yy+rng.normal()*6)],'#a9c2b2',1+rng.integers(2),.45)
im=mixc(im,'#4b3f3c',.50*sstep(.80,1,y+.10*(v-.5))*np.ones_like(v)); im[:10]=im[:10]*.0+hexc('#ead9b0'); im[10:14]*=.72
put('dado',im)
# ---- concrete floor 2 m ----
h=512; v=fbm(h,W,8,11,5)
im=ramp(v*.75+.25*fbm(h,W,44,12,3),['#6d6b6c','#7c7977','#8b8782','#99948b','#a59f93']); im=strokes(im,4600,46,15,0,1.6,5,13)
sp=noise(h,W,512,14); im=mixc(im,'#56545a',(sp>.93)*.45); im=mixc(im,'#c3baa9',(sp<.05)*.45)
o=fbm(h,W,10,15,4); im=mixc(im,'#45424a',sstep(.74,.90,o)*.55)
for i in range(18): crack(im,rng.random()*W,rng.random()*h,rng.random()*6,16+rng.integers(30),'#4b474d','#bdb3a2',seed=200+i,wid=2)
for k in range(4): # saw-cut joints every two metres
    x=k*512+3; im[:,x-2:x+2]=im[:,x-2:x+2]*.45; im[:,x+2:x+4]=im[:,x+2:x+4]*.8+50
im[2:6]*=.45; im[6:8]=im[6:8]*.8+50
put('concrete',im)
# ---- red roof sheet: 1 m ----
h=256; v=fbm(h,W,8,20,5); im=ramp(v,['#7d2f2b','#96392f','#ab4635','#bb5540']); im=strokes(im,2400,80,12,np.pi/2,.18,6,21)
f=fbm(h,W,14,22,5,.62); im=chips(im,sstep(.78,.80,f),ramp(fbm(h,W,40,23,3),['#6b4433','#8a5a3c','#a87148']),'#dd8a68'); im=mixc(im,'#5e3528',drips(h,W,60,24,.3,1)*.5)
put('roof',im)
# ---- painted metal, near white: tinted by vertex colour ----
h=128; v=fbm(h,W,12,30,4); im=ramp(v,['#cfcac2','#dedad2','#eae7df','#f4f1ea']); im=strokes(im,1400,70,9,0,.2,5,31)
f=fbm(h,W,30,32,5,.62); im=chips(im,sstep(.885,.90,f),ramp(fbm(h,W,60,33,3),['#7d5545','#98694f','#b18463']),'#ffffff'); im=mixc(im,'#8a5a40',drips(h,W,46,34,.2,.9)*.38)
for i in range(70):
    x=rng.random()*W; yy=rng.random()*h; line(im,[(x,yy),(x+20+rng.random()*70,yy+rng.normal()*5)],'#a8a29c',1,.5)
put('paint',im)
# ---- bare steel ----
h=64; v=fbm(h,W,14,35,4); im=ramp(v,['#6e7680','#838b92','#9aa1a4','#b4b8b6']); im=strokes(im,900,90,6,0,.08,8,36); im=mixc(im,'#7c4f3a',sstep(.78,.93,fbm(h,W,26,37,4))*.7); put('steel',im)
# ---- rust ----
h=64; v=fbm(h,W,24,38,5,.65); im=ramp(v,['#4d2f2c','#6d3f30','#8d5236','#a8683f','#bf814e']); im=strokes(im,900,22,8,0,1.5,8,39); put('rust',im)
# ---- timber, 0.5 m of boards ----
h=128; im=np.zeros((h,W,3),np.float32)
for b in range(4):
    v=fbm(32,W,9,50+b,4); gy=np.linspace(0,1,32)[:,None]; grain=.5+.5*np.sin((gy*9+v*5+fbm(32,W,5,60+b,2)*4)*3.1)
    t=ramp(v*.55+grain*.45,['#7c5d49','#8e6d53','#a17e60','#b3916f']); t=strokes(t,500,150,4,0,.03,7,70+b); t*=(.90+.06*b)
    t[:2]*=.45; t[2:4]=t[2:4]*.9+34; im[b*32:b*32+32]=t
    for k in range(2):
        x=rng.random()*W; wrapdraw(im,lambda o:cv2.ellipse(im,(int(x+o),b*32+16),(7,4),0,0,360,[126,82,56],-1,cv2.LINE_AA),x,12)
put('timber',im)
assert cur==2048,cur
g=noise(2048,2048,1024,90)-.5; surf+=g[...,None]*7
Image.fromarray(np.clip(surf,0,255).astype(np.uint8)).save(out+'/wg_surface.png')

# ================= detail atlas =================
D=np.zeros((2048,2048,4),np.float32); R={}; sx=sy=rowh=0
Q={}
def place(name,rgb,a=None): Q[name]=[rgb,a]
def pack():
    """shelves sorted by height"""
    global sx,sy,rowh
    for name,(rgb,a) in sorted(Q.items(),key=lambda q:(-q[1][0].shape[0],-q[1][0].shape[1])):
        h,w=rgb.shape[:2]
        if sx+w>2048: sx=0; sy+=rowh+6; rowh=0
        assert sy+h<=2048,(name,sy,h)
        D[sy:sy+h,sx:sx+w,:3]=np.clip(rgb,0,255); D[sy:sy+h,sx:sx+w,3]=255 if a is None else np.clip(a,0,1)*255
        R[name]=[sx,sy,w,h]; sx+=w+6; rowh=max(rowh,h)
F=lambda s,black=True,serif=False:ImageFont.truetype('/usr/share/fonts/opentype/noto/Noto'+('Serif' if serif else 'Sans')+'CJK-'+('Bold' if serif else 'Black' if black else 'Regular')+'.ttc',s,index=2)
def textmask(w,h,items):
    im=Image.new('L',(w*2,h*2),0); d=ImageDraw.Draw(im)
    for t,x,y,s,*o in items: d.text((x*2,y*2),t,255,font=F(s*2,*(o[:2] if o else ())),anchor=o[2] if len(o)>2 else 'mm')
    return np.asarray(im.resize((w,h),Image.LANCZOS),np.float32)/255
def board(w,h,cols,seed,wear=.80,under=('#5c3a30','#86543a','#a56d47')):
    v=fbm(h,w,max(3,w//160),seed,4); im=ramp(v,cols); im=strokes(im,w*h//260,60,11,0,.25,5,seed+1); return im,fbm(h,w,max(6,w//60),seed+2,5,.6),ramp(fbm(h,w,max(8,w//40),seed+3,3),list(under))
def sign(name,w,h,cols,items,ink,seed,frame=None,wear=.80):
    im,f,u=board(w,h,cols,seed); t=textmask(w,h,items); sh=np.roll(t,(3,3),(0,1)); im=mixc(im,'#1d2a30',sh*.35)
    im=mixc(im,ink,t*(.86+.14*fbm(h,w,20,seed+5,3))*(1-.8*sstep(.66,.72,fbm(h,w,max(8,w//30),seed+9,4))))
    if frame:
        k=max(4,h//26); m=np.zeros((h,w),np.float32); cv2.rectangle(m,(k*2,k*2),(w-k*2,h-k*2),1,k//2+1,cv2.LINE_AA); im=mixc(im,frame,m*.85)
    im=chips(im,sstep(wear,wear+.015,f),u); im=mixc(im,'#5b3e34',drips(h,w,w//40,seed+6,.2,.9,(2,8))*.45); place(name,im)
sign('sign_service',1200,150,['#27504f','#2f5f5b','#387069'],[('修 理',330,72,96),('SERVICE',800,74,84)],'#f3e3b8',300,'#d9c391',.87)
sign('sign_name',800,150,['#8b2f28','#a13a2d','#b34a36'],[('白 草 坡',300,72,92,True,True),('07',650,74,92)],'#f7ead0',320,None,.87)
sign('sign_field',1300,120,['#8b2f28','#a13a2d','#b34a36'],[('07',120,58,88),('WEST FIELD',560,60,72),('西 原 石 油',1060,58,58,True,True)],'#f7ead0',340,None,.87)
sign('price',330,440,['#d8cba9','#e7dcbc','#f1e8cd'],[('07',165,82,120)]+[(a,70,190+i*78,46) for i,a in enumerate(['92','95','柴'])]+[('–  –  –',220,190+i*78,40) for i in range(3)],'#8d3228',360,'#8d3228',.82)
sign('pump',250,420,['#d9ceb0','#e8dfc4','#f2ead2'],[('07',125,280,84),('西 原',125,350,38,True,True)],'#9b382b',380,None,.84)
# pump display window painted over the plate
w,h=250,420; c=Q['pump'][0].astype(np.float32).copy(); cv2.rectangle(c,(26,30),(224,200),[44,52,60],-1,cv2.LINE_AA); cv2.rectangle(c,(38,42),(212,188),[214,205,178],-1,cv2.LINE_AA)
t=textmask(w,h,[('金额',74,62,20,False),('升',66,128,20,False)])
for r0 in (72,138):
    for k in range(4): cv2.rectangle(c,(64+k*36,r0),(94+k*36,r0+42),[38,38,44],-1,cv2.LINE_AA)
t2=textmask(w,h,[(d,79+k*36,92+r*66,30) for r,s in enumerate(['0 3 7 2','0 0 5 1']) for k,d in enumerate(s.split())]); c=mixc(mixc(c,'#4a4038',t),'#efe6cc',t2); Q['pump'][0]=c
def paper(w,h,seed,cols=('#d9c9a4','#e6d9b8','#f0e6ca')):
    im=ramp(fbm(h,w,5,seed,4),list(cols)); im=strokes(im,w*h//300,30,10,0,1.5,4,seed); m=np.zeros((h,w),np.float32); cv2.rectangle(m,(0,0),(w-1,h-1),1,10); m=cv2.GaussianBlur(m,(0,0),7); im=mixc(im,'#9c7d57',m*.6); im=mixc(im,'#a07a50',sstep(.82,.95,fbm(h,w,6,seed+4,3))*.4); return im
# road map
w,h=420,300; im=paper(w,h,401); 
for k in range(9):
    P=[(i*22,40+k*28+18*np.sin(i*.5+k*.8)+6*np.sin(i*1.3+k)) for i in range(20)]; line(im,P,'#b7a77e',1,.7)
line(im,[(300,0),(280,60),(310,120),(286,190),(300,300)],'#7fa0a8',9,.75)
for P,cw in (([(210,290),(206,220),(212,150),(208,96)],5),([(208,96),(150,60),(96,20)],4),([(208,96),(262,66),(330,24)],4),([(0,170),(90,190),(206,220)],2)): line(im,P,'#7a4a3c',cw+2,.8); line(im,P,'#d98d54',cw,.95)
im=mixc(im,'#3e3a40',textmask(w,h,[('七号公路',74,34,26,True,True),('西原',240,284,17),('白草坡',250,222,17),('风口',240,150,17)])); cv2.circle(im,(206,220),10,[176,58,44],3,cv2.LINE_AA)
for xx in (140,280): im[:,xx-1:xx+1]*=.86
im[150:152]*=.88; place('map',im)
# posters
im=paper(230,320,411,('#cfd8cc','#dde2d2','#e8ead9')); cv2.rectangle(im,(14,14),(216,196),[74,120,128],-1); 
for k in range(5): cv2.ellipse(im,(50+k*36,96+(k%2)*10),(34,20),0,0,360,[226,226,212],-1,cv2.LINE_AA)
for k in range(13): line(im,[(34+k*15,128),(26+k*15,166)],'#dfe8e2',3,.9)
im=mixc(im,'#a13a2d',textmask(230,320,[('听见雹声',115,228,38,True,True)])); im=mixc(im,'#3b4448',textmask(230,320,[('先进棚，再熄火',115,274,22),('西原公路养护段',115,300,14)])); place('poster_hail',im)
im=paper(230,320,421,('#c9583f','#d56a4a','#df7d58')); cv2.circle(im,(115,122),82,[240,214,160],-1,cv2.LINE_AA)
cv2.fillPoly(im,[np.array([[30,176],[80,130],[118,160],[160,112],[200,176]])],[90,96,84],cv2.LINE_AA); cv2.rectangle(im,(74,138),(158,172),[222,176,72],-1); cv2.rectangle(im,(92,118),(146,140),[222,176,72],-1); cv2.rectangle(im,(97,122),(141,138),[70,90,104],-1)
for xx in (92,142): cv2.circle(im,(xx,174),11,[48,44,52],-1,cv2.LINE_AA); cv2.circle(im,(xx,174),5,[200,190,170],-1,cv2.LINE_AA)
im=mixc(im,'#f6e8c6',textmask(230,320,[('旷野在等',115,238,42,True,True),('西风牌旅行车',115,284,22)])); place('poster_car',im)
im=paper(170,230,431); im[:52]=hexc('#a13a2d'); im=mixc(im,'#f7ead0',textmask(170,230,[('八月',85,26,32,True,True)])); g=[(str(k+1),24+(k+4)%7*20,78+((k+4)//7)*28,13) for k in range(31)]; im=mixc(im,'#463c3c',textmask(170,230,g))
for k in range(16): a=24+(k+4)%7*20;b=78+((k+4)//7)*28; line(im,[(a-7,b-7),(a+7,b+7)],'#a13a2d',2,.8)
place('calendar',im)
for i,tx in enumerate([['北坡便道','冲断了','绕南线','—— 八月九日'],['棚膜在台上','需要就拿','别忘了关灯'],['油枪没油','井水能喝','烧开']]):
    im=paper(150,170,441+i); im=mixc(im,'#3f4a5c',textmask(150,170,[(t,75,34+k*32,20,False) for k,t in enumerate(tx)])); place('note%d'%i,im)
# tins: wraps once round the can
for i,(cols,a,b,ink,bandc) in enumerate([(('#8b2f28','#a13a2d','#b34a36'),'原野','机 油','#f7ead0','#e2b45c'),(('#2c5a68','#356b78','#427e88'),'西风','齿 轮 油','#f3e7c8','#c8573c'),(('#c79a48','#d6ab58','#e2bd6c'),'牧马','黄 油','#5a2d28','#5a2d28'),(('#4c6b4c','#5b7d58','#6d8f67'),'清泉','冷 却 液','#f3e7c8','#e6d6a4')]):
    w,h=300,190; im,f,u=board(w,h,list(cols),450+i*10); im[14:26]=hexc(bandc); im[h-26:h-14]=hexc(bandc)
    for o in (75,225): cv2.ellipse(im,(o,92),(58,46),0,0,360,[float(v) for v in hexc(bandc)*.35+hexc(cols[0])*.65],-1,cv2.LINE_AA)
    im=mixc(im,ink,textmask(w,h,[(a,o,80,44,True,True) for o in (75,225)]+[(b,o,122,19) for o in (75,225)])); im=chips(im,sstep(.80,.815,f),u); im=mixc(im,'#33262a',drips(h,w,9,455+i,.3,1,(3,12))*.5); place('tin%d'%i,im)
# cardboard
for i,t in enumerate(['滤 芯','皮 带']):
    im=ramp(fbm(180,240,5,480+i,4),['#a98058','#b88f64','#c69e72']); im=strokes(im,260,60,8,0,.05,5,481+i); im[82:98]=im[82:98]*.55+hexc('#d9c49a')*.45; im=mixc(im,'#6b3d30',textmask(240,180,[(t,120,48,38),('西原 07',176,146,18)])*.85); place('carton%d'%i,im)
# brick
w,h=520,384; im=np.zeros((h,w,3),np.float32)+hexc('#a59a88'); im=strokes(im,900,20,8,0,1.5,7,490); r=np.random.default_rng(491)
for j in range(12):
    for i in range(-1,6):
        x0=i*104+(j%2)*52+3; y0=j*32+3; c=hexc(['#8d4a39','#9d5640','#a8654a','#7f4438','#b0745a'][r.integers(5)])+r.normal()*6
        cv2.fillPoly(im,[np.array([[x0+r.integers(4),y0+r.integers(3)],[x0+97-r.integers(4),y0+r.integers(3)],[x0+97-r.integers(4),y0+26-r.integers(3)],[x0+r.integers(4),y0+26-r.integers(3)]])],[float(v) for v in c],cv2.LINE_AA); cv2.line(im,(x0+4,y0+3),(x0+92,y0+3),[float(v) for v in np.clip(c+34,0,255)],2,cv2.LINE_AA); cv2.line(im,(x0+4,y0+25),(x0+92,y0+25),[float(v) for v in c*.62],2,cv2.LINE_AA)
im=strokes(im,2400,24,8,0,.5,7,492,alpha=.45); im=mixc(im,'#d8cdb6',sstep(.72,.85,fbm(h,w,8,493,4))*.6); place('brick',im)
# rubber, tread, sidewall
im=ramp(fbm(64,512,16,500,4),['#2b2a32','#34333b','#3e3d44']); 
for k in range(32): x=k*16; cv2.line(im,(x,0),(x+9,30),[24,23,30],4,cv2.LINE_AA); cv2.line(im,(x+9,34),(x,64),[24,23,30],4,cv2.LINE_AA); cv2.line(im,(x+3,0),(x+12,30),[86,84,90],1,cv2.LINE_AA)
im[30:34]=[24,23,30]; place('tread',im)
im=ramp(fbm(48,512,10,505,4),['#2d2c34','#373640','#42414a']); im=mixc(im,'#6a6870',textmask(512,48,[('西 风  175 R14',130,24,24),('西 风  175 R14',390,24,24)])*.6); im[3:5]+=26; im[43:45]+=18; place('sidewall',im)
# gauge, clock, radio, plug board
def dial(n,lab,seed,hands,ticks=12,bg='#eadfbe'):
    c=np.zeros((n,n,3),np.float32)+hexc(bg); m=n/2
    for k in range(ticks): a=k/ticks*6.2832; cv2.line(c,(int(m+np.sin(a)*m*.74),int(m-np.cos(a)*m*.74)),(int(m+np.sin(a)*m*.88),int(m-np.cos(a)*m*.88)),[60,52,54],3,cv2.LINE_AA)
    for a,L,wd in hands: cv2.line(c,(int(m),int(m)),(int(m+np.sin(a)*m*L),int(m-np.cos(a)*m*L)),[150,52,40] if wd<3 else [44,40,46],wd,cv2.LINE_AA)
    c=mixc(c,'#4a4040',textmask(n,n,[(lab,m,m*1.42,n//9)])); return mixc(c,'#96764f',sstep(.6,1,fbm(n,n,4,seed,3))*.35)
place('clock',dial(150,'西原',510,[(1.95,.5,6),(4.3,.72,4),(3.4,.76,2)])); place('gauge',dial(110,'kPa',512,[(4.2,.74,2)],16,'#e9e6d6'))
im=ramp(fbm(110,190,6,515,3),['#5b3a2c','#6c4735','#7c553f']); cv2.rectangle(im,(10,12),(112,98),[196,176,132],-1); 
for k in range(11): cv2.line(im,(16,20+k*7),(106,20+k*7),[120,98,70],2,cv2.LINE_AA)
cv2.rectangle(im,(122,14),(180,46),[236,214,150],-1); 
for k in range(9): cv2.line(im,(126+k*6,20),(126+k*6,28 if k%2 else 34),[90,60,44],1,cv2.LINE_AA)
cv2.line(im,(146,16),(146,44),[176,52,40],2,cv2.LINE_AA)
for a in (136,166): cv2.circle(im,(a,74),12,[214,196,150],-1,cv2.LINE_AA); cv2.circle(im,(a,74),12,[70,48,38],2,cv2.LINE_AA); cv2.line(im,(a,74),(a+6,65),[70,48,38],3,cv2.LINE_AA)
place('radio',im)
w,h=640,200; im=ramp(fbm(h,w,6,520,4),['#3f6660','#4a746c','#568178']); im=strokes(im,800,60,10,0,.2,5,521)
for a in range(16,w,24):
    for b in range(16,h,24): cv2.circle(im,(a,b),3,[34,52,52],-1,cv2.LINE_AA)
place('pegboard',im)
# cloth
for n,cols,seed in (('blanket',['#8e4038','#a14c40','#b25c4a'],530),('canvas',['#5f6b4d','#6d7a58','#7c8964'],531)):
    im=ramp(fbm(200,240,6,seed,4),cols); 
    if n=='blanket':
        for k in range(0,240,48): im[:,k:k+14]=im[:,k:k+14]*.6+hexc('#e0b878')*.4
        for k in range(0,200,48): im[k:k+14]=im[k:k+14]*.65+hexc('#3f4a58')*.35
    im=strokes(im,900,18,4,.5,.9,6,seed+3); place(n,im)
im=np.zeros((90,300,3),np.float32); x=0; r=np.random.default_rng(540)
while x<300:
    b=int(12+r.random()*16); c=hexc(['#8d4a39','#3f6660','#c79a48','#d9c9a4','#4a5568','#6d7a58'][r.integers(6)]); im[:,x:x+b]=c; im[:,x:x+2]*=.6; im[12:16,x+3:x+b-2]=hexc('#e9d9ae'); im[60:63,x+3:x+b-2]=hexc('#e9d9ae'); x+=b
place('books',strokes(im,300,20,5,1.57,.1,6,541))
im=np.zeros((60,512,3),np.float32)+hexc('#e0ad3f')
for k in range(-1,9): cv2.fillPoly(im,[np.array([[k*64,60],[k*64+32,60],[k*64+62,0],[k*64+30,0]])],[48,46,54],cv2.LINE_AA)
place('hazard',chips(strokes(im,300,40,8,0,.3,6,545),sstep(.78,.8,fbm(60,512,30,546,4)),np.zeros((60,512,3))+hexc('#8a7a68')))
im=np.zeros((90,90,3),np.float32)+hexc('#b98a5c')
for k in range(9,1,-1): cv2.circle(im,(42,48),k*7,[150-k%2*24,106-k%2*18,68-k%2*10],-1,cv2.LINE_AA)
place('endgrain',im)
im=ramp(fbm(200,520,7,547,4),['#9fbcbf','#b1cbca','#c4d9d3','#d8e6dc']); im=strokes(im,700,90,6,0,.12,7,548)
for k in range(26): xx=rng.random()*520; line(im,[(xx,rng.random()*200),(xx+40+rng.random()*110,rng.random()*200)],'#e9f2ea',2,.45)
place('film',im)
# ---- alpha art ----
def leafblob(w,h,kind,seed):
    r=np.random.default_rng(seed); c=np.zeros((h*2,w*2,3),np.float32)+hexc('#4a5a38'); a=np.zeros((h*2,w*2),np.float32); H,Wd=h*2,w*2
    def poly(P,col): cv2.fillPoly(c,[np.round(P).astype(np.int32)],[float(v) for v in col],cv2.LINE_AA); cv2.fillPoly(a,[np.round(P).astype(np.int32)],1.,cv2.LINE_AA)
    if kind=='ivy':
        for s in range(7):
            x=Wd*(.14+.12*s)+r.normal()*8; L=H*(.55+.4*r.random()); pts=[(x+18*np.sin(k*.5+s),k*L/16) for k in range(17)]; cv2.polylines(a,[np.array(pts,np.int32)],False,1.,4,cv2.LINE_AA); 
        N=sorted([(r.random(),r.random()**.8,r.random()) for _ in range(150)],key=lambda q:q[2])
        for u,v,q in N:
            x=Wd*(.07+.86*u); y=H*(.04+.90*v*(.62+.38*np.sin(u*9+seed)**2)); s=26*(.7+.6*r.random()); t=r.normal()*.5
            col=hexc(['#2f4a34','#3f5f3a','#567a3f','#76954a','#9db25a','#b8a04e'][min(5,int(q*5+r.random()*1.2))]); B=np.array([[0,-.5],[.35,-.62],[.62,-.2],[.46,.1],[.3,.35],[0,.95],[-.3,.35],[-.46,.1],[-.62,-.2],[-.35,-.62]])*s
            Q=B@np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]])+[x,y]; poly(Q,col); m=Q.mean(0); poly(np.array([Q[0],Q[1],Q[2],Q[3],Q[5]]),np.clip(col+20,0,255)); cv2.line(c,tuple(np.int32(Q[0])),tuple(np.int32(Q[5])),[float(v) for v in col*.72],2,cv2.LINE_AA)
    elif kind=='grass':
        for k in range(74):
            x=Wd*(.10+.8*r.random()); t=(r.random()-.5)*Wd*.42; L=H*(.35+.6*r.random()); b=5+r.random()*7; P=[];Qq=[]
            for u in np.linspace(0,1,9): px=x+t*u*u; py=H-L*u*(1-.12*u); bb=b*(1-u)**.7; P.append([px-bb,py]);Qq.append([px+bb,py])
            col=hexc(['#4f6638','#6b7f40','#8f9a4c','#b5ab5c','#d2bf74'][r.integers(5)]); poly(np.array(P+Qq[::-1]),col); poly(np.array(P+[[p[0]+2,p[1]] for p in P[::-1]]),np.clip(col+26,0,255))
    else:
        for k in range(130):
            x=Wd*(.5+r.normal()*.2); y=H*(.5+r.normal()*.2); s=9+9*r.random(); t=r.random()*6.3; B=np.array([[0,-1],[.5,0],[0,1.2],[-.5,0]])*s; poly(B@np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]])+[x,y],hexc(['#8a6a3c','#a98548','#6d5a38','#7f7f45','#b8955a'][r.integers(5)]))
    c=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); return c,a
for n,k,s,w,h in (('ivy0','ivy',1,300,300),('ivy1','ivy',2,300,300),('grass0','grass',3,260,220),('grass1','grass',4,260,220),('litter','litter',5,240,240)): place(n,*leafblob(w,h,k,s))
yy,xx=np.mgrid[-1:1:256j,-1:1:256j].astype(np.float32); rad=np.hypot(xx,yy)
n=fbm(256,256,5,560,4); a=sstep(.95,.55,rad+(n-.5)*.7); place('stain',np.zeros((256,256,3),np.float32)+hexc('#2c2a33')+(n[...,None]*14),a*(.35+.5*sstep(.3,.8,n)))
n=fbm(256,256,4,570,5); ring=np.exp(-((rad+(n-.5)*.5-.6)/.07)**2); place('ring',np.zeros((256,256,3),np.float32)+hexc('#4c4648'),np.clip(ring*.55+.22*sstep(.62,.5,rad+(n-.5)*.5),0,1)*sstep(1,.85,rad))
n=fbm(300,420,6,580,5); gx=np.minimum(np.linspace(0,1,420),np.linspace(1,0,420))[None]; gy=np.minimum(np.linspace(0,1,300),np.linspace(1,0,300)*1.0)[:,None]; e=np.minimum(gx,gy)
place('dirt',ramp(n,['#9aa08e','#b4b49c','#c9c4a6']),np.clip(.10+.75*sstep(.16,0,e+(n-.5)*.16)+.35*drips(300,420,26,581,.2,.9)+.25*sstep(.6,.9,n),0,.92))
im=ramp(fbm(200,160,5,590,4),['#6b3f2f','#8a5238','#a06a46']); place('streak',im,np.clip(drips(200,160,16,591,.4,1,(3,12)),0,1)*.8*sstep(0,.12,np.linspace(0,1,200)[:,None])*sstep(0,.15,np.minimum(np.linspace(0,1,160),np.linspace(1,0,160)))[None])
pack(); print('detail rows used',sy+rowh)
# bleed colour under the alpha edge so mipmaps stay clean
a=D[...,3:]/255; rgb=D[...,:3].copy(); acc=rgb*a; wt=a.copy()
for s in (2,5,12): acc+=cv2.GaussianBlur(rgb*a,(0,0),s)*.02; wt+=cv2.GaussianBlur(a,(0,0),s)[...,None]*.02
D[...,:3]=np.where(a>.98,rgb,acc/np.maximum(wt,1e-4))
Image.fromarray(np.clip(D,0,255).astype(np.uint8)).save(out+'/wg_detail.png')
json.dump({'surface':S,'detail':R,'size':2048},open(out+'/atlas.json','w'),indent=1)
