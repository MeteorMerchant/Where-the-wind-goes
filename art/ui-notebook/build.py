"""python3 build.py <out.html>. Fonts (all SIL OFL 1.1, npm @fontsource/*): Xiaolai SC, Noto Sans SC; cut to the characters used. FONTS=dir with unpacked packages."""
import sys,base64,io,os,glob,re
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.dirname(os.path.abspath(__file__)));s=open('ui.src.html').read();D=os.environ.get('FONTS','/tmp/ui')
b64=lambda d,t:'data:%s;base64,'%t+base64.b64encode(d).decode()
IT=re.search(r'IT=\[.*\]\]',open('../ui-painted/ui.src.html').read()).group(0)
s=s.replace('@ICONS@',open('icons.js').read()).replace('@IT@','const '+IT).replace('@AT@',open('atlas.json').read())
C=set(c for c in s if ord(c)>127)|set(map(chr,range(32,127)))
def face(name,pat,w):
    left=set(C);out=''
    for f in sorted(glob.glob(D+'/'+pat)):
        t=TTFont(f);hit=left&set(map(chr,t.getBestCmap()))
        if not hit:continue
        q=subset.Subsetter(subset.Options());q.populate(text=''.join(hit));q.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b);left-=hit
        out+='@font-face{font-family:%s;font-weight:%s;src:url(%s) format("woff2");unicode-range:%s}\n'%(name,w,b64(b.getvalue(),'font/woff2'),','.join('U+%X'%ord(c) for c in sorted(hit)))
    print(name,w,'missing',''.join(sorted(left)),len(out)>>10,'KB');return out
F=face('Hand','f_xiaolai/package/files/*400-normal.woff2',400)+face('Print','f_noto-sans-sc/package/files/*500-normal.woff2',500)
s=s.replace('@FONTS@',F)
for k,n in dict(T='../ui-painted/bg_title.jpg',V='drive.jpg',H='../ui-painted/bg_rest.jpg').items():
    a=io.BytesIO();Image.open(n).convert('RGB').save(a,'WEBP',quality=84);s=s.replace("'@%s@'"%k,"'"+b64(a.getvalue(),'image/webp')+"'")
for n in('paper','atlas'):s=s.replace('@%s@'%n,b64(open(n+'.webp','rb').read(),'image/webp'))
open(sys.argv[1],'w').write(s);print(len(s)>>10,'KB')
