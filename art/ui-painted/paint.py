"""python3 paint.py : watercolour icons, papers, swatches and the road atlas. Icon shapes come from ../ui-kit/sprites.png (our own drawings); every colour area is rounded, laid in as a wash
with pigment at its rim, and drawn round with a pencil that wavers."""
import numpy as np,cv2,json,math
from PIL import Image
R=np.random.default_rng(8)
def fbm(h,w,s,seed,o=4):
    r=np.random.default_rng(seed);v=np.zeros((h,w),np.float32);a=.5;n=0
    for i in range(o):
        k=max(2,int(s*2**i));g=r.random((int(h/max(h,w)*k)+3,int(w/max(h,w)*k)+3)).astype(np.float32);v+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);n+=a;a*=.5
    return v/n
def warp(im,amp,s,seed,border=cv2.BORDER_CONSTANT):h,w=im.shape[:2];y,x=np.mgrid[:h,:w].astype(np.float32);return cv2.remap(im,x+(fbm(h,w,s,seed)-.5)*2*amp,y+(fbm(h,w,s,seed+1)-.5)*2*amp,cv2.INTER_LINEAR,borderMode=border)
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def wash(lab,cols,ink,scale,seed,pencil=1.):
    """lab: label map (-1 = nothing); cols: list of rgb 0..1; ink: label index of the drawn outline or None -> rgba"""
    h,w=lab.shape;ks=[k for k in np.unique(lab) if k>=0];M=np.stack([cv2.GaussianBlur((lab==k).astype(np.float32),(0,0),scale) for k in [-1]+ks]);M=np.stack([warp(m,scale*.42,7,seed) for m in M]);who=M.argmax(0);out=np.zeros((h,w,3),np.float32);al=(who>0).astype(np.float32)
    pig=fbm(h,w,5,seed+3)-.5;gr=fbm(h,w,120,seed+4,2)-.5;line=np.zeros((h,w),np.float32)
    for i,k in enumerate(ks):
        m=(who==i+1).astype(np.uint8)
        if not m.any():continue
        d=cv2.distanceTransform(m,cv2.DIST_L2,5);c=np.array(cols[k],np.float32)
        if k==ink:out[m>0]=(np.array([.17,.17,.24])+.10*gr[m>0][:,None]);continue
        rim=np.exp(-(d/(scale*.55))**1.6);t=(.99+.30*pig+.09*gr)*(1-.30*rim)+.13*ss(0,scale*3,d);col=c[None]*t[m>0][:,None];lum=ss(.52,.72,fbm(h,w,6,seed+20+i))*.24;col=col*(1-lum[m>0][:,None])+np.array([.98,.955,.89])*lum[m>0][:,None];out[m>0]=col
        e=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8));line=np.maximum(line,cv2.GaussianBlur(e.astype(np.float32),(0,0),scale*.09))
    press=ss(.30,.62,fbm(h,w,14,seed+9))*.8+.2;p=np.clip(line*pencil*1.5,0,1)*press*(.7+.6*(gr+.5));out=out*(1-p[...,None]*.62)+np.array([.15,.15,.22])*p[...,None]*.62
    return np.dstack([np.clip(out,0,1),cv2.GaussianBlur(al,(0,0),.8)])
sv=lambda a,n,s=None,q=90:(lambda im:im.resize(s,Image.LANCZOS) if s else im)(Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))).save(n,quality=q,method=6)
S=json.load(open('../ui-kit/sprites.json'));src=np.array(Image.open('../ui-kit/sprites.png').convert('RGBA'));C=128;K=16;W=8;rows=max(v[1] for v in S.values())+1;at=np.zeros((rows*C,W*C,4),np.float32);INK=(0x14,0x17,0x22)
soft={(0x23,0x2c,0x49):(.24,.32,.47),(0x40,0x55,0x7a):(.33,.47,.63),(0x70,0x90,0xac):(.53,.68,.78),(0xbc,0xcc,0xcd):(.83,.88,.86),(0xb8,0x32,0x2f):(.76,.24,.20),(0xdf,0x60,0x47):(.90,.44,.32),(0x7d,0x20,0x28):(.55,.18,.19),(0xd3,0x9f,0x48):(.87,.66,.32),(0xed,0xc8,0x73):(.95,.82,.50),(0xf6,0xe9,0xbf):(.98,.94,.81)}
for n,(x,y) in S.items():
    a=src[y*24:y*24+24,x*24:x*24+24];pal=[];lab=np.full((24,24),-1)
    for j in range(24):
        for i in range(24):
            if a[j,i,3]:
                c=tuple(int(v) for v in a[j,i,:3])
                if c not in pal:pal.append(c)
                lab[j,i]=pal.index(c)
    # the outer dark line belonged to the pixel grid: only inner darks stay
    ink=pal.index(INK) if INK in pal else None
    if ink is not None:
        out=np.zeros((26,26),np.uint8);out[1:-1,1:-1]=lab>=0;rim=(cv2.erode(out,np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8))[1:-1,1:-1]==0)&(lab==ink);nb=lab.copy()
        for _ in range(2):
            for j,i in zip(*np.where(rim&(nb==ink))):
                q=[nb[jj,ii] for jj,ii in((j-1,i),(j+1,i),(j,i-1),(j,i+1),(j-1,i-1),(j+1,i+1),(j-1,i+1),(j+1,i-1)) if 0<=jj<24 and 0<=ii<24 and nb[jj,ii]>=0 and nb[jj,ii]!=ink]
                if q:nb[j,i]=max(set(q),key=q.count)
        lab=nb
    big=np.pad(np.kron(lab,np.ones((K,K),int)),(K,K),constant_values=-1);cols=[soft.get(c,tuple(v/255 for v in c)) for c in pal];r=wash(big,cols,ink,K*.52,hash(n)%997 if 0 else sum(map(ord,n)),1.6);at[y*C:y*C+C,x*C:x*C+C]=cv2.resize(r*np.dstack([r[...,3:]]*3+[np.ones_like(r[...,3:])]),(C,C),interpolation=cv2.INTER_AREA)
a=at[...,3:];at[...,:3]=np.where(a>.01,at[...,:3]/np.maximum(a,.01),0);sv(at,'icons.webp')
def paper(w,h,seed,tint=(.965,.935,.860),deck=9,stain=.5):
    g=(fbm(h,w,w/3.2,seed,2)-.5)*.055+(fbm(h,w,5,seed+1)-.5)*.055*stain;y,x=np.mgrid[:h,:w].astype(np.float32);d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))-deck*(.35+1.1*fbm(h,w,26,seed+2));al=ss(0,1.6,d);c=np.array(tint)*(1+g[...,None]);c=c*(1-.13*np.exp(-np.maximum(d,0)/13)[...,None]*np.array([.6,1,1.8]));r=np.hypot(x-w*.86,y-h*.88)/(h*.17);ring=np.exp(-((r-1)/.035)**2)*ss(.35,.7,fbm(h,w,9,seed+5))*.09*stain;c=c*(1-ring[...,None]*np.array([.5,.9,1.4]));return np.dstack([c,al])
sv(paper(1500,900,3),'sheet.webp',q=84);sv(paper(760,260,14,deck=6,stain=.2),'slip.webp',q=84)
def swatch(w,h,seed,col,dry=.5):
    """one loaded brush pulled across: ragged ends, streaks along the pull"""
    y,x=np.mgrid[:h,:w].astype(np.float32);st=cv2.resize(np.random.default_rng(seed).random((h//3,7)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);e=np.minimum(x-w*.05*st*1.6,w-1-x-w*.07*st*1.9);t=np.minimum(y,h-1-y)-h*.10*fbm(h,w,8,seed+1);al=ss(0,3,e)*ss(0,3,t)*(1-ss(.80,.93,st*.7+.45*x/w)*dry);c=np.array(col)*(.84+.26*st+.22*(fbm(h,w,6,seed+2)-.5))[...,None];rim=np.exp(-np.minimum(e,t).clip(0)/5);return np.dstack([c*(1-.22*rim[...,None]),al])
for n,s,c in(('sw_ink',5,(.17,.24,.34)),('sw_ochre',6,(.86,.60,.26)),('sw_red',7,(.72,.24,.20)),('sw_teal',9,(.20,.38,.38))):sv(swatch(520,140,s,c),n+'.webp',q=86)
q=np.zeros((256,256,3),np.float32)
def cell(seed,on):
    n=192;y,x=np.mgrid[:n,:n].astype(np.float32);d=np.minimum(np.minimum(x,n-1-x),np.minimum(y,n-1-y))-7-7*(fbm(n,n,6,seed)-.5);m=ss(0,2,d);c=np.array((.93,.79,.48) if on else (.885,.835,.725))*(1+.16*(fbm(n,n,5,seed+1)-.5))[...,None];rim=np.exp(-np.maximum(d,0)/5);c=c*(1-.20*rim[...,None]);ln=np.exp(-((d-1.5)/1.1)**2)*(.35+.65*ss(.35,.6,fbm(n,n,12,seed+2)));c=c*(1-ln[...,None]*(.75 if on else .42));return np.dstack([c,m*(1 if on else .92)])
sv(np.hstack([cell(30,0),cell(37,0),cell(44,0),cell(51,1)]),'cells.webp',q=86)
# the atlas: walked country in colour, the rest only pencilled
H,Wd=720,1056;e=fbm(H,Wd,6,71,6)*.75+.25*fbm(H,Wd,2.4,72);e=(e-e.min())/(e.max()-e.min());y,x=np.mgrid[:H,:Wd].astype(np.float32);PL=[(180,576),(372,420),(624,288),(900,180)];wob=(fbm(H,Wd,9,73)-.5)*150;kn=np.min([np.hypot(x-a,y-b) for a,b in PL[:3]],0)+wob;known=1-ss(188,206,kn);riv=np.abs(y-(262+118*np.sin(x*.0076)+x*.10-160*x/Wd));wet=ss(9,0,riv-(22+75*fbm(H,Wd,7,74)*(.45+.9*ss(300,520,x))))
bg=paper(Wd,H,60,(.955,.915,.815),0,.6)[...,:3];ramp=[(.0,(.55,.68,.50)),(.32,(.70,.76,.52)),(.46,(.92,.82,.55)),(.60,(.87,.68,.46)),(.74,(.70,.66,.68)),(1.,(.88,.89,.90))]
col=np.stack([np.interp(e,[r[0] for r in ramp],[r[1][k] for r in ramp]) for k in range(3)],-1).astype(np.float32);gx=cv2.Sobel(cv2.GaussianBlur(e.astype(np.float32),(0,0),3),cv2.CV_32F,1,0)*26+cv2.Sobel(cv2.GaussianBlur(e.astype(np.float32),(0,0),3),cv2.CV_32F,0,1)*26
col*=(1+np.clip(gx*2.2,-.16,.12)+.22*(fbm(H,Wd,8,76)-.5))[...,None];blue=np.array([.36,.55,.70])*(1+.35*(fbm(H,Wd,10,77)-.5)+.05*np.sin(y*.30+9*fbm(H,Wd,4,78)))[...,None];col=col*(1-wet[...,None])+blue*wet[...,None];wr=np.exp(-((wet-.5)/.28)**2);col*=(1-.26*wr)[...,None]
es=cv2.GaussianBlur(e.astype(np.float32),(0,0),5);f=(es*15)%1;g=np.hypot(cv2.Sobel(es,cv2.CV_32F,1,0),cv2.Sobel(es,cv2.CV_32F,0,1))*15/8;dl=np.minimum(f,1-f)/np.maximum(g,2e-3);cont=np.exp(-(dl/1.0)**2)*(.35+.65*ss(.3,.6,fbm(H,Wd,22,79)))*(1-wet)
kr=np.exp(-((kn-196)/9)**2)*.20;m=bg*(1-.24*cont[...,None])*(1-.10*wr[...,None]*(1-known[...,None]));m=m*(1-known[...,None]*.90)+col*(.93+.07*bg)*known[...,None]*.90;m*=(1-cont*known*.38-kr)[...,None]
im=(np.clip(m,0,1)*255).astype(np.uint8).copy()
def road(a,b,done,sd):
    r=np.random.default_rng(sd);t=np.linspace(0,1,90);wv=np.convolve(r.normal(size=130),np.ones(24)/24,'same')[:90]*34;P=np.stack([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+np.sin(t*6.28)*28+wv*np.sin(t*math.pi)],-1)
    for i in range(89):
        if not done and i%9>4:continue
        p,q=[tuple(int(v*16) for v in k) for k in P[i:i+2]]
        if done:cv2.line(im,p,q,(66,58,66),13,cv2.LINE_AA,4)
        else:cv2.line(im,p,q,(176,60,46),6,cv2.LINE_AA,4)
    if done:
        for i in range(89):p,q=[tuple(int(v*16) for v in k) for k in P[i:i+2]];cv2.line(im,p,q,(247,232,190),7,cv2.LINE_AA,4)
road(PL[0],PL[1],1,1);road(PL[1],PL[2],1,2);road(PL[2],PL[3],0,3);Image.fromarray(im).save('atlas.webp',quality=86,method=6)
v=at.copy();b=v[...,:3]*v[...,3:]+(1-v[...,3:])*np.array([.965,.935,.86]);cv2.imwrite('/tmp/m1.png',(np.clip(b,0,1)[...,::-1]*255).astype(np.uint8));cv2.imwrite('/tmp/m2.png',im[...,::-1])
