"""python3 road.py <out dir>: the sounds of driving (seamless loops) and "road", an original tune for a long straight. Everything is synthesised here."""
import sys,numpy as np
sys.argv=[sys.argv[0]]+sys.argv[1:];src=open(__file__.replace('road.py','score.py')).read().split('# ---- home:')[0]
exec(src)
rng=np.random.default_rng(7)
def loop(x,f=.35): # crossfade the end over the start
    n=int(f*SR);w=np.sqrt(np.linspace(0,1,n));y=x[...,:-n].copy();y[...,:n]=y[...,:n]*w+x[...,-n:]*w[::-1];return y
def nz(d,lo,hi):return flt(rng.standard_normal(int(d*SR)),[lo,hi],'band')
def engine(load): # four cylinders at 25 Hz firing (750 rpm); played faster for more revs
    d=6.35;t=np.arange(int(d*SR))/SR;ph=2*np.pi*25*t+.05*np.sin(2*np.pi*.7*t);y=np.zeros_like(t)
    amp=[.55,1,.42,.62,.30,.34,.16,.20,.12,.10,.07,.06] if not load else [.45,1,.62,.85,.52,.60,.36,.40,.27,.24,.18,.15]
    for i,a in enumerate(amp):y+=a*np.sin((i+1)*ph/1+i*1.3+.10*np.sin(ph/4*(1+i%2)))
    cyl=1+.13*np.sin(ph/4)+.08*np.sin(ph/2+.6);y*=cyl
    puff=np.clip(np.sin(ph),0,1)**3*nz(d,90,900 if not load else 1800);y=y/3+puff*(.9 if not load else 1.3)
    y=flt(np.tanh(y*1.1),520 if not load else 1150);return loop(np.vstack([y,np.roll(y,60)*.95]))
def tyre():
    d=7;a=nz(d,60,420)*.8+nz(d,420,1300)*.28;m=1+.18*np.sin(2*np.pi*.41*np.arange(len(a))/SR);return loop(np.vstack([a*m,np.roll(a,900)*m]))
def gravel():
    d=7;n=int(d*SR);x=np.zeros(n)
    for _ in range(5200):
        i=rng.integers(0,n-900);f=rng.uniform(500,3800);k=np.arange(700)/SR;x[i:i+700]+=rng.random()**3*np.exp(-k*rng.uniform(180,520))*np.sin(2*np.pi*f*k)
    x=x+nz(d,150,900)*.10;return loop(np.vstack([x,np.roll(x,1300)]))
def air():
    d=9;t=np.arange(int(d*SR))/SR;a=nz(d,140,700)*(1+.35*np.sin(2*np.pi*.23*t)+.2*np.sin(2*np.pi*.61*t+1));b=nz(d,900,3200)*.22*(1+.5*np.sin(2*np.pi*.37*t+2));y=a+b;return loop(np.vstack([y,np.roll(y,2600)]))
def water():
    d=6;y=nz(d,900,5200)*.8+nz(d,300,900)*.3;return loop(np.vstack([y,np.roll(y,1700)]))
def cabin(): # inside a car on a wet road: heavy below 100 Hz, falling about 4 dB an octave, a few drops on the roof (band levels measured from the author's own clip)
    d=11;n=int(d*SR);X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);lv=np.interp(np.log(np.maximum(f,1)),np.log([20,40,55,80,125,200,320,500,800,1300,2000,3200,5000,8000,11000]),[-60,-34,-32,-38,-44,-46,-57,-62,-67,-72,-72,-75,-80,-91,-130]);y=np.fft.irfft(X*10**(lv/20),n);t=np.arange(n)/SR;y/=y.std();y*=1+.16*np.sin(2*np.pi*.29*t)+.10*np.sin(2*np.pi*.71*t+1);z=np.zeros(n)
    for _ in range(260):
        i=rng.integers(0,n-1400);k=np.arange(1200)/SR;z[i:i+1200]+=rng.random()**2*np.exp(-k*rng.uniform(150,320))*np.sin(2*np.pi*rng.uniform(260,900)*k)
    y=y+z*.55;return loop(np.vstack([y,np.roll(y,1900)]))
def pluck(m,d=2.6,v=.6,b=.5): # a nylon string
    f=440*2**((m-69)/12);N=int(SR/f);n=int(d*SR);x=flt(rng.uniform(-1,1,N*2),min(5200,f*9))[:N];y=np.zeros(n);y[:N]=x;c=.996-.0012*max(0,(m-50)/24)
    k=np.arange(N,n,N)
    for s in k:
        e=min(n,s+N);p=y[s-N:s];q=np.concatenate([y[max(0,s-N-1):s-N] if s-N>0 else [0],p[:-1]]);y[s:e]=(c*((1-b*.5)*p+b*.5*q))[:e-s]
    y=np.interp(np.arange(n)*(N+b*.5)*f/SR,np.arange(n),y,right=0) # in tune: the string's true length is not a whole number of samples
    y*=np.exp(-np.arange(n)/SR*.9);a=int(.004*SR);y[:a]*=np.linspace(0,1,a);return v*flt(y/(np.abs(y).max()+1e-9),4200)
def road():
    bpm=84;b=60/bpm;C=[(43,[59,62,67]),(40,[59,62,67]),(36,[60,64,67]),(38,[57,62,66]),(43,[59,62,67]),(47,[59,62,66]),(48,[60,64,67]),(38,[57,62,67])];rep=5;L=np.zeros((2,int((len(C)*4*b*rep+7)*SR)))
    T=[[(0,74),(1.5,71),(2.5,67),(3,69)],[(0,71),(2,67)],[(.5,64),(1.5,67),(2.5,72),(3,71)],[(0,69)],[(0,74),(1.5,76),(2.5,74),(3,71)],[(0,69),(1.5,71)],[(0,72),(1.5,71),(2.5,67)],[(0,69),(2,66)]]
    for r in range(rep):
        for i,(bs,ch) in enumerate(C):
            t=(r*len(C)+i)*4*b;put(L,pluck(bs,3.0,.62),t,.9,-.05)
            for j,k in enumerate([0,2,1,2,0,2,1,2]):
                if j==0 and r==0 and i==0:continue
                put(L,pluck(ch[k],1.9,.36+.07*rng.random()),t+j*b/2+rng.normal(0,.006)+(.018 if j%2 else 0),.62,-.30+.18*k)
            if r>0:put(L,pad([m for m in ch],4*b+1.5,1.0,1.5,900,.26),t,.42,0)
            if r in(1,2,4):
                for s,m in T[i]:put(L,piano(m,3.2,.42),t+s*b+rng.normal(0,.01),.60,.22)
            if r in(2,4):
                for s,m in T[(i+2)%8][:2]:put(L,pluck(m-12,2.0,.32),t+s*b+b/2,.42,.40)
            if r>=1:
                for q in range(4):
                    n=int(.16*SR);x=flt(rng.standard_normal(n),[2400,7000],'band')*np.exp(-np.arange(n)/SR*(30 if q%2 else 60));put(L,x,t+q*b,.050 if q%2 else .026,.1)
    return rev(L,2.2,.20,3600)
if __name__=='__main__':
    for n,x,l in(('eng0',engine(0),-20),('eng1',engine(1),-20),('tyre',tyre(),-22),('gravel',gravel(),-22),('air',air(),-22),('wash',water(),-22),('cabin',cabin(),-20)):save(n,x,l,'80k')
    save('road',road(),-18,'112k',5)
