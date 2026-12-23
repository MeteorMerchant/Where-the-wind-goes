"""W-07 wagon: paints one 2048 x 4096 RGBA atlas. Everything is drawn here from noise, brush strokes and type.
No photograph, scan or generated picture is used. Lettering: Noto CJK (SIL OFL 1.1).
    python3 textures.py   -> textures/w07.png, textures/atlas.json
top    : the two body sides, painted as one sheet each, in true car coordinates (z along U, y down V)
middle : trim strips, 512 px per metre, each tiles along U (2048 px = 4 m)
bottom : unique art (roof, hood, lamps, dial, radio, labels, luggage, dirt on glass)"""
import json
from paint import *
from PIL import Image, ImageDraw, ImageFont
out=here+'/textures'; H=4096
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'
def fnt(px,w='Bold'): return ImageFont.truetype(FONT%w,px,index=2)
A=np.zeros((H,W,4),np.float32); A[...,3]=255; S={};R={};cur=0
def put(name,img):
    global cur; h=img.shape[0]; A[cur:cur+h,:,:3]=np.clip(img,0,255); S[name]=[cur,h]; cur+=h
GOLD=['#a06a24','#bd8129','#d39a35','#e2ae47','#edc468']
RUST=['#4a2d2c','#6f3d2d','#955333','#b06c3c','#c98a50']
PRIMER=['#8a8580','#9c968c','#ada598']
def body_wear(im,h,w,edge,seed,amt=1.,px=476):
    """edge: 0..1 closeness to seams, arches and sills. Rust eats in from there; primer shows at its rim."""
    f=fbm(h,w,max(4,int(w/110)),seed,5,.62); g=fbm(h,w,max(4,int(w/28)),seed+1,4,.6)
    m=f*.62+g*.38+edge*.42*amt
    prim=ramp(fbm(h,w,max(4,w//60),seed+3,3),PRIMER); rust=ramp(fbm(h,w,max(4,w//40),seed+2,5,.65),RUST); rust=strokes(rust,int(h*w/500),16,7,0,1.5,9,seed+4)
    im=mixc(im,'#b5763a',sstep(.70,.86,m)*.40)                       # stained halo
    im=chips(im,sstep(.845,.86,m),prim,'#ffe9b8'); im=chips(im,sstep(.90,.915,m),rust,'#e9c48a','#33262b'); return im
def scratches(im,n,seed,L=(20,130),ang=.06):
    r=np.random.default_rng(seed); h,w=im.shape[:2]
    for _ in range(n):
        x,y=r.random()*w,r.random()*h; l=L[0]+r.random()*(L[1]-L[0]); a=r.normal()*ang
        line(im,[(x,y+1.5),(x+l,y+1.5+np.sin(a)*l)],'#8a5a28',1,.35); line(im,[(x,y),(x+l,y+np.sin(a)*l)],'#f7deA0'.lower(),1+int(r.random()<.25),.6)
# ================= body sides: z -2.16..2.16, y .95 (top) .. .345 =================
PX=2048/4.32; hs=288
def side(seed,right):
    z=(np.arange(W)+.5)/PX-2.16; y=.95-(np.arange(hs)+.5)/PX; Z,Y=np.meshgrid(z,y); Z=Z.astype(np.float32);Y=Y.astype(np.float32)
    v=fbm(hs,W,9,seed,5); im=ramp(np.clip(v*.62+.19+.16*sstep(.72,.93,Y)-.10*sstep(.62,.40,Y),0,1),GOLD)
    im=strokes(im,3000,110,13,0,.05,7,seed+1); im=strokes(im,1300,40,10,0,.5,9,seed+2)
    if not right: # a replacement rear door from a paler wagon, never repainted
        k=((Z>.365)&(Z<1.705)).astype(np.float32); im=mixc(im,ramp(fbm(hs,W,14,seed+9,4),['#c9a865','#d8ba7a','#e4ca90']),k*.80)
    else: # front wing in grey-green primer, brushed on by hand
        k=((Z<-1.0)).astype(np.float32); pr=strokes(ramp(fbm(hs,W,16,seed+9,4),['#77897a','#879888','#98a795']),2400,60,15,0,.35,8,seed+10); im=mixc(im,pr,k*sstep(.12,.26,fbm(hs,W,30,seed+11,4)+.4*sstep(-1.0,-1.12,Z)))
    # coach stripe: faded petrol with a cream hairline, flaking
    st=sstep(.6605,.663,Y)*sstep(.7025,.700,Y); keep=1-sstep(.70,.72,fbm(hs,W,60,seed+12,4)); im=mixc(im,ramp(fbm(hs,W,30,seed+13,3),['#2f5a5a','#3c6b68','#4a7a74']),st*keep*.92); im=mixc(im,'#f0dfb4',sstep(.708,.7095,Y)*sstep(.7145,.713,Y)*keep*.85)
    # painted light: a rubbed shoulder and a cool shade under it
    im=mixc(im,'#fbe4a4',.38*np.exp(-((Y-.868)/.010)**2)*(.4+.6*fbm(hs,W,40,seed+14,3))); im=mixc(im,'#8c6440',.22*np.exp(-((Y-.835)/.018)**2)); im=mixc(im,'#6b4a52',.20*sstep(.56,.40,Y))
    e=np.zeros_like(Y)
    for c in (-1.395,1.425): d=np.hypot(Z-c,Y-.35); e=np.maximum(e,sstep(.50,.385,d))
    e=np.maximum(e,sstep(.50,.385,Y))
    for c in (-1.0,.365,1.705): e=np.maximum(e,np.exp(-((Z-c)/.022)**2)*sstep(.80,.42,Y)*.95)
    e=np.maximum(e,.62*sstep(.905,.94,Y)); im=body_wear(im,hs,W,e,seed+20,.66)
    im=mixc(im,'#8a5433',drips(hs,W,54,seed+30,.12,.62,(2,8))*.42)
    mud=fbm(hs,W,26,seed+31,4); im=mixc(im,'#8b7355',np.clip(sstep(.54,.36,Y+.10*(mud-.5)),0,1)*.62); im=mixc(im,'#a8906c',(sstep(.60,.40,Y)*(noise(hs,W,400,seed+32)>.86))*.55)
    scratches(im,46,seed+33)
    for c in (.31,1.20): # hands have opened these doors for forty years
        d=np.hypot((Z-c)/.12,(Y-.79)/.05); im=mixc(im,'#c79a55',.35*sstep(1.1,.3,d))
    return im
put('sideL',side(101,False)); put('sideR',side(202,True))
# ================= strips, 512 px / m =================
def strip_noise(h,c,s,cols,n=1200,L=60,B=9,ang=0,sp=.25,val=6,o=4): return strokes(ramp(fbm(h,W,c,s,o),cols),n,L,B,ang,sp,val,s+1)
im=strip_noise(160,10,301,GOLD,2600,90,12,0,.12,7); e=np.maximum(sstep(.10,0,np.linspace(0,1,160)),sstep(.90,1,np.linspace(0,1,160)))[:,None]*np.ones((1,W)); im=body_wear(im,160,W,e*.55,310,.8); scratches(im,40,311); put('gold',im)
im=strip_noise(64,18,320,['#20262c','#2a3137','#343b40','#40474a'],700,80,5,0,.05,4); im=mixc(im,'#7f7a70',sstep(.80,.95,fbm(64,W,40,321,4))*.35); 
for i in range(40): x=rng.random()*W; line(im,[(x,rng.random()*64),(x+5,rng.random()*64)],'#171b20',1,.6)
put('rubber',im)
im=strip_noise(64,14,325,['#7d8488','#9aa09f','#b9bab1','#d3d0c2'],800,120,5,0,.04,6); g_=np.linspace(0,1,64)[:,None]; im=mixc(im,'#f2ecd9',.55*np.exp(-((g_-.25)/.07)**2)*np.ones((1,W))); im=mixc(im,'#4c5963',.40*np.exp(-((g_-.55)/.10)**2)*np.ones((1,W))); im=chips(im,sstep(.86,.88,fbm(64,W,46,326,5,.62)),ramp(fbm(64,W,60,327,3),RUST)); put('chrome',im)
im=strip_noise(192,12,330,['#26504f','#2f5d5a','#3a6c66','#477b72'],2600,34,9,0,1.2,5); im=mixc(im,'#1f3f42',(noise(192,W,512,331)>.80)*.30); im=mixc(im,'#6f9a8b',sstep(.72,.95,fbm(192,W,26,332,5))*.45)
for i in range(9): crack(im,rng.random()*W,rng.random()*192,rng.random()*6,9+rng.integers(12),'#1d3437','#7ca79a',seed=340+i,step=8,wid=1)
put('vinyl',im)
im=strip_noise(128,16,350,['#4a2d28','#5e3a30','#73493a','#8a5c47'],1800,26,9,0,1.3,6); 
for i in range(46): crack(im,rng.random()*W,rng.random()*128,rng.normal()*.5+rng.integers(2)*3.14,4+rng.integers(8),'#2f1e20','#a87a5c',seed=360+i,step=7,wid=1)
put('leather',im)
# striped seat cloth: warp stripes run along U so that a cushion shows them front to back
h=256; y=(np.arange(h)+.5)/h; im=np.zeros((h,W,3),np.float32); bands=[('#7e2f2b',.16),('#a5483a',.07),('#d8a45c',.025),('#8d382f',.13),('#5b2529',.05),('#c9805a',.03),('#8d382f',.10),('#33585a',.055),('#e2c694',.018),('#33585a',.055),('#8d382f',.13),('#d8a45c',.025),('#a5483a',.07),('#5b2529',.082)]
t=0
for c,b in bands: m=(y>=t)&(y<t+b); im[m]=hexc(c); t+=b
im=im*(.86+.28*fbm(h,W,22,380,4))[...,None]; im=strokes(im,3600,20,4,0,.10,8,381,alpha=.6)
wv=((np.arange(W)//2)%2)[None]*.07+((np.arange(h)//2)%2)[:,None]*.05; im*=(1.03-wv)[...,None]; im=mixc(im,'#d9b48c',sstep(.70,.92,fbm(h,W,15,383,5))*.30); im=mixc(im,'#4a2428',sstep(.80,.95,fbm(h,W,9,384,4))*.35); put('cloth',im)
im=strip_noise(128,14,390,['#a79878','#b8a988','#c7b999','#d3c7aa'],2000,36,8,0,1.4,4); im=im*(1.02-.05*((np.arange(W)//3)%2)[None,:,None]-.04*((np.arange(128)//3)%2)[:,None,None]); im=mixc(im,'#8b7355',sstep(.66,.9,fbm(128,W,8,391,5))*.38); put('headliner',im)
im=strip_noise(128,18,400,['#373c41','#434849','#505350','#5f5f57'],4200,9,5,0,1.6,9); im=mixc(im,'#8d7a5d',sstep(.62,.9,fbm(128,W,14,401,5))*.50); im=mixc(im,'#a3946f',(noise(128,W,600,402)>.90)*.5); put('carpet',im)
def wood(h,seed,cols,rows):
    im=np.zeros((h,W,3),np.float32); b=h//rows
    for k in range(rows):
        v=fbm(b,W,5,seed+k*7,4); gy=np.linspace(0,1,b)[:,None]; gr=.5+.5*np.sin((gy*7+v*6+fbm(b,W,3,seed+60+k,2)*5)*3.1); t=ramp(v*.45+gr*.55,cols); t=strokes(t,500,170,3,0,.025,8,seed+70+k)
        if rows>1: t*=(.90+.05*k); t[:2]*=.45; t[2:4]=t[2:4]*.9+30
        im[k*b:k*b+b]=t
    return im
im=wood(96,410,['#5b3324','#74432d','#8f5838','#a96f47'],1); im=mixc(im,'#d8a56d',.35*np.exp(-((np.linspace(0,1,96)-.18)/.05)**2)[:,None]*np.ones((1,W))); im=chips(im,sstep(.88,.90,fbm(96,W,40,415,5)),strip_noise(96,30,416,['#a88560','#bb9871'],200),'#e6c196'); put('veneer',im)
put('timber',wood(128,430,['#7d5e49','#91705a','#a78468','#bb9a79'],2))
def canvas(h,s,cols): im=strip_noise(h,16,s,cols,1800,30,7,0,1.3,6); return im*(1.04-.07*((np.arange(W)//2)%2)[None,:,None]-.06*((np.arange(h)//2)%2)[:,None,None])
put('canvasR',canvas(96,440,['#743430','#8a413a','#a05147','#b06455'])); put('canvasG',canvas(96,445,['#46564a','#546657','#647765','#768874'])); put('canvasB',canvas(96,447,['#8f7850','#a58c60','#b99f72','#c9b288']))
im=strip_noise(64,22,450,['#b99a62','#c9ab72','#d8bc84','#e3cb98'],800,40,6,0,.1,5); im=im*(1.03-.10*((np.arange(W)//3)%2)[None,:,None]); im[:3]*=.7; im[-3:]*=.75; put('tape',im)
im=strip_noise(48,20,455,['#3c3a3e','#4a474a','#59554f'],600,30,4,0,.1,5); im=im*(1.05-.16*((np.arange(W)//4)%2)[None,:,None]); im[4:8]=hexc('#9b6a4c'); im[-8:-4]=hexc('#9b6a4c'); put('web',im)
im=strip_noise(96,18,460,['#cfcac0','#dcd7cc','#e9e4d8','#f3efe4'],1000,60,8,0,.2,5); im=chips(im,sstep(.86,.88,fbm(96,W,36,461,5,.62)),ramp(fbm(96,W,50,462,3),RUST),'#ffffff'); put('white',im)
im=strip_noise(64,20,470,['#4e5557','#626a6b','#787f7d','#8f938c'],700,60,5,0,.1,6); im=mixc(im,'#7a4b35',sstep(.70,.92,fbm(64,W,30,471,5))*.75); put('steel',im)
h=96; gx=np.arange(W)[None]*np.ones((h,1)); gy=np.arange(h)[:,None]*np.ones((1,W)); im=strip_noise(h,24,480,['#25282c','#2e3134','#393b3b'],500,20,6,0,1,4)
cut=((gx+gy*.55+6*np.sin(gy/9))%32<5)|(np.abs(gy-30)<2.6)|(np.abs(gy-66)<2.6); im=mixc(im,'#111317',cut*.9); im=mixc(im,'#75695a',(~cut)*sstep(.55,.9,fbm(h,W,20,482,4))*.45); put('tread',im)
print('strips end',cur)
# ================= unique art =================
Q={}
def place(name,rgb,a=None): Q[name]=[rgb,a]
def text(im,s,xy,px,col,w='Bold',anchor='mm',alpha=1.,sq=1.):
    t=Image.new('L',(im.shape[1],im.shape[0]),0); d=ImageDraw.Draw(t); d.text(xy,s,font=fnt(px,w),fill=255,anchor=anchor); m=np.asarray(t,np.float32)/255; return mixc(im,col,m*alpha)
def worn(im,seed,amt=.78,under=RUST): h,w=im.shape[:2]; return chips(im,sstep(amt,amt+.015,fbm(h,w,max(4,w//34),seed,5,.62)),ramp(fbm(h,w,max(4,w//30),seed+1,3),under),'#fff2d0')
HIDE=['#a98463','#bd9a76','#cbab86'];PAP=['#cfc2a2','#dccfae','#e6dab9']
def panel(w,h,seed,ew=1.,vert=False,cols=GOLD):
    v=fbm(h,w,6,seed,5); im=ramp(np.clip(v*.6+.30,0,1),cols); im=strokes(im,int(w*h/260),90,13,np.pi/2 if vert else 0,.10,7,seed+1); im=strokes(im,int(w*h/700),36,11,0,.8,9,seed+2)
    yy=np.linspace(-1,1,h)[:,None];xx=np.linspace(-1,1,w)[None]; e=np.maximum(sstep(.88,1,np.abs(yy)),sstep(.93,1,np.abs(xx))); return im,e*ew
# roof: U = z (front left), V = x. Long summers bleached the middle.
im,e=panel(1000,592,500); im=mixc(im,'#f3dda0',.50*sstep(.35,.85,fbm(592,1000,5,505,5))); 
for k in range(1,6): x=int(k*1000/6); im[:,x-9:x-3]=im[:,x-9:x-3]*.80; im[:,x+3:x+8]=im[:,x+3:x+8]*.88+30
im=mixc(im,'#9b7a4c',sstep(.70,.92,fbm(592,1000,18,506,5))*.35); im=body_wear(im,592,1000,e*.55,510,.9); scratches(im,60,511); place('roof',cv2.resize(im.astype(np.float32),(900,532),interpolation=cv2.INTER_AREA))
im,e=panel(704,320,520); im=mixc(im,'#f3dda0',.40*sstep(.45,.9,fbm(320,704,5,525,5))); im=body_wear(im,320,704,e*.6,530,1.); scratches(im,40,531,(10,70),.6)
for (x,y,r) in ((520,90,46),(180,220,34)): # soft hail dents
    Yy,Xx=np.mgrid[0:320,0:704]; d=np.hypot((Xx-x)/r,(Yy-y)/(r*.7)); im=mixc(im,'#8d6330',.30*np.exp(-((d-.55)/.3)**2)*(Yy<y)); im=mixc(im,'#fbe6a8',.35*np.exp(-((d-.6)/.3)**2)*(Yy>y))
place('hood',im)
im,e=panel(704,190,540); im=body_wear(im,190,704,e*1.1,545,1.); im=mixc(im,'#8b7355',.55*sstep(.62,1,np.linspace(0,1,190)[:,None]+.2*(fbm(190,704,12,546,4)-.5))); 
for i in range(26): x,y=rng.random()*704,60+rng.random()*125; cv2.circle(im,(int(x),int(y)),1+int(rng.random()*2),[120,80,50],-1,cv2.LINE_AA)
place('nose',im)
im,e=panel(704,208,560); im=body_wear(im,208,704,e*.75,565,1.); im=mixc(im,'#8a5433',drips(208,704,18,566,.2,.8,(3,9))*.5); im=mixc(im,'#8b7355',.60*sstep(.58,1,np.linspace(0,1,208)[:,None]+.2*(fbm(208,704,12,567,4)-.5))); place('tail',im)
# --- lamps
def disc(n): yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32); return xx,yy,np.hypot(xx,yy)
xx,yy,rr=disc(224); im=ramp(fbm(224,224,6,600,3)*.4+.6*(1-rr),['#9b9d94','#c9c6b2','#eee2ba','#fff3cf']); im=mixc(im,'#8f9a9a',.45*(np.abs((xx*9)%1-.5)<.10)*(rr<.86)); im=mixc(im,'#8f9a9a',.30*(np.abs((yy*4)%1-.5)<.06)*(rr<.86)); im=mixc(im,'#fffbe6',.8*np.exp(-(((xx+.3)/.22)**2+((yy+.38)/.12)**2))); im=mixc(im,'#c98f45',.7*np.exp(-((rr-.28)/.09)**2)*.5); im=mixc(im,'#7b6a55',sstep(.78,1,rr+.2*(fbm(224,224,8,601,4)-.5))*.55); im=np.where((rr>.90)[...,None],hexc('#5c6468'),im); crack(im,150,40,1.4,10,'#6d7a7c','#ffffff',seed=9,step=11,wid=1); place('lamp',im)
def lens(w,h,cols,seed,cells=(14,0)):
    im=ramp(np.linspace(1,.15,h)[:,None]*np.ones((1,w))*.7+.3*fbm(h,w,5,seed,3),cols); gx=np.arange(w); im=im*(1-.24*(gx%cells[0]<2))[None,:,None]; im[:4]*=.6; im[-4:]*=.6; im[:,:4]*=.6; im[:,-4:]*=.6; return mixc(im,'#fff4d2',.35*np.exp(-((np.linspace(0,1,h)-.22)/.06)**2)[:,None]*np.ones((1,w)))
place('amber',lens(120,150,['#8a4318','#c26a1f','#e9973a','#f8c46d'],610))
im=np.concatenate([lens(110,150,['#8a4318','#c26a1f','#e2903a'],612),lens(150,150,['#6d1c1f','#9c2a25','#c23f2f','#dd6a4c'],613),lens(76,150,['#a59c8c','#cfc6b2','#ece2c8'],614)],1); crack(im,200,30,1.2,9,'#4a1518','#f0a088',seed=12,step=10,wid=1); place('taillamp',im)
# --- wheels
xx,yy,rr=disc(384); th=np.arctan2(yy,xx); im=ramp(fbm(384,384,9,620,4),['#26292d','#303337','#3b3d3e','#474743']); im=strokes(im,900,24,6,0,1.6,5,621)
for r_,c_,w_ in ((.965,'#15171b',.010),(.86,'#16181c',.007),(.665,'#17191d',.010),(.90,'#5a5852',.005)): im=mixc(im,c_,np.exp(-((rr-r_)/w_)**2)*.8)
im=mixc(im,'#16181c',((np.floor(th*48/np.pi)%2)==0)*(rr>.90)*.55); im=mixc(im,'#8d7a5d',sstep(.55,.9,fbm(384,384,12,622,5))*.40)
pil=Image.fromarray(np.clip(im,0,255).astype(np.uint8))
for k,ch in enumerate('W I L D W I N D   · 175 R14 ·  '):
    for o in (0,np.pi):
        a=-np.pi/2+(k-15)*.088+o; t=Image.new('L',(40,40),0); ImageDraw.Draw(t).text((20,20),ch,font=fnt(24,'Black'),fill=215,anchor='mm'); t=t.rotate(-np.degrees(a)-90,resample=Image.BICUBIC); pil.paste((150,143,126),(int(192+np.cos(a)*.765*192-20),int(192+np.sin(a)*.765*192-20)),t)
place('sidewall',cv2.resize(np.asarray(pil,np.float32),(320,320),interpolation=cv2.INTER_AREA))
xx,yy,rr=disc(288); th=np.arctan2(yy,xx); im=ramp(fbm(288,288,7,630,4)*.5+.5*np.clip(.5-yy*.4-xx*.2,0,1),['#7b7d78','#9c9b91','#bab6a6','#d6cfb9']); im=strokes(im,600,24,6,0,1.6,5,631)
sl=np.zeros_like(rr)
for k in range(10): a=k*np.pi/5; cx,cy=.66*np.cos(a),.66*np.sin(a); u=(xx-cx)*np.cos(a)+(yy-cy)*np.sin(a); v=-(xx-cx)*np.sin(a)+(yy-cy)*np.cos(a); sl=np.maximum(sl,sstep(1.12,.92,np.sqrt((u/.115)**2+(v/.085)**2)))
im=chips(im,sl,np.zeros_like(im)+hexc('#23262b'),'#f1ead4'); im=mixc(im,'#5c6063',np.exp(-((rr-.46)/.02)**2)*.8); im=mixc(im,'#5c6063',np.exp(-((rr-.90)/.02)**2)*.9)
for k in range(5):
    a=k*2*np.pi/5+.3; cx,cy=int(144+.30*144*np.cos(a)),int(144+.30*144*np.sin(a)); cv2.circle(im,(cx,cy),9,[70,72,74],-1,cv2.LINE_AA); cv2.circle(im,(cx-1,cy-1),6,[190,180,158],-1,cv2.LINE_AA)
im=mixc(im,'#7b4a32',sstep(.66,.90,fbm(288,288,13,632,5)+.12*sl)*.75); im=mixc(im,'#8d7a5d',sstep(.6,1,rr)*.25); place('rim',cv2.resize(im.astype(np.float32),(256,256),interpolation=cv2.INTER_AREA))
# --- cockpit
n=256; xx,yy,rr=disc(n); im=ramp(fbm(n,n,6,640,3),['#26302f','#2d3837','#35413f']); im=mixc(im,'#141a1c',sstep(.82,.98,rr))
big=Image.new('RGB',(n*3,n*3)); big.paste(Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((n*3,n*3))); d=ImageDraw.Draw(big); c=n*1.5
for k in range(21): # pose(): angle = 2.1 - 4.2 * v/100, anticlockwise from twelve
    a=2.1-4.2*k/20; ux,uy=-np.sin(a),-np.cos(a); m=k%2==0; r0=c*(.70 if m else .77); col=(233,214,170) if k<17 else (214,112,72); d.line([(c+ux*r0,c+uy*r0),(c+ux*c*.86,c+uy*c*.86)],fill=col,width=13 if m else 6)
    if k%4==0: d.text((c+ux*c*.52,c+uy*c*.52),str(k*5),font=fnt(82),fill=(233,214,170),anchor='mm')
d.text((c,c*1.50),'km/h',font=fnt(60),fill=(190,176,142),anchor='mm'); d.text((c,c*1.72),'机 械 备 用',font=fnt(34),fill=(150,150,126),anchor='mm')
im=np.asarray(big.resize((n,n),Image.LANCZOS),np.float32).copy(); im=mixc(im,'#8d8a72',sstep(.70,.95,fbm(n,n,10,641,5))*.22); place('speedo',im)
im=ramp(fbm(128,340,7,650,4),['#2b3335','#333c3d','#3d4646']); im[:5]=hexc('#5b6462');im[-5:]=hexc('#1d2325'); im=text(im,'光学投影  OPTICS',(170,28),25,'#d8c79d'); 
for k,s in enumerate(('投影','亮度','除雾')): im=text(im,s,(62+k*108,108),21,'#a9b094')
place('optics',worn(im,651,.93))
im=ramp(fbm(80,260,6,655,4),['#8f8a78','#a8a28d','#beb7a0']); im=text(im,'W–07',(66,40),34,'#33383a','Black'); im=text(im,'旷野民用工程',(186,27),17,'#3f4444'); im=text(im,'1.6 L · 5 座',(186,54),15,'#4c5150'); 
for x in (9,250): cv2.circle(im,(x,40),5,[84,82,78],-1,cv2.LINE_AA)
place('maker',worn(im,656,.92))
# radio: the band is still lit by a tired bulb
w,h=520,200; im=ramp(fbm(h,w,8,660,4),['#25292d','#2d3135','#363a3d']); im=strokes(im,300,50,8,0,.1,4,661); cv2.rectangle(im,(96,18),(424,82),[20,24,26],-1); gl=np.zeros((h,w),np.float32); gl[22:78,100:420]=1; im=mixc(im,ramp(fbm(h,w,5,662,3)*.4+.6*np.linspace(.4,1,w)[None]*np.ones((h,1)),['#7a4c22','#b57a34','#dca650','#f0cb80']),gl*.95)
for k in range(33): x=112+k*9.2; line(im,[(x,40),(x,54 if k%4 else 62)],'#4a3018',2,.9)
for k,s in enumerate(('88','92','96','100','104','108')): im=text(im,s,(122+k*56,32),15,'#4a3018')
line(im,[(268,24),(268,76)],'#c2402b',3,1); im=text(im,'原野之声',(180,71),12,'#5a3a1c')
cv2.rectangle(im,(96,96),(424,180),[16,18,21],-1); cv2.rectangle(im,(104,104),(416,152),[44,48,50],-1); cv2.rectangle(im,(120,110),(400,146),[12,14,16],-1); im=text(im,'磁带',(140,166),14,'#a9b094')
for k in range(5): cv2.rectangle(im,(180+k*46,158),(218+k*46,174),[92,94,90],-1); cv2.rectangle(im,(180+k*46,158),(218+k*46,162),[140,138,126],-1)
for x in (48,472):
    for r_,c_ in ((36,(24,27,30)),(30,(96,96,90)),(22,(58,60,60)),(18,(120,117,106))): cv2.circle(im,(x,52),r_,c_,-1,cv2.LINE_AA)
    line(im,[(x,52),(x+(8 if x<200 else -10),32)],'#efe2be',4,1)
im=text(im,'音量',(48,106),15,'#a9b094'); im=text(im,'调频',(472,106),15,'#a9b094'); place('radio',im)
im=np.zeros((128,220,3),np.float32)+hexc('#262b2f'); 
for k in range(8): im[8+k*14:17+k*14,8:212]=hexc('#3e4546'); im[8+k*14:10+k*14,8:212]=hexc('#69706c'); im[17+k*14:21+k*14,8:212]=hexc('#0f1215')
place('vent',im)
n=160; xx,yy,rr=disc(n); im=np.zeros((n,n,3),np.float32)+hexc('#2c3b3b'); gx,gy=np.meshgrid(np.arange(n)%12-6,np.arange(n)%12-6); im=mixc(im,'#0f1517',sstep(4.2,3.0,np.hypot(gx,gy))*(rr<.86)); im=mixc(im,'#6f8a82',np.exp(-((rr-.92)/.03)**2)*.7); place('speaker',im)
n=128; xx,yy,rr=disc(n); im=ramp(fbm(n,n,6,670,3),['#a77b3c','#c2954e','#d9b26a']); sp=np.abs(((np.arctan2(yy,xx)/np.pi/2+np.log(np.maximum(rr,.03))*.55)%1)-.5); im=mixc(im,'#3a2a26',sstep(.20,.12,sp)*(rr<.74)*(rr>.14)); im=mixc(im,'#5d4326',np.exp(-((rr-.84)/.04)**2)); place('horn',worn(im,671,.93))
im=np.zeros((112,80,3),np.float32)+hexc('#26292d')
for k in range(7): im[8+k*15:16+k*15,6:74]=hexc('#3f4344'); im[8+k*15:10+k*15,6:74]=hexc('#6b6a63')
place('pedal',im)
# --- paper and personal things
def paper(w,h,seed,cols=('#d5c39c','#e2d3ae','#eee2c2')): im=ramp(fbm(h,w,6,seed,4),list(cols)); im=strokes(im,int(w*h/300),24,6,0,1.5,4,seed+1); fib=noise(h,w,w//2,seed+2); return mixc(im,'#a98f6b',(fib>.90)*.30)
im=paper(420,300,680); r=np.random.default_rng(5)
for k,(c,wd) in enumerate((('#8fa98a',26),('#9bbcc0',18),('#c9b07a',30))):
    y=60+k*80; pts=[(x,y+26*np.sin(x/60+k)+r.normal()*6) for x in range(-20,460,30)]; line(im,pts,c,wd,.55)
pts=[(210+34*np.sin(y/46),y) for y in range(-10,320,20)]; line(im,pts,'#7d4a3a',9,.9); line(im,pts,'#e8c27a',4,.95); line(im,[(206,170),(120,120),(20,96)],'#7d4a3a',4,.8); line(im,[(236,196),(330,230),(430,238)],'#7d4a3a',4,.8)
for (x,y,s) in ((232,64,'白草坡'),(96,140,'北线'),(330,250,'水站')): cv2.circle(im,(x-14,y),7,[190,62,44],-1,cv2.LINE_AA); im=text(im,s,(x+(52 if s=='白草坡' else 30),y),22,'#4a3a36')
cv2.circle(im,(218,64),18,[176,46,36],3,cv2.LINE_AA)
for x in (105,210,315): im[:,x-1:x+1]*=.78; im[:,x+1:x+4]=im[:,x+1:x+4]*.9+22
im[149:151]*=.78; place('map',im)
im=ramp(fbm(150,112,5,690,4),['#2f4f52','#3a5d5e','#48706c']); im=text(im,'旅行\n手记',(58,64),26,'#e2cf9e'); im[:,:9]=hexc('#243c40'); im[:,96:100]=hexc('#b5503c'); place('notebook',worn(im,691,.90,PAP))
im=paper(112,130,700,('#e4dcc6','#efe8d5','#f7f1e1')); sky=ramp(np.linspace(0,1,84)[:,None]*np.ones((1,92))*.8+.2*fbm(84,92,4,701,3),['#4d7ba3','#86a9bd','#e0c69c','#d99a62','#6d7a4a']); im[10:94,10:102]=sky; cv2.circle(im,(70,56),7,[250,226,170],-1,cv2.LINE_AA); line(im,[(30,94),(30,58)],'#33303a',2,1); line(im,[(22,64),(38,64)],'#33303a',2,1); im=text(im,'风很大的一天',(56,112),13,'#5a4a48'); place('photo',im)
im=paper(110,110,705,('#dcc26a','#e6cf7d','#efdc98')); 
for k,s in enumerate(('油  32L','✓ 胶带','水 × 2','↑ 看云')): im=text(im,s.replace('✓','·').replace('↑','·'),(10,20+k*24),18,'#4a4340',anchor='lm')
place('note',im)
def sticker(name,w,h,bg,fn): im=np.zeros((h,w,3),np.float32)+hexc(bg); im=fn(im); im[:4]=im[-4:]=hexc('#efe3c4'); im[:,:4]=im[:,-4:]=hexc('#efe3c4'); place(name,worn(im,720+w,.90,PAP))
def st1(im): cv2.circle(im,(80,62),28,[236,178,84],-1,cv2.LINE_AA); cv2.fillPoly(im,[np.array([[0,110],[46,56],[84,96],[116,64],[160,110]])],[62,92,92],cv2.LINE_AA); return text(im,'群山公路 07',(80,94),19,'#f3e6c4')
def st2(im):
    for k in range(3): line(im,[(16+x,34+k*18+7*np.sin(x/14+k)) for x in range(0,120,6)],'#efe3c4',5,1)
    return text(im,'风 吹 向 东',(75,96),20,'#efe3c4')
sticker('stickerA',160,112,'#b5503c',st1); sticker('stickerB',150,112,'#3c6b68',st2)
im=np.zeros((88,140,3),np.float32)+hexc('#39404a'); im[12:52,12:128]=hexc('#e2cf9e'); im=text(im,'公路 A 面',(70,26),18,'#8e3a2f'); cv2.rectangle(im,(34,38),(106,66),[30,32,38],-1); [cv2.circle(im,(x,52),9,[214,204,180],-1,cv2.LINE_AA) for x in (50,90)]; place('cassette',im)
# luggage faces
def case(w,h,cols,seed,strap): 
    im=ramp(fbm(h,w,7,seed,4),cols); im=strokes(im,int(w*h/260),30,8,0,1.2,6,seed+1); im[h//2-2:h//2+2]*=.55
    for x in (w//5,w*4//5): im[:,x-9:x+9]=hexc(strap); im[:,x-9:x-7]*=.7; cv2.rectangle(im,(x-12,h//2-14),(x+12,h//2+12),[178,164,128],-1); cv2.rectangle(im,(x-7,h//2-8),(x+7,h//2+6),[84,66,54],-1)
    for k in range(10,w-8,10): im[8:10,k:k+6]=hexc('#d9bd8c'); im[h-10:h-8,k:k+6]=hexc('#d9bd8c')
    return worn(im,seed+5,.92,HIDE)
place('caseR',case(420,120,['#6d2f2c','#823a34','#98483d'],740,'#4a2f2a')); place('caseG',case(420,110,['#2f5250','#3b625e','#4a746c'],750,'#4a3630'))
n=128; xx,yy,rr=disc(n); im=ramp(fbm(n,n,6,760,3),['#8f7850','#a58c60','#b99f72']); sp=np.abs(((np.arctan2(yy,xx)/np.pi/2+rr*4.4)%1)-.5); im=mixc(im,'#54432f',sstep(.17,.08,sp)); place('roll',im)
im=ramp(fbm(230,170,6,765,4),['#4f6a58','#5e7a66','#708b76']); im=strokes(im,400,60,9,1.57,.1,5,766); line(im,[(18,20),(152,210)],'#45604e',6,.9); line(im,[(152,20),(18,210)],'#45604e',6,.9); line(im,[(20,18),(154,208)],'#8aa58d',2,.9); im=text(im,'水',(85,115),58,'#e6dab4','Black'); place('jerry',worn(im,767,.84))
im=wood(120,770,['#8a6a4e','#a07e5e','#b79370'],3)[:,:300]; im=text(im,'工 程 备 件  07',(150,62),30,'#5a3c30','Black',alpha=.75); place('crate',im)
im=np.zeros((96,344,3),np.float32)+hexc('#e4d7b2'); im=mixc(im,'#cdbd93',fbm(96,344,6,780,4)*.6); im[:5]=im[-5:]=hexc('#33413c'); im[:,:5]=im[:,-5:]=hexc('#33413c'); im=text(im,'W·07',(196,46),68,'#2b3a36','Black'); im=text(im,'旷',(48,48),44,'#a8402f','Black'); [cv2.circle(im,(x,48),4,[90,84,74],-1,cv2.LINE_AA) for x in (14,330)]; place('plate',worn(mixc(im,'#8b7355',sstep(.6,1,np.linspace(0,1,96))[:,None]*np.ones((1,344))*.45),781,.93))
# ---- alpha art for glass
def glass_dirt(w,h,seed,arcs=()):
    n=fbm(h,w,8,seed,5); gx=np.minimum(np.linspace(0,1,w),np.linspace(1,0,w))[None]*w/h; gy=np.minimum(np.linspace(0,1,h),np.linspace(1,0,h))[:,None]; e=np.minimum(gx,gy); a=.03+.50*sstep(.17,0,e+(n-.5)*.16)+.10*sstep(.55,.95,n)+.16*drips(h,w,w//22,seed+1,.1,.7,(2,7)); a+=.12*(noise(h,w,w//5,seed+2)>.93)
    Yy,Xx=np.mgrid[0:h,0:w].astype(np.float32)
    for (cx,cy,r0,r1,a0,a1) in arcs: d=np.hypot(Xx-cx,Yy-cy); t=np.arctan2(cy-Yy,Xx-cx); k=sstep(r0-4,r0+4,d)*sstep(r1+5,r1-5,d)*sstep(a0-.03,a0+.03,t)*sstep(a1+.03,a1-.03,t); a=a*(1-.90*k)+.30*np.exp(-((d-r1-3)/3.)**2)*sstep(a0,a0+.1,t)*sstep(a1,a1-.1,t)
    return ramp(n,['#a39c86','#bdb59b','#d0c7aa']),np.clip(a,0,.75)
# windscreen 1.70 x .62 m on the slant: 824 px wide -> 485 px/m; pivots at x = +-.414-.13 m
P=824/1.70; place('dirtF',*glass_dirt(824,300,800,[((.85+s*.414-.13)*P,300+.01*P,.10*P,.515*P,.12,2.50) for s in (-1,1)]))
place('dirtS',*glass_dirt(500,228,810)); place('dirtR',*glass_dirt(500,170,820))
n=fbm(228,500,8,830,4); im=ramp(n,['#9fc0bf','#b6d2cb','#cfe2d6','#e4efe0']); im=strokes(im,500,120,5,.25,.3,8,831); a=np.zeros((228,500),np.float32)+.36
lay=np.zeros((228,500),np.float32)
for k in range(34): x,y=rng.random()*500,rng.random()*228; q=.25+rng.normal()*.35; L=40+rng.random()*170; cv2.polylines(lay,[np.array([[x,y],[x+np.cos(q)*L*.5,y+np.sin(q)*L*.5+rng.normal()*8],[x+np.cos(q)*L,y+np.sin(q)*L]],np.int32)],False,.75,1+int(rng.random()*3),cv2.LINE_AA)
lay=cv2.GaussianBlur(lay,(0,0),1.); im=mixc(im,'#f6f8ea',lay); place('film',im,np.clip(a+.35*lay+.12*(n-.5),0,1))
# cracks: rays and rings around the impact point, drawn for the shards of the right rear window
w,h=500,228; a=np.zeros((h,w),np.float32); r=np.random.default_rng(17)
for k in range(30):
    q=k*2*np.pi/30+r.normal()*.07; x,y=w*.5,h*.47; P_=[(x,y)]
    while 0<x<w and 0<y<h: q+=r.normal()*.05; x+=np.cos(q)*22; y+=np.sin(q)*22; P_.append((x,y))
    cv2.polylines(a,[np.round(np.array(P_)*16).astype(np.int32)],False,.9,1,cv2.LINE_AA,4)
for rad in (.42,.62,.86,1.15):
    q=np.linspace(0,6.283,31); P_=[(w*.5+np.cos(t)*rad*h*.62*(1+r.normal()*.06),h*.47+np.sin(t)*rad*h*.5*(1+r.normal()*.06)) for t in q]
    for i in range(30):
        if r.random()<.62: cv2.line(a,tuple(np.int32(P_[i])),tuple(np.int32(P_[i+1])),.75,1,cv2.LINE_AA)
im=np.zeros((h,w,3),np.float32)+hexc('#e9f4ee'); place('cracks',im,np.clip(a+.10,0,1))
for n,k in (('dirtF',.86),('dirtS',.86),('film',.86),('cracks',.9),('caseR',.85),('caseG',.85),('radio',.92),('jerry',.8)): # softer or smaller things keep fewer pixels
    rgb,al=Q[n]; f=lambda q:None if q is None else cv2.resize(q.astype(np.float32),None,fx=k,fy=k,interpolation=cv2.INTER_AREA); Q[n]=[f(rgb),f(al)]
# ---------------- packing: MaxRects, best short side ----------------
free=[(0,cur,W,H-cur)]
for name,(rgb,al) in sorted(Q.items(),key=lambda q:(-max(q[1][0].shape[:2]),-min(q[1][0].shape[:2]))):
    h,w=rgb.shape[0]+6,rgb.shape[1]+6; c=[(fy+h,min(fw-w,fh-h),fx,fy) for fx,fy,fw,fh in free if fw>=w and fh>=h]
    assert c,('atlas full at',name); _,_,x,y=min(c); nf=[]
    for fx,fy,fw,fh in free:
        if x>=fx+fw or x+w<=fx or y>=fy+fh or y+h<=fy: nf.append((fx,fy,fw,fh)); continue
        if x>fx: nf.append((fx,fy,x-fx,fh))
        if x+w<fx+fw: nf.append((x+w,fy,fx+fw-x-w,fh))
        if y>fy: nf.append((fx,fy,fw,y-fy))
        if y+h<fy+fh: nf.append((fx,y+h,fw,fy+fh-y-h))
    nf=list(dict.fromkeys(nf)); free=[q for q in nf if not any(q!=o and o[0]<=q[0] and o[1]<=q[1] and o[0]+o[2]>=q[0]+q[2] and o[1]+o[3]>=q[1]+q[3] for o in nf)]
    h-=6;w-=6; al=np.ones((h,w),np.float32) if al is None else al
    blk=np.dstack([np.clip(rgb,0,255),al*255]); A[y:y+h+6,x:x+w+6]=np.pad(blk,((0,6),(0,6),(0,0)),'edge'); R[name]=[x,y,w,h]
print('used to',max(R[n][1]+R[n][3] for n in R))
g=noise(1024,W,1024,90)-.5; g=np.tile(g,(4,1)); A[...,:3]=np.clip(A[...,:3]+g[...,None]*7,0,255)
Image.fromarray(A.astype(np.uint8),'RGBA').save(out+'/w07.png'); json.dump({'strips':S,'rects':R,'size':[W,H]},open(out+'/atlas.json','w'),indent=1)
