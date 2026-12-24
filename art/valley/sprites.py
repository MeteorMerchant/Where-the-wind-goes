"""python3 sprites.py : paints the tree and grass cards, stroke by stroke. RGB = (light from the left, inner shade, warm tip), A = shape; the runtime colours and lights them."""
import numpy as np,cv2,math,os
R=np.random.default_rng(5);W,H=512,1024
def new():return np.zeros((H,W,4),np.float32)
def stroke(im,p,q,w,lit,ao,tip):
    n=max(2,int(np.hypot(q[0]-p[0],q[1]-p[1])/6));P=[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+w*.8*t*t) for t in np.linspace(0,1,n)]
    for i in range(n-1):
        ww=max(1,int(w*(1-.75*i/n)));cv2.line(im,tuple(int(v*8) for v in P[i]),tuple(int(v*8) for v in P[i+1]),(lit,ao,tip,1),ww,cv2.LINE_AA,3)
def pine(kind):
    im=new();cx=W/2;top=40+R.random()*30;bot=H-30;lean=R.normal()*14;cv2.line(im,(int(cx),H-2),(int(cx+lean),int(top)),(.35,.45,.1,1),13,cv2.LINE_AA)
    wid=[150,190,125][kind%3];n=30
    for layer in range(2):
        for k in range(n):
            t=(k+.5)/n;y=top+(bot-120-top)*t**1.02+R.normal()*11;hw=(16+wid*t**.86)*(.58+.62*R.random())*(1 if layer else 1.08);x0=cx+lean*(1-t)
            for j in range(int(5+hw/7)):a=x0+R.normal()*hw*.30;ln=18+30*t;stroke(im,(a,y+R.normal()*12),(a+R.normal()*12+(a-x0)*.35,y+ln*(1.1+R.random())),7+3*t,np.clip(.5-.5*(a-x0)/hw+.1*R.normal(),0,1),np.clip(.42+.25*R.random()-.2*(1-layer),0,1),.25)
            for side in (-1,1):
                if R.random()<.07+.10*(kind==2):continue
                m=11+int(hw/8)
                for j in range(m):
                    u=(j+.5*R.random())/m;a=x0+side*hw*u*.92;b=y+hw*.30*u+R.normal()*4;ln=(16+20*(1-u)+10*t)*(1 if layer else 1.25);an=side*(.35+.35*R.random());e=(a+side*ln*math.cos(an),b+ln*(.55+.35*R.random()))
                    lit=np.clip(.55-side*.35*u+.10*R.normal(),0,1);ao=np.clip(.25+.75*u-.18*(1-layer)+.12*(1-t),0,1);stroke(im,(a,b),e,6.5+2.5*t,lit,ao*(.65 if not layer else 1),u**2)
    return im
def broad(kind):
    im=new();cx=W/2;base=H-8;s=.44+.03*R.random()
    def br(x,y,a,l,w,d):
        x1,y1=x+l*math.sin(a),y-l*math.cos(a);cv2.line(im,(int(x),int(y)),(int(x1),int(y1)),(.4,.4,.1,1),max(1,int(w)),cv2.LINE_AA)
        if d==0:tips.append((x1,y1));return
        for _ in range(3 if d>2 else 2):br(x1,y1,a*.8+R.normal()*.42,l*(.66+.16*R.random()),w*.62,d-1)
        if d<3:tips.append((x1,y1))
    tips=[];br(cx,base,R.normal()*.06,300*s,26,5);tips=np.array(tips);c=tips.mean(0);ext=np.abs(tips-c).max(0)+30
    ls=[]
    for (x,y) in tips:
        for _ in range(26):ls.append((x+R.normal()*30,y+R.normal()*26,R.random()))
    ls=[q for q in ls if 24<q[0]<W-24 and q[1]>24];ls.sort(key=lambda q:q[2]);n=len(ls)
    for i,(x,y,z) in enumerate(ls):
        u=(x-c[0])/ext[0];v=(y-c[1])/ext[1];r=min(1,math.hypot(u,v));lit=np.clip(.52-.42*u-.18*v+.10*R.normal(),0,1);ao=np.clip(.30+.45*r-.30*v+.25*i/n,0,1);a=R.random()*6.28;cv2.ellipse(im,(int(x),int(y)),(int(9+5*R.random()),int(5+3*R.random())),math.degrees(a),0,360,(lit,ao,r*r,1),-1,cv2.LINE_AA)
    return im
def grass(kind):
    im=new()
    for i in range(120):
        x=60+R.random()*(W-120);h=(420+430*R.random())*(1-.55*abs(x-W/2)/(W/2));b=(x-W/2)*.35+R.normal()*50;P=[(x+b*t*t,H-2-h*t*(1-.10*abs(b)/200*t)) for t in np.linspace(0,1,14)];sh=.35+.65*i/120
        for j in range(13):cv2.line(im,tuple(int(v*8) for v in P[j]),tuple(int(v*8) for v in P[j+1]),(.5-.3*(x-W/2)/(W/2),sh*(.25+.75*j/13),j/13.,1),max(1,int(9*(1-j/14.))),cv2.LINE_AA,3)
        if i%2==0 and kind==0:
            for k in range(11):t=1-k*.018;q=(x+b*t*t+(6 if k%2 else -6),H-2-h*t);cv2.ellipse(im,(int(q[0]),int(q[1])),(5,12),(-28 if k%2 else 28)+b*.1,0,360,(.6,sh,1,1),-1,cv2.LINE_AA)
    return im
S=[pine(0),pine(1),pine(2),broad(0),broad(1),grass(0),grass(1),pine(4)]
out=np.zeros((1024,2048,4),np.float32)
for i,s in enumerate(S):
    a=s[...,3:4];rgb=np.where(a>.02,s[...,:3]/np.maximum(a,.02),0);k=(a>.5).astype(np.float32)[...,0];f=rgb.copy()
    for r in (3,9,27,81):b=cv2.blur(rgb*k[...,None],(r,r));w=cv2.blur(k,(r,r))[...,None];f=np.where((k[...,None]<.5)&(f.sum(-1,keepdims=True)<1e-4)&(w>1e-3),b/np.maximum(w,1e-3),f)
    t=np.concatenate([np.where(k[...,None]>.5,rgb,f),a],-1);out[(i//4)*512:(i//4)*512+512,(i%4)*256:(i%4)*256+256]=cv2.resize(t,(256,512),interpolation=cv2.INTER_AREA)
out=out[:, :1024];os.makedirs('textures',exist_ok=True)
from PIL import Image
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8),'RGBA').save('textures/cards.png')
b=np.array([.10,.12,.08])+out[...,:1]*np.array([.5,.45,.2])*out[...,1:2]+out[...,2:3]*np.array([.3,.2,.02]);v=b*out[...,3:]+(1-out[...,3:])*.75;cv2.imwrite('/tmp/m1.jpg',(np.clip(v,0,1)[...,::-1]*255).astype(np.uint8))
