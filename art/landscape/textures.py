"""Road and open-country textures. Everything is painted here from noise and brush strokes; no photograph, scan or generated picture.
    python3 textures.py  ->  textures/nature.png  2048x2048 RGBA : bark, stone and timber strips (tile along U), leaf, grass, weed cards
                             textures/road.png    1024x1024 RGBA : cracks, patches, stains, litter for the carriageway
                             textures/grain.png   1024x1024 RGB  : tileable brushwork, r turf  g soil and gravel  b bedded rock
                             textures/tar.png     1024x1024 RGB  : tileable, r asphalt  g wear of the paint  b cloudy low spots
Lettering: Noto CJK (SIL OFL 1.1)."""
import sys, os, json, math
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here+'/../w07'); sys.dont_write_bytecode=True
from paint import *
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/textures'
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def fnt(px): return ImageFont.truetype(FONT,px,index=2)
H=2048
# ------------------------------------------------ strips ------------------------------------------------
A=np.zeros((H,W,4),np.float32); S={};R={};cur=0
def put(name,im):
    global cur;h=im.shape[0];A[cur:cur+h,:,:3]=np.clip(im,0,255);A[cur:cur+h,:,3]=255;S[name]=[cur,h];cur+=h
def bark(h,seed,cols,ridge,eyes=0,deep='#2c2530'):
    """U runs up the trunk"""
    v=fbm(h,W,14,seed,5); im=ramp(v,cols); im=strokes(im,1500,46,7,0,.10,8,seed+1); r=np.random.default_rng(seed+2)
    for _ in range(ridge):
        x,y=r.random()*W,r.random()*h; P=[(x,y)]
        for k in range(int(3+r.random()*9)): x+=9+r.random()*16; y+=r.normal()*3.4; P.append((x,y))
        line(im,[(a,b+2.2) for a,b in P],cols[-1],2,.55); line(im,P,deep,1+int(r.random()*3),.62)
    for _ in range(eyes):
        x,y=r.random()*W,r.random()*h; a,b=5+r.random()*9,7+r.random()*16
        for o in (0,-W,W): cv2.ellipse(im,(int(x+o),int(y)),(int(a),int(b)),0,0,360,[float(q) for q in hexc(deep)],-1,cv2.LINE_AA)
        line(im,[(x-a*2.4,y-b*.9),(x,y-b*1.2),(x+a*2.4,y-b*.9)],deep,2,.6)
    m=fbm(h,W,20,seed+5,5); return mixc(im,'#7f8a58',sstep(.70,.92,m)*.42) # lichen
put('bark',bark(112,11,['#4a3a3a','#64503f','#806a4e','#a08a64'],420))
put('pale',bark(96,31,['#8d8a80','#a9a592','#c4bfa6','#ddd5b9'],70,46,'#3e3a40'))
put('dead',bark(112,51,['#5a5458','#7a726c','#9a9184','#bdb3a0'],380,8,'#363038'))
im=ramp(fbm(224,W,10,71,5)*.55+.45*(.5+.5*np.sin(np.arange(224)[:,None]*.115+fbm(224,W,5,72,3)*9)),['#5d5c68','#777480','#96908e','#b5aa9b','#cfc1a6']); im=strokes(im,2200,52,15,0,.35,9,73); im=strokes(im,900,24,9,0,1.4,11,74)
for i in range(40): crack(im,rng.random()*W,rng.random()*224,rng.random()*6,6+rng.integers(9),'#433f4c','#d9ccb0',seed=80+i,step=13,wid=2)
im=mixc(im,'#a7a35c',sstep(.74,.90,fbm(224,W,34,76,4))*.65); im=mixc(im,'#c98f4e',sstep(.84,.95,fbm(224,W,40,77,4))*.6); put('rock',im)
def wood(h,s,cols):
    v=fbm(h,W,5,s,4);gy=np.linspace(0,1,h)[:,None];im=ramp(v*.45+.55*(.5+.5*np.sin((gy*6+v*7)*3.1)),cols);im=strokes(im,700,150,4,0,.03,9,s+1);r=np.random.default_rng(s+3)
    for _ in range(60): x,y=r.random()*W,r.random()*h; line(im,[(x,y),(x+40+r.random()*160,y+r.normal()*2)],'#3b3034',1+int(r.random()*2),.6)
    return im
put('timber',wood(80,101,['#5f4a42','#7a6152','#978070','#b8a48c']))
im=strokes(ramp(fbm(48,W,24,111,4),['#c9c0ac','#dbd3bd','#ece4cf']),500,40,8,0,.3,6,112); im=chips(im,sstep(.72,.735,fbm(48,W,44,113,5,.62)),wood(48,114,['#7a6152','#978070','#b8a48c']),'#fff8e2'); put('white',im)
im=strokes(ramp(fbm(32,W,24,121,4),['#7e2e29','#9c3b30','#b5503c']),400,40,7,0,.3,6,122); im=chips(im,sstep(.74,.755,fbm(32,W,48,123,5,.62)),wood(32,124,['#7a6152','#978070','#b8a48c']),'#e9a88a'); put('red',im)
im=strokes(ramp(fbm(80,W,18,131,5),['#77746f','#8f8b82','#a8a294','#bdb6a4']),1100,26,12,0,1.4,8,132); im=mixc(im,'#5b564f',drips(80,W,60,133,.3,1,(3,11))*.35); im=mixc(im,'#7d8652',sstep(.74,.94,fbm(80,W,30,134,5))*.5); put('concrete',im)
im=strokes(ramp(fbm(48,W,22,141,5),['#4a2d2c','#6f3d2d','#955333','#b06c3c']),700,18,7,0,1.4,8,142); put('rust',im)
im=strokes(ramp(fbm(32,W,30,151,4),['#23282e','#30363b','#41474a']),300,40,6,0,.1,5,152); put('iron',im)
im=strokes(ramp(fbm(96,W,40,161,4),['#8e7a4c','#a99258','#c4ab69','#dcc583']),3200,30,3,0,.5,14,162); put('straw',im)
print('strips',cur)
# ------------------------------------------------ cards ------------------------------------------------
Q={}
SS=2
class Leafy:
    """a transparent sheet, painted back to front at double size"""
    def __init__(s,w,h,bg): s.w,s.h=w,h;s.c=np.zeros((h*SS,w*SS,3),np.float32)+hexc(bg);s.a=np.zeros((h*SS,w*SS),np.float32)
    def poly(s,P,col,hi=None):
        q=np.round(np.array(P)*SS*16).astype(np.int32);cv2.fillPoly(s.c,[q],[float(v) for v in np.clip(col,0,255)],cv2.LINE_AA,4);cv2.fillPoly(s.a,[q],1.,cv2.LINE_AA,4)
    def pen(s,P,col,wid): q=np.round(np.array(P)*SS*16).astype(np.int32);cv2.polylines(s.c,[q],False,[float(v) for v in hexc(col)],max(1,int(wid*SS)),cv2.LINE_AA,4);cv2.polylines(s.a,[q],False,1.,max(1,int(wid*SS)),cv2.LINE_AA,4)
    def done(s,name):
        c=cv2.resize(s.c,(s.w,s.h),interpolation=cv2.INTER_AREA);a=cv2.resize(s.a,(s.w,s.h),interpolation=cv2.INTER_AREA)
        Q[name]=[c,a]
def leaf(sh,x,y,L,B,a,col,fold=.5):
    """one brush leaf: a dark half and a light half along the midrib"""
    d=np.array([math.cos(a),math.sin(a)]);p=np.array([-d[1],d[0]]);t=np.linspace(0,1,7);w=np.sin(np.pi*t**.8)*B*.5;c=np.array([x,y])
    up=[c+d*L*k+p*q for k,q in zip(t,w)];dn=[c+d*L*k-p*q for k,q in zip(t,w)];mid=[c+d*L*k for k in t];lo,hi=(dn,up) if p[1]<0 else (up,dn)
    sh.poly(lo+mid[::-1],col*(1-.20*fold));sh.poly(hi+mid[::-1],col*(1+.12*fold)+5*fold)
def pal(cols,t): C=np.stack([hexc(c) for c in cols]);x=np.clip(t,0,.999)*(len(C)-1);i=int(x);f=x-i;return C[i]*(1-f)+C[min(i+1,len(C)-1)]*f
def clump(name,seed,cols,n,L,B,droop,twigs,w=256,h=256,round_=1.):
    """a bough end: twigs fan out from the lower middle, leaves sit along them, lit from the upper left"""
    r=np.random.default_rng(seed);s=Leafy(w,h,cols[1]);cx,cy=w*.5,h*.56;pts=[]
    for k in range(twigs):
        a=2*math.pi*(k+.6*r.random())/twigs;l=w*(.24+.19*r.random());q=[(cx,cy)]
        for i in range(6): t=(i+1)/6;q.append((cx+math.cos(a)*l*t+r.normal()*2,cy+math.sin(a)*l*t*.88*round_+droop*t*t*14))
        s.pen(q,'#4b3a35',1.6 if k%2 else 1.1);pts+=[(q[i],q[i-1]) for i in range(2,7)]
    items=[]
    for i in range(n):
        (x,y),(x0,y0)=pts[r.integers(len(pts))];a=math.atan2(y-y0,x-x0)+r.normal()*.85;x+=r.normal()*w*.045;y+=r.normal()*w*.045
        depth=r.random();lit=.5-.0032*(y-cy)*(256/w)*1.15-.0010*(x-cx)+.38*(depth-.5)+r.normal()*.10;items.append((depth,x,y,a+droop*.4,lit))
    for d,x,y,a,lit in sorted(items):
        ll=L*(.65+.6*r.random())
        ex,ey=x+math.cos(a)*ll,y+math.sin(a)*ll
        if min(x,y,ex,ey)<10 or max(x,ex)>w-10 or max(y,ey)>h-10: continue
        leaf(s,x,y,ll,B*(.7+.5*r.random()),a,pal(cols,lit)+r.normal(size=3)*4)
    s.done(name)
ELM=['#26383a','#35503f','#4d6a3f','#6f8644','#98a350','#c6bd68'];POP=['#2f4a42','#46664a','#64824f','#8a9f5c','#b4bb75','#dcd596'];OCH=['#4a3230','#74452f','#a3622f','#c98a3d','#e2b259','#f0d489'];WIL=['#34463f','#4e6550','#6d8260','#90a077','#b6bd92','#d9d8b0']
clump('elm0',1,ELM,900,25,13,.15,11);clump('elm1',2,ELM,820,27,14,.2,9);clump('pop0',3,POP,760,22,16,.0,10);clump('pop1',4,POP,700,23,17,.05,8);clump('och0',5,OCH,520,24,14,.35,10);clump('wil0',6,WIL,800,30,7,.9,12);clump('sage0',7,['#4a5552','#66715f','#858d70','#a7a986','#c9c5a0','#e4dcba'],760,17,7,-.1,14,192,192)
clump('bram0',8,['#2c3a37','#3f5340','#5a6b43','#7e7f45','#a88b4b','#c7a35d'],560,20,12,.3,10,192,192)
def twigs(name,seed,cols,w=256,h=256):
    """bare branchlets for dead crowns: a forked spray"""
    r=np.random.default_rng(seed);s=Leafy(w,h,cols[1])
    def go(x,y,a,l,wid,k):
        q=[(x,y)]
        for i in range(5): a+=r.normal()*.13;x+=math.cos(a)*l/5;y+=math.sin(a)*l/5;q.append((x,y));
        if min(x,y)<4 or max(x,y)>w-4: return
        s.pen(q,cols[min(2,k)],wid)
        if k<3:
            for sg in (-1,1):
                if r.random()<.72: j=2+int(r.random()*3);go(*q[j],a+sg*(.35+.4*r.random()),l*(.62+.2*r.random()),max(1.0,wid*.66),k+1)
            go(x,y,a+r.normal()*.2,l*.72,max(1.0,wid*.74),k+1)
    for k in range(3): go(w*.5+(k-1)*8,h-5,-math.pi/2+(k-1)*.42,h*.30,3.4,0)
    s.done(name)
twigs('twig0',11,['#5a5054','#7a6e6a','#95887c']);twigs('twig1',12,['#4d4448','#6a5d58','#8a7a6c'])
def grass(name,seed,cols,n,hgt,wid,lean,seeds=0,flower=None,w=256,h=256,spread=.40,ear='#e6cf8a'):
    """a tuft: blades rise from a narrow foot and arch over; back blades cool and dark, front blades warm and light"""
    r=np.random.default_rng(seed);s=Leafy(w,h,cols[2]);B=[]
    for i in range(n):
        z=i/n;x=w*(.5+(r.random()-.5)*spread*1.15);l=h*hgt*(.45+.55*r.random())*(1-.25*abs(x/w-.5)*2);b=(x/w-.5)*.9+lean+r.normal()*.30;B.append((z,x,l,b,wid*(.6+.7*r.random())))
    for z,x,l,b,ww in B:
        t=np.linspace(0,1,9);cx=x+b*l*.62*t**2.1;cy=h-1-l*t*(1-.20*abs(b)*t*t);k=ww*.5*(1-t)**.62*(1-.25*np.exp(-t*9));ok=(cx>4)&(cx<w-4)&(cy>4)
        if not ok.all(): m=int(np.argmin(ok));
        else: m=9
        if m<4: continue
        shade=.10+.55*z+r.normal()*.10
        for i in range(m-1): # colour climbs from wet green to bleached tip
            c=pal(cols,shade*.55+.46*t[i]);s.poly([(cx[i]-k[i],cy[i]),(cx[i],cy[i]),(cx[i+1],cy[i+1]),(cx[i+1]-k[i+1],cy[i+1])],c*.90);s.poly([(cx[i],cy[i]),(cx[i]+k[i],cy[i]),(cx[i+1]+k[i+1],cy[i+1]),(cx[i+1],cy[i+1])],c*1.05+4)
    for i in range(seeds):
        x=w*(.5+(r.random()-.5)*spread);l=h*(hgt+.02)*(.78+.22*r.random());b=(x/w-.5)*.6+lean*.8+r.normal()*.10;t=np.linspace(0,1,12);cx=x+b*l*.5*t**2;cy=h-1-l*t
        if cx.min()<10 or cx.max()>w-10 or cy.min()<8: continue
        s.pen(np.stack([cx,cy],1),'#b59b58',1.1)
        if flower is None:
            for j in range(16): q=.70+.30*j/16;u=np.interp(q,t,cx);v=np.interp(q,t,cy);leaf(s,u,v,9-3*j/16,4.2,-math.pi/2+(.55 if j%2 else -.55)+b,pal([ear,'#f3e3b0'],r.random()))
        else:
            u,v=cx[-1],cy[-1];kind,col,mid=flower
            if kind=='daisy':
                for p in range(9): a=p*.698;leaf(s,u,v,8.5,4.6,a,hexc(col)*(1-.12*(math.sin(a)>0)),.2)
                s.poly([(u+3.2*math.cos(a),v+2.8*math.sin(a)) for a in np.linspace(0,6.28,9)],hexc(mid))
            else:
                for j in range(15): q=.62+.38*j/15;uu=np.interp(q,t,cx);vv=np.interp(q,t,cy);leaf(s,uu,vv,8.5-4*j/15,5.2,(-.5 if j%2 else -2.6)+r.normal()*.3,pal([mid,col],.3+.7*r.random()),.4)
    s.done(name)
G1=['#2e4540','#466043','#6d7f3f','#9aa04a','#c9bd62','#ecd98c'];G2=['#3b4a3c','#5f6d3e','#8f8c44','#bda551','#dcc06a','#f3dd9b'];G3=['#54503f','#7d7048','#a89256','#cdb26a','#e4cc88','#f7e8b8'];G4=['#27403d','#3a5b43','#567746','#7b934b','#a2ab58','#c6c274']
grass('g_long',21,G1,120,.88,9,.10);grass('g_gold',22,G2,120,.90,8,.22,7);grass('g_straw',23,G3,95,.84,6.5,.30,9);grass('g_lush',24,G4,130,.72,11,.0);grass('g_oat',25,G2,70,.70,7,.12,15)
grass('g_turf',26,G4,150,.42,8,.05,h=192,spread=.72);grass('g_daisy',27,G4,90,.52,8,.0,13,('daisy','#fbf3dc','#e39a35'),spread=.6);grass('g_vetch',28,G1,85,.55,8,.06,12,('spike','#a98fc4','#5f4f8c'),spread=.6);grass('g_broom',29,G2,70,.55,7,.0,13,('spike','#f2c94e','#b9812e'),spread=.6)
grass('g_reed',30,['#3b4c45','#5c6e4e','#869057','#b3ad68','#d8c784','#efdfae'],46,.93,9,.08,8,w=192,ear='#8a5a3c')
def weed(name,seed,cols,n,L,B,w=192,h=160): # rosettes: dock, thistle, plantain
    r=np.random.default_rng(seed);s=Leafy(w,h,cols[1])
    for i in range(n): a=-math.pi*(.06+.88*r.random());leaf(s,w*.5+r.normal()*6,h-5,L*(.6+.45*r.random()),B*(.7+.5*r.random()),a,pal(cols,.15+.6*i/n+r.normal()*.08),.8)
    s.done(name)
weed('w_dock',41,['#33503f','#4f6f45','#768c4b','#a3a659','#c08a4a'],26,112,30);weed('w_thistle',42,['#4e6159','#6e7f6b','#93a083','#b9bd9b','#8d6d95'],40,104,13)
r=np.random.default_rng(43);s=Leafy(256,128,'#8a6a44') # a drift of fallen leaves and straw, lying flat
for i in range(150): x,y=128+r.normal()*52,64+r.normal()*22;leaf(s,x,y,9+r.random()*9,6+r.random()*4,r.random()*6.3,pal(['#5a3d33','#8a5a35','#b98343','#d9ae62','#8f8a55'],r.random()),.5) if 14<x<240 and 12<y<116 else 0
s.done('litter')
n=176;yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32);rr=np.hypot(xx,yy);sp=((np.arctan2(yy,xx)/6.2832+rr*8)%1);im=ramp(.45*sp+.55*fbm(n,n,20,45,4),['#7d6d48','#a08b58','#c2aa6c','#dcc78c']);im=strokes(im,900,16,3,0,1.6,12,46);Q['bale']=[im,None]
def board(w,h,seed,bg,items,rim):
    im=strokes(ramp(fbm(h,w,8,seed,4),bg),int(w*h/300),40,8,0,.2,6,seed+1);im[:5]=im[-5:]=hexc(rim);im[:,:5]=im[:,-5:]=hexc(rim);pil=Image.fromarray(np.clip(im,0,255).astype(np.uint8));d=ImageDraw.Draw(pil)
    for t,x,y,px,c in items: d.text((x,y),t,font=fnt(px),fill=c,anchor='mm')
    im=np.asarray(pil,np.float32);return chips(im,sstep(.79,.80,fbm(h,w,max(6,w//22),seed+3,5,.62)),ramp(fbm(h,w,12,seed+4,3),['#4a2d2c','#6f3d2d','#955333']),'#f3e6c8')
Q['sign_wind']=[board(256,160,51,['#c9a23c','#d8b34c','#e6c566'],[('横风',128,58,62,'#2c2c30'),('注意  WIND',128,122,28,'#2c2c30')],'#2c2c30'),None]
Q['sign_km']=[board(112,144,52,['#cfc9b6','#dcd6c2','#e8e2ce'],[('07',56,50,58,'#a33c2e'),('公路',56,106,30,'#33413c')],'#a33c2e'),None]
def bleed(c,a): # colour runs out under the transparent part, so mipmaps never fringe
    w=(a>.5).astype(np.float32);acc=c*w[...,None];o=c.copy();done=a>.5
    for k in (2,4,8,16,32,64):
        n=cv2.GaussianBlur(acc,(0,0),k);d=cv2.GaussianBlur(w,(0,0),k);m=(d>.02)&~done;o[m]=n[m]/d[m][:,None];done|=m
    return o
def pack(Q,W,H,free,A,R,pad=4):
    for name,(rgb,al) in sorted(Q.items(),key=lambda q:(-max(q[1][0].shape[:2]),-min(q[1][0].shape[:2]))):
        E=pad if al is not None else 4;h,w=rgb.shape[0]+E,rgb.shape[1]+E;c=[(fy+h,min(fw-w,fh-h),fx,fy) for fx,fy,fw,fh in free if fw>=w and fh>=h];assert c,('full',name);_,_,x,y=min(c);nf=[]
        for fx,fy,fw,fh in free:
            if x>=fx+fw or x+w<=fx or y>=fy+fh or y+h<=fy: nf.append((fx,fy,fw,fh));continue
            if x>fx: nf.append((fx,fy,x-fx,fh))
            if x+w<fx+fw: nf.append((x+w,fy,fx+fw-x-w,fh))
            if y>fy: nf.append((fx,fy,fw,y-fy))
            if y+h<fy+fh: nf.append((fx,y+h,fw,fy+fh-y-h))
        nf=list(dict.fromkeys(nf));free=[q for q in nf if not any(q!=o and o[0]<=q[0] and o[1]<=q[1] and o[0]+o[2]>=q[0]+q[2] and o[1]+o[3]>=q[1]+q[3] for o in nf)]
        h-=E;w-=E;a=np.ones((h,w),np.float32) if al is None else al;rgb=rgb if al is None else bleed(rgb,al);A[y:y+h+E,x:x+w+E]=np.pad(np.dstack([np.clip(rgb,0,255),a*255]),((0,E),(0,E),(0,0)),'edge');R[name]=[x,y,w,h]
        if al is not None: A[y:y+h+E,x+w:x+w+E,3]=0;A[y+h:y+h+E,x:x+w+E,3]=0;A[y+h:y+h+4,x:x+w,3]=A[y+h-1,x:x+w,3] if name[:2] in('g_','w_') else 0
    print('used to',max(q[1]+q[3] for q in R.values()),'of',H)
pack(Q,W,H,[(0,cur+12,W,H-cur-12)],A,R,14)
g=noise(1024,W,1024,90)-.5;A[...,:3]=np.clip(A[...,:3]+np.tile(g,(2,1))[...,None]*8,0,255)
Image.fromarray(A.astype(np.uint8),'RGBA').save(out+'/nature.png')
# ------------------------------------------------ road decals ------------------------------------------------
D=np.zeros((1024,1024,4),np.float32);DR={};Q={}
def web(w,h,seed,cells): # crocodile cracking: edges of a Voronoi diagram, widest in the middle
    r=np.random.default_rng(seed);P=np.stack([(np.arange(cells)[:,None]+.15+.7*r.random((cells,cells*w//h)))/cells*h,(np.arange(cells*w//h)[None]+.15+.7*r.random((cells,cells*w//h)))/cells*h],-1).reshape(-1,2).astype(np.float32)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);xx=xx+14*(fbm(h,w,12,seed+1,3)-.5);yy=yy+14*(fbm(h,w,12,seed+2,3)-.5);d=np.sort(np.stack([np.hypot(xx-p[1],yy-p[0]) for p in P]),0)[:2];e=d[1]-d[0]
    m=np.clip(1-np.hypot((xx/w-.5)*2.1,(yy/h-.5)*2.1)+.5*(fbm(h,w,7,seed+3,4)-.5),0,1);wd=.6+3.4*m;return np.clip(1-e/wd,0,1)*sstep(.02,.22,m),m,e
for k in range(2):
    a,m,e=web(320,256,200+k*10,7);im=np.zeros((256,320,3),np.float32)+hexc('#23232c');im=mixc(im,'#b9ad94',np.exp(-((e-5)/1.6)**2)*(m>.1));al=np.clip(a*.95+.30*np.exp(-((e-5)/1.6)**2)*sstep(.05,.3,m)+.10*sstep(.1,.5,m),0,1);Q['croc%d'%k]=[im,al]
def longcrack(name,w,h,seed,tar):
    r=np.random.default_rng(seed);s=Leafy(w,h,'#2a2931' if not tar else '#24242b')
    def go(x,y,a,n,wid,k=0):
        P=[(x,y)]
        for i in range(n): a+=r.normal()*.34-a*.18;x+=13*math.cos(a);y+=13*math.sin(a);P.append((x,y))
        P=[p for p in P if 5<p[0]<w-5 and 5<p[1]<h-5]
        if len(P)<3:return
        for i in range(len(P)-1): ww=wid*(1 if tar else .5+.9*r.random())*(1 if tar else math.sin(math.pi*(i+1)/len(P))**.5);s.pen(P[i:i+2],'#27262e' if not tar else '#2b2b32',ww)
        if k<2 and not tar:
            for j in range(2,len(P)-2):
                if r.random()<.16: go(*P[j],a+r.choice([-1,1])*.9,3+r.integers(8),wid*.6,k+1)
    for q in range(1 if not tar else 2): go(8,h*(.5+(q*.2)),0,w//12,2.6 if not tar else 4.2)
    s.done(name)
longcrack('crack0',480,112,221,0);longcrack('crack1',480,112,222,0);longcrack('crack2',400,96,223,0);longcrack('tar0',480,112,224,1)
def patch_(w,h,seed,cols):
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);n=fbm(h,w,9,seed,4)-.5;ex=np.minimum(xx,w-1-xx)+n*16;ey=np.minimum(yy,h-1-yy)+n*16;e=np.minimum(ex,ey);im=strokes(ramp(fbm(h,w,14,seed+1,5),cols),int(w*h/90),7,5,0,1.6,11,seed+2);im=mixc(im,'#1f1f27',np.exp(-((e-7)/3.4)**2)*.85);return [im,sstep(1,5,e)*.92]
Q['patch0']=patch_(256,224,231,['#33333b','#3f3f47','#4d4c52']);Q['patch1']=patch_(300,176,235,['#4d4b50','#5c595b','#6d6966'])
n=224;yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32);q=np.hypot(xx,yy*1.15)+.42*(fbm(n,n,6,241,4)-.5) # pothole: broken lip, gravel floor
im=ramp(fbm(n,n,30,242,3),['#5b5148','#7a6c5c','#9b8a72','#b8a788']);im=mixc(im,'#26242c',sstep(.42,.62,q)*sstep(.74,.66,q)*.9);im=mixc(im,'#b7aa92',np.exp(-((q-.74)/.035)**2)*.8);Q['hole']=[im,sstep(.82,.72,q)]
q=np.hypot(xx,yy)+.7*(fbm(n,n,5,245,4)-.5);Q['oil']=[np.zeros((n,n,3),np.float32)+hexc('#1d1d26'),.62*sstep(.75,.15,q)]
r=np.random.default_rng(246);s=Leafy(320,160,'#a2937a') # gravel thrown out of the verge
for i in range(520):
    x,y=160+r.normal()*62,80+r.normal()*30;b=1.2+r.random()**3*6
    if 10<x<310 and 10<y<150: s.poly([(x+b*math.cos(a)*(.7+.5*r.random()),y+b*.8*math.sin(a)*(.7+.5*r.random())+1.3) for a in np.linspace(0,5.6,7)],hexc('#3a3840'));s.poly([(x+b*.9*math.cos(a)*(.7+.4*r.random()),y+b*.7*math.sin(a)*(.7+.4*r.random())) for a in np.linspace(0,5.6,7)],pal(['#756b63','#988b7a','#bdae93','#d8caa9'],r.random()))
s.done('gravel');lit=Leafy(320,160,'#8a6a44')
for i in range(170):
    x,y=160+r.normal()*64,80+r.normal()*28
    if 14<x<300 and 12<y<146: leaf(lit,x,y,8+r.random()*9,5+r.random()*4,r.random()*6.3,pal(['#5a3d33','#8a5a35','#b98343','#d9ae62','#8f8a55'],r.random()),.5)
lit.done('leaves')
s=Leafy(480,96,'#26262e') # skid marks
for o in (26,66):
    for i in range(60): x=8+i*7.7;s.pen([(x,o+r.normal()*.8),(x+7+r.random()*5,o+r.normal()*.8)],'#26262e',3+6*r.random()*(1-abs(i/30-1))**.4)
s.done('skid');Q['skid'][1]*=.45
pack(Q,1024,1024,[(0,0,1024,1024)],D,DR);Image.fromarray(np.clip(D,0,255).astype(np.uint8),'RGBA').save(out+'/road.png')
# ------------------------------------------------ tileable brushwork (data, linear) ------------------------------------------------
N=1024
def tnoise(c,seed): # tiles both ways
    g=np.random.default_rng(seed).random((c,c),np.float32);g=np.pad(g,2,'wrap');x=((np.arange(N)+.5)/N*c+1.5).astype(np.float32);a,b=np.meshgrid(x,x);return cv2.remap(g,a,b,cv2.INTER_CUBIC)
def tf(c,seed,o=5,g=.55):
    v=sum(g**i*tnoise(min(512,c*2**i),seed+i) for i in range(o));lo,hi=np.percentile(v,[.5,99.5]);return np.clip((v-lo)/(hi-lo),0,1)
def tdab(im,n,L,B,ang,sp,val,seed,follow=.7):
    """brush dabs that wrap on both axes"""
    r=np.random.default_rng(seed);src=cv2.GaussianBlur(im,(0,0),2)
    for _ in range(n):
        x,y=r.random()*N,r.random()*N;a=ang+r.normal()*sp;l=L*(.4+r.random());b=B*(.4+r.random()*.9);v=float(np.clip(src[int(y),int(x)]*follow+(1-follow)*.5+r.normal()*val,0,1));d=np.array([math.cos(a),math.sin(a)]);p=np.array([-d[1],d[0]]);t=np.linspace(-1,1,6);bd=r.normal()*.15
        P=np.array([d*l*k*.5+p*(b*.5*(1-abs(k)**2.4)+bd*l*k*k) for k in t]+[d*l*k*.5-p*(b*.5*(1-abs(k)**2.4)-bd*l*k*k) for k in t[::-1]])+[x,y]
        for ox in ([0] if l<x<N-l else [0,N,-N]):
            for oy in ([0] if l<y<N-l else [0,N,-N]): cv2.fillPoly(im,[np.round((P+[ox,oy])*16).astype(np.int32)],v,cv2.LINE_AA,4)
    return im
turf=tdab(tf(6,300)*.6+.2,16000,26,5,-1.2,.5,.17,301)
soil=tdab(tf(8,310)*.5+.25,5000,16,10,0,2,.10,311);r=np.random.default_rng(312)
for i in range(3800): # stones: shadow, body, lit edge
    x,y=r.random()*N,r.random()*N;b=1.5+r.random()**4*12;v=.35+.6*r.random();q=np.array([[b*math.cos(a)*(.75+.4*r.random()),b*.8*math.sin(a)*(.75+.4*r.random())] for a in np.linspace(0,5.5,7)])
    for ox in (0,N if x<20 else -N):
        for oy in (0,N if y<20 else -N):
            f=lambda k,c,o: cv2.fillPoly(soil,[np.round((q*k+[x+ox+o,y+oy+o])*16).astype(np.int32)],c,cv2.LINE_AA,4);f(1.12,.10,1.2);f(1,v*.8,0);f(.7,min(1,v+.12),-b*.14)
yy=np.arange(N)[:,None]/N;bed=.5+.5*np.sin(2*np.pi*(yy*13+1.1*tf(3,320,4)));rock=tdab(.45*bed+.55*tf(7,325),5200,64,15,.03,.22,.12,326);rock=tdab(rock,3000,26,9,1.2,.5,.10,327)
for i in range(70):
    x,y,a=r.random()*N,r.random()*N,r.normal()*.35+(1.4 if r.random()<.6 else 0);P=[(x,y)]
    for _ in range(4+r.integers(8)): a+=r.normal()*.22;x+=12*math.cos(a);y+=12*math.sin(a);P.append((x,y))
    for ox in (0,N,-N):
        for oy in (0,N,-N): cv2.polylines(rock,[np.round((np.array(P)+[ox,oy])*16).astype(np.int32)],False,.08,2,cv2.LINE_AA,4)
Image.fromarray((np.dstack([turf,soil,rock]).clip(0,1)*255).astype(np.uint8)).save(out+'/grain.png')
tar=tdab(tf(10,330)*.35+.33,9000,12,7,math.pi/2,.9,.085,331)
for i in range(15000):
    x,y=r.random()*N,r.random()*N;b=.8+r.random()**3*3.4;v=float(np.clip(.52+r.normal()*.24,.1,1));P=[(x+b*math.cos(a)*(.7+.5*r.random()),y+b*math.sin(a)*(.7+.5*r.random())) for a in np.linspace(0,5.3,6)]
    if 6<x<N-6 and 6<y<N-6: cv2.fillPoly(tar,[np.round((np.array(P)+.9)*16).astype(np.int32)],max(0,v-.34),cv2.LINE_AA,4);cv2.fillPoly(tar,[np.round(np.array(P)*16).astype(np.int32)],v,cv2.LINE_AA,4)
wear=np.clip(.55*tf(22,340)+.45*tf(90,345,3),0,1);low=tf(4,350,6,.5)
Image.fromarray((np.dstack([tar,wear,low]).clip(0,1)*255).astype(np.uint8)).save(out+'/tar.png')
json.dump({'strips':S,'rects':R,'road':DR,'size':[W,H]},open(out+'/atlas.json','w'),indent=1)
