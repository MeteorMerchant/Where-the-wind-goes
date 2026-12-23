"""Cabin furniture: paints one 2048 x 2048 RGBA atlas. Everything is drawn here from noise, brush strokes and type.
No photograph, scan or generated picture is used. Lettering: Noto CJK (SIL OFL 1.1).
    python3 textures.py   -> textures/furniture.png, textures/atlas.json
strips : 512 px per metre, tile along U (2048 px = 4 m)
rects  : unique art
alpha  : on `blanket` it is the dye mask (255 = takes the linen colour, 110 = keeps its own), on `clear`/`scale` it is opacity."""
import os,sys,json
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here+'/../w07'); sys.dont_write_bytecode=True
from paint import *
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/textures'; os.makedirs(out,exist_ok=True); H=2048
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'
def fnt(px,w='Bold'): return ImageFont.truetype(FONT%w,px,index=2)
A=np.zeros((H,W,4),np.float32); A[...,3]=255; S={};R={};cur=0
def put(name,img,al=None):
    global cur; h=img.shape[0]; A[cur:cur+h,:,:3]=np.clip(img,0,255)
    if al is not None: A[cur:cur+h,:,3]=al
    S[name]=[cur,h]; cur+=h
def wash(h,c,s,cols,n=1200,L=60,B=9,ang=0,sp=.25,val=6,o=4): return strokes(ramp(fbm(h,W,c,s,o),cols),n,L,B,ang,sp,val,s+1)
RUST=['#4a2d2c','#6f3d2d','#955333','#b06c3c','#c98a50']
def worn(im,s,amt=.86,c=40,under=RUST,lip='#fff2d0'): h,w=im.shape[:2]; return chips(im,sstep(amt,amt+.015,fbm(h,w,max(4,int(c*w/W)),s,5,.62)),ramp(fbm(h,w,max(4,int(60*w/W)),s+1,3),under),lip)
def scratch(im,n,s,hi='#fff6dc',lo='#4a4440'):
    r=np.random.default_rng(s); h,w=im.shape[:2]
    for _ in range(n): x,y=r.random()*w,r.random()*h; l=12+r.random()*70; a=r.normal()*.12; line(im,[(x,y+1.5),(x+l,y+1.5+np.sin(a)*l)],lo,1,.25); line(im,[(x,y),(x+l,y+np.sin(a)*l)],hi,1,.45)
    return im
PRIMER=['#8a8580','#9c968c','#ada598']
# ---- painted metal
im=wash(128,12,11,['#a4642f','#bf7a35','#d28f42','#e0a557'],2200,70,11,0,.2,7); im=mixc(im,'#f0c27c',sstep(.7,.95,fbm(128,W,22,13,4))*.35); put('ochre',scratch(worn(im,15,.88,40,PRIMER),70,16))
im=wash(128,12,21,['#456a62','#547c70','#648d7e','#78a08d'],2200,70,11,0,.2,6); im=mixc(im,'#a6c2a4',sstep(.72,.95,fbm(128,W,22,23,4))*.30); put('green',scratch(worn(im,25,.87),60,26))
im=wash(64,14,31,['#575b45','#686c50','#7a7d5e','#8d8f6e'],900,60,7,0,.1,6); im=mixc(im,'#c3c19a',.35*np.exp(-((np.linspace(0,1,64)[:,None]-.25)/.10)**2)*np.ones((1,W))); put('olive',scratch(worn(im,35,.86,46),40,36))
im=wash(64,14,41,['#7d8488','#9aa09f','#b9bab1','#d3d0c2'],800,120,5,0,.04,6); g_=np.linspace(0,1,64)[:,None]; im=mixc(im,'#f6f0dd',.6*np.exp(-((g_-.25)/.08)**2)*np.ones((1,W))); im=mixc(im,'#4c5963',.40*np.exp(-((g_-.58)/.10)**2)*np.ones((1,W))); put('chrome',worn(im,43,.90,46))
im=wash(64,20,51,['#4e5557','#626a6b','#787f7d','#8f938c'],700,60,5,0,.1,6); put('steel',mixc(im,'#7a4b35',sstep(.74,.94,fbm(64,W,30,52,5))*.6))
im=wash(64,18,61,['#20262c','#2a3137','#343b40','#40474a'],700,60,5,0,.05,4); put('rubber',mixc(im,'#8a8478',sstep(.80,.95,fbm(64,W,40,62,4))*.30))
im=wash(64,12,71,['#7a3429','#9a4030','#b84e38','#d0654a'],800,50,6,0,.2,6); put('red',scratch(worn(im,73,.90),30,74))
im=wash(64,16,81,['#d9d0b8','#e6ddc6','#f0e8d3','#f8f2e2'],800,60,7,0,.2,4); im=chips(im,sstep(.90,.915,fbm(64,W,46,83,5,.62)),wash(64,40,84,['#23364a','#2c435a','#3a5570'],200),'#ffffff'); put('enamel',im)
im=wash(48,18,91,['#a8b8ae','#bccabd','#d0dacb','#e2e8d8'],700,120,5,0,.03,4); im=mixc(im,'#f7f8ea',.55*np.exp(-((np.linspace(0,1,48)[:,None]-.3)/.08)**2)*np.ones((1,W))); put('hose',im)
# ---- soft goods and timber
def planks(h,seed,cols):
    v=fbm(h,W,5,seed,4); gy=np.linspace(0,1,h)[:,None]; gr=.5+.5*np.sin((gy*5+v*6+fbm(h,W,3,seed+60,2)*5)*3.1); t=ramp(v*.45+gr*.55,cols); t=strokes(t,900,190,3,0,.02,8,seed+70)
    for k in range(7): x,y=rng.random()*W,rng.random()*h; cv2.ellipse(t,(int(x),int(y)),(13,5),0,0,360,[118,78,52],-1,cv2.LINE_AA); cv2.ellipse(t,(int(x),int(y)),(20,8),0,0,360,[150,104,70],1,cv2.LINE_AA)
    return t
put('pine',worn(planks(96,101,['#a5764c','#bd8d5d','#d2a472','#e4bd8b']),105,.93,30,['#8c6244','#a57a55']))
h=256; y=(np.arange(h)+.5)/h; im=np.zeros((h,W,3),np.float32)+hexc('#e9dfc6')
for c,w,col in ((.125,.050,'#46657a'),(.068,.008,'#46657a'),(.182,.008,'#46657a'),(.375,.022,'#a5563f'),(.625,.050,'#46657a'),(.568,.008,'#46657a'),(.682,.008,'#46657a'),(.875,.022,'#a5563f')): im=mixc(im,col,(np.abs(y-c)<w/2)[:,None]*np.ones((1,W))*.86)
im*=(.88+.20*fbm(h,W,20,111,4))[...,None]; im*=(1.03-((np.arange(W)//2)%2)[None]*.05-((np.arange(h)//2)%2)[:,None]*.05)[...,None]; im=mixc(im,'#b79c72',sstep(.72,.95,fbm(h,W,9,113,5))*.35); put('ticking',strokes(im,2600,16,4,0,.2,6,114,alpha=.4))
im=wash(128,14,121,['#cfc0a0','#ddcfb0','#e9ddc2','#f3ead4'],1800,40,10,0,1.2,4); im*=(1.03-((np.arange(W)//2)%2)[None]*.05-((np.arange(128)//2)%2)[:,None]*.04)[...,None]; put('cotton',im)
im=wash(48,20,131,['#4a4a42','#5c5b50','#706d5e'],600,30,4,0,.1,5); im=im*(1.05-.16*((np.arange(W)//4)%2)[None,:,None]); im[5:9]=hexc('#b98a54'); im[-9:-5]=hexc('#b98a54'); put('web',im)
im=wash(64,16,141,['#26282b','#303335','#3b3e3f','#4a4b48'],600,40,8,0,.3,4); put('soot',im)
# frosted polythene: milky, scuffed, thicker at the seams
n=fbm(128,W,14,151,5); im=ramp(n,['#b9cdc4','#cddbd0','#e0e9dc','#f1f5e9']); a=70+50*sstep(.45,.95,n); m=(noise(128,W,300,152)>.90)*24; put('clear',strokes(im,700,70,4,0,.3,6,153),np.clip(a+m,60,170))
print('strips end',cur)
# ---- unique art
Q={}
def place(n,rgb,a=None): Q[n]=[rgb,a]
def text(im,s,xy,px,col,w='Bold',anchor='mm',alpha=1.):
    t=Image.new('L',(im.shape[1],im.shape[0]),0); ImageDraw.Draw(t).text(xy,s,font=fnt(px,w),fill=255,anchor=anchor); return mixc(im,col,np.asarray(t,np.float32)/255*alpha)
# blanket: hand-woven, stripes across the bed; alpha tells the shader which yarn takes the dye
w,h=660,620; v=np.zeros((h,w),np.float32); im=np.zeros((h,w,3),np.float32); al=np.full((h,w),255,np.float32); n=fbm(h,w,9,201,5); im[:]=ramp(n,['#c9c2ba','#dcd6ce','#ebe6de','#f8f4ec'])
def band(y0,y1,col,k=1.): 
    e=(np.random.default_rng(int(y0*999)).normal(size=w)*.8); e=np.convolve(e,np.ones(9)/5,'same'); yy=np.arange(h)[:,None]; m=((yy>y0*h+e[None])&(yy<y1*h+e[None])).astype(np.float32); im[:]=mixc(im,col,m*k); al[:]=np.where(m>.5,110,al)
CREAM,INK,TEAL,GOLD='#f1e3c2','#3e3a44','#4d7470','#dba04a'
for c in (.10,.50,.90): band(c-.045,c-.036,CREAM);band(c+.036,c+.045,CREAM);band(c-.026,c+.026,INK);band(c-.006,c+.006,GOLD)
for c in (.30,.70): band(c-.012,c+.012,TEAL);band(c-.024,c-.018,CREAM);band(c+.018,c+.024,CREAM)
for c in (.10,.50,.90): # small stepped diamonds along the dark bands
    for x in range(22,w,44):
        for s,col in ((13,CREAM),(8,'#b9543c'),(4,GOLD)): cv2.fillPoly(im,[np.array([[x-s,int(c*h)],[x,int(c*h)-s],[x+s,int(c*h)],[x,int(c*h)+s]])],[float(q) for q in hexc(col)],cv2.LINE_AA)
for c in (.20,.40,.60,.80): # tone-on-tone dye bands keep the big fields from looking flat
    yy=np.arange(h)[:,None]/h; im=im*(1-.16*(np.abs(yy-c)<.012)[...,None])
im=strokes(im,2600,13,4,0,.12,9,204,alpha=.55); im*=(1.05-.11*((np.arange(h)//2)%2)[:,None]-.05*((np.arange(w)//2)%2)[None])[...,None]
x,y=470,250; cv2.fillPoly(im,[np.array([[x,y],[x+84,y+5],[x+80,y+76],[x-3,y+70]])],[124,132,118],cv2.LINE_AA); al[y:y+74,x:x+82]=110 # a patch
for k in range(9): line(im,[(x+4+k*9,y-3),(x+7+k*9,y+7)],CREAM,2,1); line(im,[(x+2+k*9,y+68),(x+5+k*9,y+79)],CREAM,2,1); line(im,[(x-6,y+6+k*7),(x+5,y+8+k*7)],CREAM,2,1); line(im,[(x+77,y+8+k*7),(x+88,y+10+k*7)],CREAM,2,1)
im=mixc(im,'#8a7a68',sstep(.80,.97,fbm(h,w,7,206,4))*.22); place('blanket',im,al/255)
# heater: name plate and switch scale (off = ring, on = sun)
im=np.zeros((56,300,3),np.float32)+hexc('#3a3230'); im[4:-4,4:-4]=hexc('#e6d3a0'); im=mixc(im,'#c9a96a',fbm(56,300,6,211,4)[...]*.45); im=text(im,'暖风 07',(82,27),32,'#5a2f22','Black'); im=text(im,'12 V · 低压',(212,28),22,'#5a2f22'); place('heatplate',worn(im,212,.94,60))
n=150; yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32); rr=np.hypot(xx,yy); im=ramp(fbm(n,n,5,221,3),['#2f3536','#3a4141','#454c4a']); im=mixc(im,'#e8d8ad',np.exp(-((rr-.93)/.03)**2))
cv2.circle(im,(26,75),11,[232,216,173],4,cv2.LINE_AA); cv2.circle(im,(75,24),8,[240,150,64],-1,cv2.LINE_AA)
for k in range(8): a=k*np.pi/4; line(im,[(75+12*np.cos(a),24+12*np.sin(a)),(75+18*np.cos(a),24+18*np.sin(a))],'#f09640',3,1)
for k in range(1,8): a=np.pi+k*np.pi/16; line(im,[(75+50*np.cos(a),75+50*np.sin(a)),(75+(58+k)*np.cos(a),75+(58+k)*np.sin(a))],'#f0b050',2+k//3,1)
place('dial',im)
# water: scale printed on the tank, label, valve plate
w,h=150,190; im=np.zeros((h,w,3),np.float32)+hexc('#2e5450'); a=np.zeros((h,w),np.float32)
t=Image.new('L',(w,h),0); d=ImageDraw.Draw(t)
for k in range(0,17): L=int(h*(.965-.90*k/16)); d.line([(8,L),(8+(46 if k%4==0 else 28 if k%2==0 else 18),L)],fill=255,width=5 if k%4==0 else 3)
for k in (2,4,6,8): d.text((62,int(h*(.965-.90*k/8))+(12 if k==8 else 0)),str(k)+(' L' if k==8 else ''),font=fnt(34,'Black'),fill=255,anchor='lm')
place('scale',im,np.maximum(np.asarray(t,np.float32)/255*.92,.10))
im=np.zeros((90,250,3),np.float32)+hexc('#e9e1c6'); im[:5]=im[-5:]=hexc('#3b6a64'); im[:,:5]=im[:,-5:]=hexc('#3b6a64'); im=mixc(im,'#c9bb93',fbm(90,250,6,231,4)*.4); im=text(im,'净雨',(66,44),44,'#2f5f5c','Black'); im=text(im,'滤后饮用',(174,32),24,'#2f5f5c'); im=text(im,'RAIN 8 L',(174,62),21,'#a8512f','Black'); place('rainlabel',worn(im,232,.95,60,PRIMER))
im=np.zeros((70,150,3),np.float32)+hexc('#d8c9a0'); im=text(im,'床板 1—9',(75,24),25,'#5a4634','Black'); im=text(im,'按号落槽',(75,51),20,'#5a4634'); place('slatlabel',worn(im,241,.93,60,['#8c6244','#a57a55']))
n=96; yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32); rr=np.hypot(xx,yy); im=ramp(np.clip(.5-yy*.4+.2*fbm(n,n,5,251,3),0,1),['#6f8f92','#8db0ae','#b2cfc6','#dcebdc']); im=mixc(im,'#f4fbf0',.8*np.exp(-(((xx+.25)/.35)**2+((yy+.35)/.10)**2))); place('water',im)
free=[(0,cur,W,H-cur)]
for name,(rgb,al) in sorted(Q.items(),key=lambda q:(-max(q[1][0].shape[:2]),-min(q[1][0].shape[:2]))):
    h,w=rgb.shape[0]+16,rgb.shape[1]+16; c=[(min(fw-w,fh-h),fy,fx) for fx,fy,fw,fh in free if fw>=w and fh>=h]; assert c,('atlas full at',name); _,y,x=min(c); nf=[]
    for fx,fy,fw,fh in free:
        if x>=fx+fw or x+w<=fx or y>=fy+fh or y+h<=fy: nf.append((fx,fy,fw,fh)); continue
        if x>fx: nf.append((fx,fy,x-fx,fh))
        if x+w<fx+fw: nf.append((x+w,fy,fx+fw-x-w,fh))
        if y>fy: nf.append((fx,fy,fw,y-fy))
        if y+h<fy+fh: nf.append((fx,y+h,fw,fy+fh-y-h))
    nf=list(dict.fromkeys(nf)); free=[q for q in nf if not any(q!=o and o[0]<=q[0] and o[1]<=q[1] and o[0]+o[2]>=q[0]+q[2] and o[1]+o[3]>=q[1]+q[3] for o in nf)]
    h-=16;w-=16; al=np.ones((h,w),np.float32) if al is None else al; A[y:y+h+16,x:x+w+16]=np.pad(np.dstack([np.clip(rgb,0,255),al*255]),((8,8),(8,8),(0,0)),'edge'); R[name]=[x+8,y+8,w,h]
used=max(R[n][1]+R[n][3] for n in R)+8; H2=int(np.ceil(used/64)*64); print('used to',used,'of',H)
g=noise(1024,W,1024,90)-.5; g=np.tile(g,(2,1)); A[...,:3]=np.clip(A[...,:3]+g[...,None]*7,0,255)
Image.fromarray(A.astype(np.uint8),'RGBA').save(out+'/furniture.png'); json.dump({'strips':S,'rects':R,'size':[W,H]},open(out+'/atlas.json','w'),indent=1)
