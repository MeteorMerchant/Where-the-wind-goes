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
    """round crown built from leaf clumps, dark gaps between them"""
    im=new();cx=W/2;cv2.line(im,(int(cx),H-6),(int(cx+R.normal()*12),int(H*.56)),(.4,.4,.1,1),24,cv2.LINE_AA)
    for a in (-.6,-.2,.35,.7):cv2.line(im,(int(cx),int(H*.72)),(int(cx+math.sin(a)*230),int(H*.72-math.cos(a)*230)),(.4,.35,.1,1),11,cv2.LINE_AA)
    rx,ry=[(185,250),(205,215)][kind];cy=H*.40;C=[]
    for _ in range(34):
        a=R.random()*6.283;q=math.sqrt(R.random())*.80;C.append((cx+math.cos(a)*q*rx,cy+math.sin(a)*q*ry,55+30*R.random()))
    C.sort(key=lambda c:c[1]+R.normal()*60,reverse=True)
    for x,y,r in C:
        for _ in range(95):
            a=R.random()*6.283;q=math.sqrt(R.random());u,v=math.cos(a)*q,math.sin(a)*q;X,Y=x+u*r,y+v*r*.82;g=(X-cx)/rx
            if not(20<X<W-20 and Y>20):continue
            lit=np.clip(.55-.30*u-.25*v-.22*g+.08*R.normal(),0,1);ao=np.clip(.62-.42*v+.08*R.normal(),.12,1);cv2.ellipse(im,(int(X),int(Y)),(int(11+6*R.random()),int(7+3*R.random())),R.random()*180,0,360,(lit,ao,max(0,-v)*.8+.1,1),-1,cv2.LINE_AA)
    return im
def dead():
    """a spruce that drowned or dried: grey spar, broken arms"""
    im=new();cx=W/2;cv2.line(im,(int(cx),H-2),(int(cx+16),70),(.5,.7,.3,1),15,cv2.LINE_AA);cv2.line(im,(int(cx+2),H-2),(int(cx+15),110),(.75,.9,.4,1),6,cv2.LINE_AA)
    for k in range(46):
        t=(k+R.random())/46;y=100+t*(H-330);x=cx+16*(1-t);s=1 if R.random()<.5 else -1;l=(30+150*t**.8)*(.25+.75*R.random());a=.15+.5*R.random();x1,y1=x+s*l*math.cos(a),y+l*math.sin(a)*.9;cv2.line(im,(int(x),int(y)),(int(x1),int(y1)),(.55-.2*s,.65,.4,1),max(2,int(7-3*R.random())),cv2.LINE_AA)
        for _ in range(3):u=.3+.7*R.random();p=(x+(x1-x)*u,y+(y1-y)*u);cv2.line(im,(int(p[0]),int(p[1])),(int(p[0]+s*14+R.normal()*8),int(p[1]+18+R.random()*22)),(.5,.55,.4,1),2,cv2.LINE_AA)
    return im
def grass(kind):
    im=new()
    for i in range(120):
        x=60+R.random()*(W-120);h=(420+430*R.random())*(1-.55*abs(x-W/2)/(W/2));b=(x-W/2)*.35+R.normal()*50;P=[(x+b*t*t,H-2-h*t*(1-.10*abs(b)/200*t)) for t in np.linspace(0,1,14)];sh=.35+.65*i/120
        for j in range(13):cv2.line(im,tuple(int(v*8) for v in P[j]),tuple(int(v*8) for v in P[j+1]),(.5-.3*(x-W/2)/(W/2),sh*(.25+.75*j/13),j/13.,1),max(1,int(9*(1-j/14.))),cv2.LINE_AA,3)
        if i%2==0 and kind==0:
            for k in range(11):t=1-k*.018;q=(x+b*t*t+(6 if k%2 else -6),H-2-h*t);cv2.ellipse(im,(int(q[0]),int(q[1])),(5,12),(-28 if k%2 else 28)+b*.1,0,360,(.6,sh,1,1),-1,cv2.LINE_AA)
    return im
S=[pine(0),pine(1),pine(2),broad(0),broad(1),grass(0),grass(1),dead()]
out=np.zeros((1024,2048,4),np.float32)
for i,s in enumerate(S):
    a=s[...,3:4];rgb=np.where(a>.02,s[...,:3]/np.maximum(a,.02),0);k=(a>.5).astype(np.float32)[...,0];f=rgb.copy()
    for r in (3,9,27,81):b=cv2.blur(rgb*k[...,None],(r,r));w=cv2.blur(k,(r,r))[...,None];f=np.where((k[...,None]<.5)&(f.sum(-1,keepdims=True)<1e-4)&(w>1e-3),b/np.maximum(w,1e-3),f)
    t=np.concatenate([np.where(k[...,None]>.5,rgb,f),a],-1);out[(i//4)*512:(i//4)*512+512,(i%4)*256:(i%4)*256+256]=cv2.resize(t,(256,512),interpolation=cv2.INTER_AREA)
out=out[:, :1024];os.makedirs('textures',exist_ok=True)
from PIL import Image
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8),'RGBA').save('textures/cards.png')
b=np.array([.10,.12,.08])+out[...,:1]*np.array([.5,.45,.2])*out[...,1:2]+out[...,2:3]*np.array([.3,.2,.02]);v=b*out[...,3:]+(1-out[...,3:])*.75;cv2.imwrite('/tmp/m1.jpg',(np.clip(v,0,1)[...,::-1]*255).astype(np.uint8))
