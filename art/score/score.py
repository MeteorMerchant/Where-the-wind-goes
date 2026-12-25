"""python3 score.py <out dir>: original music and effects, synthesised from nothing but this file. home (loop), blackout (45 s, cut to the shots),
after (the two days and the page), and the noises of things breaking."""
import sys,os,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,sosfiltfilt
import soundfile as sf
O=sys.argv[1];os.makedirs(O,exist_ok=True);SR=44100;R=np.random.default_rng(7)
N=lambda s:int(s*SR);T=lambda s:np.arange(N(s))/SR
hz=lambda m:440*2**((m-69)/12)
def flt(x,f,k='low',o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def put(b,x,t,g=1,pan=0):
    i=max(0,N(t));n=min(len(x),b.shape[1]-i)
    if n>0:b[0,i:i+n]+=x[:n]*g*np.cos((pan+1)*np.pi/4);b[1,i:i+n]+=x[:n]*g*np.sin((pan+1)*np.pi/4)
def rev(b,sec=2.6,wet=.3,dark=4200):
    t=T(sec);o=b.copy()
    for c in(0,1):
        ir=R.standard_normal(len(t))*np.exp(-t*6.2/sec);ir=flt(ir,dark);ir[:N(.012)]=0;ir/=np.sqrt((ir**2).sum());o[c]+=wet*fftconvolve(b[c],ir)[:b.shape[1]]
    return o
def piano(m,d=4,v=.6):
    f=hz(m);t=T(d);x=np.zeros(len(t));B=.0004
    for k in range(1,14):
        fk=f*k*np.sqrt(1+B*k*k)
        if fk>9000:break
        a=(1/k**(1.25+.7*(1-v)))*np.exp(-t*(.55+.32*k)*(f/220)**.45)
        for det in(-.35,.3):x+=a*np.sin(2*np.pi*(fk+det*.6)*t+R.random()*6)
    h=flt(R.standard_normal(N(.05)),1200)*np.exp(-T(.05)*90);x[:len(h)]+=h*.5;x*=np.minimum(1,t/.004);x[-N(.3):]*=np.linspace(1,0,N(.3));return flt(x,1500+3800*v)*v*.22
def pad(ms,d,att=2,rel=2.5,br=1400,v=.5,vib=.3):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for det in(-.09,-.03,.04,.10):
            p=np.cumsum(hz(m+det)*(1+.0018*vib*np.sin(2*np.pi*(4.6+R.random())*t+R.random()*6)))/SR+R.random();x+=2*(p%1)-1
    x=flt(flt(x,br),br*1.6);e=np.minimum(1,t/att)*np.minimum(1,(d-t)/rel);return x*e*v*.045
def choir(ms,d,v=.5):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for q in range(4):
            p=np.cumsum(hz(m+R.normal(0,.07))*(1+.004*np.sin(2*np.pi*(5+R.random())*t+R.random()*6)))/SR;x+=2*((p+R.random())%1)-1
    y=sum(g*flt(x,[f*.88,f*1.12],'band')for f,g in((420,1),(800,.8),(1150,.45),(2700,.16)));e=np.minimum(1,t/2.2)*np.minimum(1,(d-t)/2.4);return y*e*v*.05
def braam(m,d=3.4,v=1):
    t=T(d);x=sum(2*((hz(m+o+q)*t+R.random())%1)-1 for o in(0,12,-12,7)for q in(-.08,.07));c=np.exp(-t*1.1);y=flt(x,300)*.6+flt(x,1500)*c*.7;y=np.tanh(y*.55);return y*np.minimum(1,t/.05)*np.minimum(1,(d-t)/1.6)*v*.5
def drum(v=1,f=58,d=1.6):
    t=T(d);p=2*np.pi*np.cumsum(f*(1+1.7*np.exp(-t*26)))/SR;x=np.sin(p)*np.exp(-t*3.6)+.35*flt(R.standard_normal(len(t)),700)*np.exp(-t*22);return np.tanh(x*1.4)*v*.7
def riser(d,v=.5):
    t=T(d);u=t/d;x=R.standard_normal(len(t));y=np.zeros(len(t));K=24
    for k in range(K):
        a,b=k*len(t)//K,(k+1)*len(t)//K;y[a:b]=flt(x[max(0,a-2000):b],[200+2600*(k/K)**2,600+6000*(k/K)**2],'band')[-(b-a):]
    return y*u**2.4*v*.5
def save(n,b,l=-17,br='96k',fade=0):
    b=b/max(1e-6,np.abs(b).max())*.9
    if fade:b[:,-N(fade):]*=np.linspace(1,0,N(fade))
    sf.write('/tmp/m.wav',b.T,SR);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/m.wav','-af','loudnorm=I=%g:TP=-1.5:LRA=14'%l,'-ar','44100','-b:a',br,O+'/'+n+'.mp3'],check=True);print(n,b.shape[1]/SR)
# ---- home: evening, a slow left hand and a tune that never quite ends
def home():
    b=np.zeros((2,N(57.6)));bar=3.6;ch=[(41,57,60,64),(43,58,62,65),(38,57,60,65),(45,57,60,64),(41,57,60,67),(46,58,62,65),(43,55,58,62),(48,55,60,64)]*2
    tune=[(0,72,1.2),(1.2,69,.6),(1.8,67,1.8),(3.6,70,1.8),(5.4,69,1.8),(7.2,65,2.4),(9.6,67,1.2),(10.8,69,3.6),(14.4,72,1.2),(15.6,74,.6),(16.2,72,1.8),(18,70,1.2),(19.2,69,2.4),(21.6,67,1.8),(23.4,65,1.8),(25.2,67,3.6)]
    for i,c in enumerate(ch):
        t=i*bar
        for k,m in enumerate(c):
            put(b,piano(m,4.5,.34),(t+[0,.9,1.35,1.8][k]+R.normal(0,.012))%57.6,.8,-.3+.15*k)
        put(b,piano(c[2],3.5,.26),(t+2.7)%57.6,.7,.1)
    for r in(0,1):
        for(t,m,d)in tune:
            if r and t>14 and R.random()<.25:continue
            put(b,piano(m+(12 if r and t<8 else 0),4.5,.46),t+r*28.8+R.normal(0,.015),.95,.18)
    for i,c in enumerate(ch):put(b,pad([c[1],c[2]],4.6,1.4,1.6,700,.32),i*bar%53,.55,.2-.4*(i%2))
    b=rev(b,2.4,.34);tail=N(1.2);b[:,:tail]*=np.linspace(0,1,tail);b[:,-tail:]*=np.linspace(1,0,tail);save('home',b,-21,'80k')
# ---- blackout: cues are the shots in notebook.js
def blackout():
    C=[0,9.6,16.0,22.6,29.8,36.2];b=np.zeros((2,N(50)));t=T(50)
    dr=(np.sin(2*np.pi*36.7*t)+.6*np.sin(2*np.pi*36.95*t)+.35*np.sin(2*np.pi*73.6*t))*np.minimum(1,t/2)*(t<36.05)*.16;put(b,dr,0,1)
    put(b,drum(1.1,46,2.6),1.0,1.2)
    for i in range(10):put(b,drum(.45+.05*i,60-i,1.0),2.6+i*.40,1,(-1)**i*.35);put(b,piano(38+[0,1,0,3,1,0,5,3,1,-2][i],1.6,.5),2.6+i*.40,.5)
    put(b,pad([50,53,56],9.6,5,.8,900,.7),.6,1);put(b,riser(3.2,.7),6.4,.8)
    for c,m in((10.25,26),(22.8,25),(29.9,24)):put(b,braam(m,4.6,1.1),c,.95);put(b,drum(1.3,50,2.4),c,1.2)
    put(b,drum(1,48),12.0,.9);put(b,pad([50,51,57,62],7,1.2,1.5,1700,.7),9.8,.9)
    put(b,choir([62,65,69,74],8.2,1.1),15.4,1.0,-.2);put(b,choir([57,64,70,77],8,.9),16.4,.9,.25);put(b,pad([38,50,57,65,72],7.6,1.6,1.4,2200,.75),15.8,1)
    for i in range(4):put(b,drum(.8,44),16.2+i*1.6,.8)
    for i in range(18):# strings running underneath the wind
        put(b,pad([[50,57],[51,58],[53,60],[56,62]][(i//4)%4],.30,.02,.14,2600,.9,0),22.7+i*.4,.75,(-1)**i*.4)
        if i%2==0:put(b,drum(.75+.03*i,52),22.7+i*.4,.75,(-1)**(i//2)*.3)
    put(b,choir([62,63,69,75],7.4,1.0),22.6,.8);put(b,riser(3.4,1),26.3,.9)
    put(b,choir([57,60,63,69,72],6.4,1.3),29.7,1);put(b,pad([33,45,52,57,63],6.4,.5,.3,2600,1),29.8,1.1);put(b,drum(1.6,38,3),33.3,1.5);put(b,braam(21,3,1.2),33.3,1)
    i=N(36.0);b[:,i:]*=0 # everything stops at once
    b=rev(b,3.2,.36);cut=N(36.05);b[:,cut:cut+N(1.6)]*=np.linspace(1,.0,N(1.6))**2;b[:,cut+N(1.6):]=0
    q=np.zeros_like(b)
    for tt,m,v in((38.2,69,.36),(40.0,65,.32),(41.8,64,.30),(43.8,57,.34),(43.9,45,.3)):put(q,piano(m,5.5,v),tt,.5)
    w=flt(R.standard_normal(N(14)),[180,700],'band')*(.5+.5*np.sin(2*np.pi*.13*T(14)));put(q,w*np.minimum(1,T(14)/2)*np.minimum(1,(14-T(14))/3),36,.05)
    save('blackout',b+rev(q,3.4,.5),-15,'112k',2)
# ---- after: nearly nothing
def after():
    b=np.zeros((2,N(64)));P=[(0,[38,50,57]),(6.4,[34,50,58]),(12.8,[41,48,57]),(19.2,[36,48,55]),(25.6,[38,50,57]),(32,[34,46,53]),(38.4,[43,50,58]),(44.8,[45,52,57]),(51.2,[38,50,57])]
    for t,c in P:put(b,pad([c[1],c[2],c[0]+12],8.4,2.6,3,760,.55),t,.9);put(b,pad([c[0]],8,2,3,420,.6),t,.8);put(b,piano(c[0],6,.4),t+.1,.9,-.2)
    for t,m in((1.8,69),(3.0,65),(4.6,64),(8.4,62),(10,65),(14.6,69),(16.0,72),(17.4,69),(21,67),(23,64),(27.4,69),(28.6,70),(30.0,65),(34,62),(36,58),(40,62),(41.4,65),(43,67),(46.6,64),(48.6,61),(53,62),(55.4,65),(57.6,69)):put(b,piano(m,5.5,.36),t+R.normal(0,.02),.85,.2)
    save('after',rev(b,3.4,.45,3200),-21,'80k',4)
# ---- things breaking
def fx():
    def mono(n,x,l=-15,br='72k'):save(n,np.vstack([x,x*.96+.04*np.roll(x,37)]),l,br)
    t=T(3.2);x=np.tanh(3*(flt(R.standard_normal(len(t)),2600)*np.exp(-t*7)+1.4*np.sin(2*np.pi*np.cumsum(70*(1+1.5*np.exp(-t*18)))/SR)*np.exp(-t*3)));z=flt(R.standard_normal(len(t)),3500,'high')*(R.random(len(t))<.0025*np.exp(-t*1.1)+0);z=np.convolve(z,np.exp(-T(.012)*500),'same');buzz=np.sign(np.sin(2*np.pi*100*t))*np.exp(-t*5)*.35;mono('boom',x+z*7+flt(buzz,1800))
    t=T(5);d=R.random(len(t))<.0011*(np.exp(-((t-1.7)/1.0)**2)*3+.3);g=np.zeros(len(t))
    for i in np.where(d)[0]:
        L=N(.05+.12*R.random());k=flt(R.standard_normal(L),[250+900*R.random(),2200+2500*R.random()],'band')*np.exp(-np.arange(L)/L*6);g[i:i+L]+=k[:len(g)-i]*(.4+R.random())
    groan=np.sin(2*np.pi*np.cumsum(92-26*np.minimum(1,t/1.6)+7*np.sin(2*np.pi*3.1*t))/SR)*np.exp(-((t-.8)/.7)**2)*.5;lo=flt(R.standard_normal(len(t)),130)*np.exp(-((t-2.0)/.8)**2)*7;mono('collapse',np.tanh(g*1.7+groan+lo))
    t=T(14);w=sum(flt(R.standard_normal(len(t)),[f*.8,f*1.25],'band')*(.45+.55*np.sin(2*np.pi*r*t+p))for f,r,p in((190,.11,0),(420,.17,1),(760,.23,2.4),(1300,.31,4)));k=N(1.5);w[:k]=w[:k]*np.linspace(0,1,k)+w[-k:]*np.linspace(1,0,k);mono('gale',w[:-k],-20)
    t=T(1.6);y=np.zeros(len(t))
    for _ in range(46):
        i=int(abs(R.normal(0,.16))*SR);f=2200+5200*R.random();L=N(.10+.25*R.random());s=np.sin(2*np.pi*f*np.arange(L)/SR)*np.exp(-np.arange(L)/L*7)*R.random();y[i:i+L]+=s[:max(0,len(y)-i)]
    mono('glass',y+flt(R.standard_normal(len(t)),2500,'high')*np.exp(-t*24)*1.2,-18)
    t=T(.9);mono('thud',np.tanh(2*(np.sin(2*np.pi*np.cumsum(85*(1+np.exp(-t*30)))/SR)*np.exp(-t*9)+flt(R.standard_normal(len(t)),900)*np.exp(-t*26))),-17,'48k')
    t=T(.8);y=np.zeros(len(t))
    for a,g in((0,1),(.055,.5),(.30,.7)):
        i=N(a);L=N(.12);y[i:i+L]+=flt(R.standard_normal(L),[500,3600],'band')*np.exp(-np.arange(L)/L*7)*g
    mono('book',y,-22,'48k')
for f in(home,blackout,after,fx):f()
