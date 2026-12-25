"""graph paper, enamel sign wear and tin: all generated here."""
import numpy as np,cv2
r=np.random.default_rng(5)
def n(h,w,s,o=4):
    a=np.zeros((h,w),np.float32)
    for i in range(o):
        q=max(2,int(s/2**i));a+=cv2.resize(r.random((h//q+3,w//q+3),dtype=np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i
    return (a-a.min())/np.ptp(a)
def save(f,rgb,al,q=82):cv2.imwrite(f,np.dstack([np.clip(rgb,0,255)[...,::-1],np.clip(al,0,1)*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
# engineer's graph paper: two pages, worn, pencil dirt
H,W=1000,1720;p=np.ones((H,W,3),np.float32)*[226,222,203];p+=(n(H,W,260)-.5)[...,None]*18+(r.random((H,W,1),dtype=np.float32)-.5)*7
g=np.zeros((H,W),np.float32)
for x in range(0,W,25):g[:,x:x+1]=np.maximum(g[:,x:x+1],.6 if x%125 else 1)
for y in range(0,H,25):g[y:y+1]=np.maximum(g[y:y+1],.6 if y%125 else 1)
g*=.34+.3*n(H,W,90);p=p*(1-g[...,None])+np.array([112,146,150])*g[...,None]
x=np.arange(W);p*=(1-.30*np.exp(-np.abs(x-W/2)/26)-.05*np.exp(-np.abs(x-W/2)/120))[None,:,None]
yy,xx=np.mgrid[0:H,0:W]
e=np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,H-1-yy))+n(H,W,70)*7-5;p*=(1-.16*np.exp(-np.clip(e,0,None)/26))[...,None]
save('paper.webp',p,np.clip(e/1.6,0,1),76)
# a road-sign wear mask used as CSS mask: chips at rims, scratches, rust runs show the picture through
def wear(f,h,w,amt,rim=30.):
    a=n(h,w,60,5);yy,xx=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))
    m=a*(.62+.38*np.exp(-e/rim))+.12*np.exp(-e/10.);t=np.quantile(m,1-amt);k=np.clip((t-m)*18+.5,0,1).astype(np.float32)
    sc=np.zeros((h,w),np.uint8)
    for _ in range(int(22*w/800)):
        x0,y0=r.integers(0,w),r.integers(0,h);cv2.line(sc,(int(x0),int(y0)),(int(x0+r.integers(-90,90)),int(y0+r.integers(-20,20))),int(r.integers(60,190)),1,cv2.LINE_AA)
    k*=1-sc/255.*.45;save(f,np.ones((h,w,3))*255,k,70)
wear('wear.webp',500,1000,.02);wear('wear2.webp',420,1500,.035,1e6)
# sun-bleach + rust shade laid over sign colours (multiply)
h,w=500,1000;b=n(h,w,230);c=np.ones((h,w,3),np.float32)*(205+50*b[...,None]);run=cv2.GaussianBlur((n(h,w,34)>.80).astype(np.float32),(0,0),2);run=cv2.blur(run,(3,70),anchor=(1,69));c=c*(1-run[...,None]*.75)+np.array([150,92,52])*run[...,None]*.75
save('bleach.webp',c,np.ones((h,w)),70)
