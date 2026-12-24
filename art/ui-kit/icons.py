"""python3 icons.py : draws every icon at 24 x 24 with a fixed palette, one-pixel dark outline, light from the upper left. Writes sprites.png + sprites.json, frame*.png."""
from PIL import Image,ImageDraw
import json,random,math
P=dict(k='#141722',n='#232c49',s='#40557a',b='#7090ac',f='#bccccd',w='#f6e9bf',y='#edc873',o='#d39f48',d='#7f5231',u='#4b3126',r='#b8322f',e='#df6047',m='#7d2028',g='#376450',l='#5d8259',v='#8ea166',G='#676d78',H='#8b9096',D='#474c59',t='#234a40',p='#605276')
H=lambda c:tuple(int(P[c][i:i+2],16) for i in(1,3,5))+(255,)
I={}
def icon(name):
    def deco(fn):
        im=Image.new('RGBA',(24,24),(0,0,0,0));d=ImageDraw.Draw(im);d.fontmode='1';fn(d,im);px=im.load();out=im.copy();o=out.load()
        for y in range(24):
            for x in range(24):
                if px[x,y][3]==0 and any(0<=x+a<24 and 0<=y+b<24 and px[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))):o[x,y]=H('k')
        I[name]=out;return fn
    return deco
R=lambda d,x0,y0,x1,y1,c:d.rectangle((x0,y0,x1,y1),fill=H(c));L=lambda d,p,c,w=1:d.line(p,fill=H(c),width=w);G=lambda d,p,c:d.polygon(p,fill=H(c));E=lambda d,b,c:d.ellipse(b,fill=H(c));dot=lambda d,x,y,c:d.point((x,y),fill=H(c))
@icon('water')
def _(d,i):R(d,9,2,14,4,'r');R(d,9,2,11,2,'e');R(d,10,5,13,6,'b');G(d,[(7,9),(9,7),(14,7),(16,9),(16,21),(7,21)],'b');R(d,7,13,16,21,'s');R(d,8,9,9,20,'f');R(d,14,13,15,20,'n');R(d,7,12,16,12,'f');R(d,11,15,13,17,'b')
@icon('can')
def _(d,i):R(d,5,6,18,19,'H');E(d,(5,3,18,8),'f');E(d,(7,4,16,7),'G');R(d,5,9,18,16,'m');R(d,5,9,8,16,'e');R(d,9,9,13,16,'r');R(d,10,11,15,14,'w');R(d,11,12,14,13,'o');E(d,(5,17,18,21),'G');R(d,5,17,8,18,'f');L(d,[(14,3),(18,1)],'f')
@icon('tape')
def _(d,i):E(d,(2,3,20,21),'G');E(d,(3,4,18,19),'H');E(d,(7,8,14,15),'d');E(d,(8,9,13,14),'k');d.arc((3,4,18,19),180,280,fill=H('f'));G(d,[(16,17),(22,15),(22,19),(17,21)],'f');L(d,[(22,15),(21,17),(22,19)],'H')
@icon('film')
def _(d,i):G(d,[(3,17),(16,4),(20,8),(8,21)],'b');G(d,[(3,17),(16,4),(17,5),(4,18)],'f');G(d,[(6,20),(19,7),(20,8),(8,21)],'s');E(d,(2,15,9,22),'s');E(d,(4,17,7,20),'n');G(d,[(15,4),(21,2),(22,5),(20,8)],'f');L(d,[(8,14),(12,18)],'r',2)
@icon('wrench')
def _(d,i):L(d,[(6,18),(15,9)],'G',4);L(d,[(5,17),(14,8)],'H',1);E(d,(12,2,21,11),'H');E(d,(14,2,18,5),'f');G(d,[(16,1),(23,1),(23,8),(18,8),(15,5)],'k');i.putdata([(0,0,0,0) if (x%24>=17 and x//24<=6 and (x%24-x//24)>=13) or q==H('k') else q for x,q in enumerate(i.getdata())]);E(d,(2,15,9,22),'H');E(d,(4,17,7,20),'k')
@icon('blanket')
def _(d,i):R(d,3,9,20,20,'m');R(d,3,9,20,10,'e');R(d,3,14,20,15,'o');R(d,3,17,20,17,'y');G(d,[(3,9),(6,5),(22,5),(20,9)],'r');L(d,[(6,5),(22,5)],'e');G(d,[(20,9),(22,5),(22,17),(20,20)],'u');for_=[L(d,[(x,20),(x,22)],'y') for x in range(4,20,2)]
@icon('fuelcan')
def _(d,i):R(d,4,7,19,21,'r');R(d,4,7,6,21,'e');R(d,17,8,19,21,'m');R(d,7,3,14,4,'r');R(d,7,3,8,7,'e');R(d,13,3,14,7,'m');R(d,16,3,20,6,'G');L(d,[(7,11),(16,19)],'m',2);L(d,[(16,11),(7,19)],'m',2);L(d,[(7,10),(15,18)],'e')
@icon('battery')
def _(d,i):R(d,3,8,20,20,'D');R(d,3,8,20,10,'G');R(d,3,8,5,20,'H');R(d,5,5,8,7,'r');R(d,15,5,18,7,'s');R(d,8,12,17,18,'n');G(d,[(13,11),(9,15),(12,15),(10,19),(16,14),(13,14)],'y')
@icon('atlas')
def _(d,i):G(d,[(2,5),(11,7),(11,21),(2,19)],'w');G(d,[(12,7),(21,5),(21,19),(12,21)],'y');G(d,[(2,19),(11,21),(21,19),(21,21),(11,23),(2,21)],'d');L(d,[(4,9),(7,12),(9,10)],'s');L(d,[(5,16),(9,17)],'l',2);L(d,[(14,10),(17,13),(15,17),(19,17)],'r');R(d,18,8,19,9,'g')
@icon('lamp')
def _(d,i):R(d,8,20,16,22,'d');R(d,8,20,11,20,'o');R(d,9,8,15,19,'o');R(d,10,9,13,18,'w');R(d,11,12,12,17,'e');R(d,8,5,16,7,'d');R(d,8,5,12,5,'o');d.arc((6,0,18,14),185,355,fill=H('H'));R(d,8,8,8,19,'G');R(d,16,8,16,19,'D')
@icon('rope')
def _(d,i):
    for r,c in((10,'d'),(9,'o'),(7,'d'),(6,'y'),(4,'d')):E(d,(12-r,12-r+1,11+r,11+r),c)
    E(d,(9,10,14,14),'k');G(d,[(4,16),(9,14),(12,22),(6,22)],'o');[L(d,[(x,16),(x+2,20)],'d') for x in(5,8)]
@icon('aid')
def _(d,i):R(d,3,7,20,20,'f');R(d,3,7,20,8,'w');R(d,18,9,20,20,'b');R(d,9,4,14,6,'G');R(d,11,10,13,18,'r');R(d,8,13,16,15,'r');R(d,8,13,11,13,'e')
@icon('note')
def _(d,i):G(d,[(4,3),(17,2),(20,6),(20,21),(5,22)],'w');G(d,[(17,2),(20,6),(17,6)],'y');[L(d,[(7,y),(17-(y%3)*2,y)],'s') for y in(8,11,14,17)];R(d,2,1,7,3,'o')
@icon('plank')
def _(d,i):G(d,[(1,14),(17,3),(22,7),(6,19)],'d');G(d,[(1,14),(17,3),(18,4),(2,15)],'o');G(d,[(6,19),(22,7),(22,9),(6,21)],'u');L(d,[(6,14),(15,8)],'u');L(d,[(9,16),(18,9)],'u');dot(d,5,15,'k');dot(d,18,6,'k')
@icon('fuel')
def _(d,i):R(d,4,3,13,21,'e');R(d,4,3,5,21,'w');R(d,6,6,11,10,'n');R(d,2,20,15,21,'d');L(d,[(14,11),(17,11),(17,18),(20,18),(20,8),(17,5)],'w',1)
@icon('car')
def _(d,i):G(d,[(1,17),(1,12),(5,11),(8,6),(17,6),(20,11),(22,12),(22,17)],'o');L(d,[(8,6),(17,6)],'y');G(d,[(7,11),(9,8),(12,8),(12,11)],'n');G(d,[(14,8),(16,8),(18,11),(14,11)],'n');R(d,1,12,3,13,'w');E(d,(3,14,9,20),'k');E(d,(14,14,20,20),'k');E(d,(5,16,7,18),'H');E(d,(16,16,18,18),'H')
@icon('temp')
def _(d,i):R(d,10,2,14,16,'f');R(d,11,3,13,16,'n');R(d,11,8,13,17,'e');E(d,(7,14,17,23),'f');E(d,(9,15,15,21),'e');dot(d,10,17,'w');[L(d,[(16,y),(18,y)],'f') for y in(5,8,11)]
@icon('storm')
def _(d,i):E(d,(1,7,11,16),'s');E(d,(6,2,18,14),'b');E(d,(14,7,23,16),'s');R(d,5,11,19,16,'s');d.arc((6,2,18,14),200,300,fill=H('f'));G(d,[(13,13),(8,19),(12,19),(10,23),(17,16),(13,16)],'y')
@icon('shelter')
def _(d,i):G(d,[(1,11),(12,2),(23,11),(23,13),(1,13)],'r');L(d,[(1,11),(12,2)],'e',2);R(d,4,14,6,22,'d');R(d,18,14,20,22,'d');R(d,8,15,16,22,'n');R(d,10,17,14,22,'y')
@icon('drop')
def _(d,i):G(d,[(12,1),(19,13),(12,14),(5,13)],'b');E(d,(5,8,19,22),'b');E(d,(9,13,19,22),'s');R(d,8,12,9,17,'f')
@icon('heart')
def _(d,i):E(d,(2,4,12,14),'r');E(d,(11,4,21,14),'r');G(d,[(2,10),(21,10),(12,21)],'r');E(d,(4,5,9,9),'e');G(d,[(14,18),(21,10),(12,21)],'m')
@icon('hand')
def _(d,i):R(d,7,9,17,19,'y');[R(d,x,y,x+1,12,'y') for x,y in((7,5),(10,2),(13,3),(16,5))];G(d,[(7,14),(3,11),(5,9),(8,12)],'y');R(d,7,20,17,22,'r');L(d,[(8,18),(17,18)],'o')
sw=8;keys=list(I);W=Image.new('RGBA',(24*sw,24*((len(keys)+sw-1)//sw)),(0,0,0,0));M={}
for n,k in enumerate(keys):W.paste(I[k],(n%sw*24,n//sw*24));M[k]=[n%sw,n//sw]
W.save('sprites.png');json.dump(M,open('sprites.json','w'))
r=random.Random(4)
def frame(name,rows,fill,noise,rust=.0,S=48):
    """nine-slice: rows = border colours from outside in"""
    im=Image.new('RGBA',(S,S),(0,0,0,0));p=im.load();n=len(rows)
    for y in range(S):
        for x in range(S):
            a=min(x,y,S-1-x,S-1-y);cx,cy=min(x,S-1-x),min(y,S-1-y)
            if cx+cy<3:continue
            k=max(0,min(a,cx+cy-3));lt=x+y<S
            c=rows[k] if k<n else fill
            if isinstance(c,tuple):c=c[0] if lt else c[1]
            if k<n and 0<k and r.random()<rust:c=r.choice('dud')
            if k>=n and noise and r.random()<.09:c=noise
            p[x,y]=H(c)
    im.save(name)
frame('metal.png',['k',('l','t'),'g',('t','l'),'k'],'n',None,.10);frame('paper.png',['k',('w','o'),'w'],'w','y');frame('slot.png',['k',('k','s')],'n',None);frame('slot_on.png',['k','y',('w','o')],'s',None);frame('btn.png',['k',('s','n'),'n'],'n',None);frame('btn_on.png',['k',('y','d'),'o'],'o',None)
Image.new('RGBA',(1,1)).save('/tmp/x.png');W.resize((W.width*5,W.height*5),0).save('/tmp/m1.png')
