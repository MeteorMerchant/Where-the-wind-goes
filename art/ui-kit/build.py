"""python3 build.py <out.html> : subsets the pixel face to the characters used and packs one file. Font: Fusion Pixel 12px proportional SC (SIL OFL 1.1), npm @fontsource/fusion-pixel-12px-proportional-sc."""
import sys,re,base64,subprocess,io,json,os
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.dirname(os.path.abspath(__file__)));s=open('ui.src.html').read();src=os.environ.get('FONT','/tmp/ui/package/files/fusion-pixel-12px-proportional-sc-latin-400-normal.woff2')
f=TTFont(src);o=subset.Options();o.flavor='woff2';o.name_IDs=['*'];q=subset.Subsetter(o);q.populate(text=''.join(set(s))+''.join(map(chr,range(32,127))));miss=[c for c in set(re.findall(r'[\u3000-\u9fff“”·°]',s)) if ord(c) not in f.getBestCmap()];q.subset(f);f.flavor='woff2';b=io.BytesIO();f.save(b)
b64=lambda d,t:'data:%s;base64,'%t+base64.b64encode(d).decode()
def jpg(n):a=io.BytesIO();Image.open(n).convert('RGB').resize((1600,900),Image.LANCZOS).save(a,'WEBP',quality=84);return b64(a.getvalue(),'image/webp')
for k,n in dict(T='bg_title.jpg',V='bg_drive.jpg',H='bg_rest.jpg').items():s=s.replace("'@%s@'"%k,"'"+jpg(n)+"'") if k!='H' else s.replace("store:'@H@',atlas:'@H@'","store:'"+jpg(n)+"',atlas:''")
s=s.replace("$=q=>document","_=BG.atlas=BG.store,$=q=>document",1)
for n in('metal','paper','slot_on','slot','btn_on','btn','sprites'):s=s.replace('@%s@'%n,b64(open(n+'.png','rb').read(),'image/png'))
s=s.replace('@FONT@',b64(b.getvalue(),'font/woff2')).replace('@SPR@',open('sprites.json').read());open(sys.argv[1],'w').write(s);print('missing',miss,len(b.getvalue())>>10,'KB font',len(s)>>10,'KB')
