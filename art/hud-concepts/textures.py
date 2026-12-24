"""HUD concepts: paints one 1024 x 1024 atlas (strips tile along U, rects are unique art). Everything is drawn here;
lettering: Noto Sans CJK (SIL OFL 1.1). python3 textures.py -> textures/hud.png, textures/atlas.json"""
import os,sys,json
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here+'/../w07');sys.dont_write_bytecode=True
import paint;paint.W=1024
from paint import *
here=os.path.dirname(os.path.abspath(__file__));out=here+'/textures';W=H=1024
F=lambda px,w='Black':ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'%w,px,index=2)
A=np.zeros((H,W,3),np.float32);S={};R={};cur=0
def put(n,im):
    global cur;h=im.shape[0];A[cur:cur+h]=np.clip(im,0,255);S[n]=[cur,h];cur+=h
def wash(h,c,s,cols,n=700,L=50,B=7,ang=0,sp=.2,val=6):return strokes(ramp(fbm(h,W,c,s,4),cols),n,L,B,ang,sp,val,s+1)
def worn(im,s,amt=.88,under=('#4a2d2c','#6f3d2d','#955333','#b06c3c')):h,w=im.shape[:2];return chips(im,sstep(amt,amt+.015,fbm(h,w,24,s,5,.62)),ramp(fbm(h,w,40,s+1,3),list(under)),'#fff2d0')
put('green',worn(wash(80,9,11,['#34504a','#40605a','#4d7068','#628578']),13))
put('bakelite',worn(wash(64,9,21,['#241f1e','#2e2826','#3a3330','#4b423c']),23,.92,('#6b5a48','#8a7458','#a58c68')))
put('ivory',worn(wash(48,9,31,['#cfc3a4','#ded3b6','#ebe1c6','#f5edd6']),33,.92,('#8a7a5c','#a08c66','#b9a47a')))
im=wash(48,9,41,['#7d8488','#9aa09f','#b9bab1','#d3d0c2'],500,110,4,0,.03);g=np.linspace(0,1,48)[:,None];put('chrome',mixc(im,'#f6f0dd',.6*np.exp(-((g-.25)/.08)**2)*np.ones((1,W))))
put('steel',wash(40,12,51,['#454c4e','#565e5f','#6a7170','#80857e']))
put('rubber',wash(32,12,61,['#1f2428','#282e32','#33393b','#3f4546']))
put('red',worn(wash(32,9,71,['#7a3429','#9a4030','#b84e38','#d0654a']),73,.92))
im=np.zeros((64,W,3),np.float32);v=fbm(64,W,5,81,4);gy=np.linspace(0,1,64)[:,None];t=.5+.5*np.sin((gy*4+v*6)*3.1);put('walnut',strokes(ramp(v*.45+t*.55,['#5a3322','#74442b','#8f5936','#a87046']),500,150,3,0,.02,7,83))
print('strips',cur)
def put_rect(n,im,free=[0,cur,0]):
    x,y,row=free;h,w=im.shape[:2]
    if x+w+12>W:x=0;y+=row;row=0
    assert y+h+12<=H,(n,y,h);A[y:y+h+12,x:x+w+12]=np.pad(np.clip(im,0,255),((6,6),(6,6),(0,0)),'edge');R[n]=[x+6,y+6,w,h];free[:]=[x+w+12,y,max(row,h+12)]
def words(im,s,xy,px,col,w='Black',a='mm'):
    t=Image.new('L',(im.shape[1],im.shape[0]),0);ImageDraw.Draw(t).text(xy,s,font=F(px,w),fill=255,anchor=a);return mixc(im,col,np.asarray(t,np.float32)/255)
INK='#26302c';RUST='#a53d28'
def poly(im,P,col):cv2.fillPoly(im,[np.array(P,np.float32).round().astype(np.int32)],[float(q) for q in hexc(col)],cv2.LINE_AA)
def dial(n=300):
    yy,xx=np.mgrid[-1:1:n*1j,-1:1:n*1j].astype(np.float32);r=np.hypot(xx,yy);im=ramp(np.clip(.62-r*.25+(fbm(n,n,5,91,4)-.5)*.5,0,1),['#c9bd98','#dccfab','#ebdfbf','#f4ead0']);return im,r
P=lambda a,r,n=300:(n/2+n/2*r*np.sin(a),n/2-n/2*r*np.cos(a)) # a: clockwise from 12 o'clock
def tick(im,a,r0,r1,w,col=INK):line(im,[P(a,r0),P(a,r1)],col,w,1)
# speed: 0..120 over 240 degrees, only four numerals, all of them large
im,r=dial();lo,hi=-np.radians(120),np.radians(120);at=lambda v:lo+(hi-lo)*v/120
for a in np.linspace(at(90),hi,60):tick(im,a,.80,.90,9,RUST)
for v in range(0,121,10):tick(im,at(v),.70 if v%40==0 else .78,.92,9 if v%40==0 else 5)
for v,rr in ((0,.42),(40,.47),(80,.47)):im=words(im,str(v),P(at(v),rr),64,INK)
im=words(im,'120',(196,196),50,RUST);im=words(im,'km/h',(150,262),40,INK);put_rect('speed',im)
# two ribbon gauges: label, scale, warning zone with a mark of its own (stripes, not only colour)
def fuelicon(im,x,y,n,c=INK,b='#ece0c2'): # the same pictograms as on the paper displays, so no language is printed on metal
    k=n/24;q=lambda *P:[(x+a*k,y+e*k) for a,e in P];poly(im,q((3,3),(14,3),(14,22),(3,22)),c);poly(im,q((5.6,5.8),(11.4,5.8),(11.4,10.8),(5.6,10.8)),b);line(im,q((14,12),(17,12),(17,18),(20.5,18),(20.5,8),(17,4.5)),c,round(2.6*k),1)
def caricon(im,x,y,n,c=INK,b='#ece0c2'):
    k=n/24;q=lambda *P:[(x+a*k,y+e*k) for a,e in P];poly(im,q((1.5,17),(1.5,12),(5,11),(8,6),(17,6),(20,11),(22.5,12),(22.5,17)),c);poly(im,q((8,10.6),(9.6,8),(15.4,8),(17,10.6)),b)
    for a in (6.6,17.4):cv2.circle(im,(int(x+a*k),int(y+17.4*k)),int(3.3*k),[float(v) for v in hexc(c)],-1,cv2.LINE_AA)
def ribbon(icon,z,w=546,h=80):
    im=np.zeros((h,w,3),np.float32)+hexc('#e4d8b6');im=mixc(im,'#f2e8cd',fbm(h,w,6,95,4)*.7);im=im.astype(np.float32).copy();icon(im,8,4,70);x=lambda v:92+v*438
    for q in np.arange(x(0),x(z),13):poly(im,[(q,h-8),(q+7,h-8),(q+15,h-30),(q+8,h-30)],RUST)
    line(im,[(x(0),h-6),(x(1),h-6)],INK,4,1)
    for i in range(11):line(im,[(x(i/10),h-6),(x(i/10),h-(44 if i%5==0 else 28))],INK,8 if i%5==0 else 4,1)
    return im
put_rect('fuel',ribbon(fuelicon,.18));put_rect('car',ribbon(caricon,.40))
def cap(t,px=46,bg='#e6dabb',fg=INK,w=92,h=64):im=np.zeros((h,w,3),np.float32)+hexc(bg);im=mixc(im,'#c5b78f',fbm(h,w,5,111,3)*.35);return words(im,t,(w/2,h/2-2),px,fg)
def tri(im,s):h,w=im.shape[:2];poly(im,[(w/2-s*17,h/2),(w/2+s*13,h/2-20),(w/2+s*13,h/2+20)],INK);return im
put_rect('prev',tri(cap(''),1));put_rect('next',tri(cap(''),-1))
n=84;im=cap('',w=n,h=n,bg='#d8563c');cv2.ellipse(im,(42,45),(21,21),0,-55,235,[245,234,208],8,cv2.LINE_AA);line(im,[(42,14),(42,42)],'#f5ead0',8,1);put_rect('power',im)
im=cap('',38,'#2e2826','#e6dabb',110,52).copy();poly(im,[(24,18),(36,18),(52,6),(52,46),(36,34),(24,34)],'#e6dabb');[cv2.ellipse(im,(54,26),(q,q),0,-48,48,[230,218,187],5,cv2.LINE_AA) for q in (16,30)];put_rect('volume',im)
json.dump({'strips':S,'rects':R,'size':[W,H]},open(out+'/atlas.json','w'),indent=1);Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(out+'/hud.png')
