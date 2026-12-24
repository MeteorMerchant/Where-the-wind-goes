"""python3 build.py <out.html> : fonts cut to the characters used. LXGW WenKai (npm lxgw-wenkai-webfont) and Ma Shan Zheng (npm @fontsource/ma-shan-zheng), both SIL OFL 1.1. FONTS=dir holding both unpacked packages."""
import sys,re,base64,io,json,os,glob
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.dirname(os.path.abspath(__file__)));s=open('ui.src.html').read();D=os.environ.get('FONTS','/tmp/ui');b64=lambda d,t:'data:%s;base64,'%t+base64.b64encode(d).decode()
def face(name,pat,chars):
    left=set(chars);out=''
    for f in sorted(glob.glob(pat)):
        t=TTFont(f);hit=left&set(map(chr,t.getBestCmap()))
        if not hit:continue
        q=subset.Subsetter(subset.Options());q.populate(text=''.join(hit));q.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b);left-=hit;out+='@font-face{font-family:%s;src:url(%s) format("woff2");unicode-range:%s}\n'%(name,b64(b.getvalue(),'font/woff2'),','.join('U+%X'%ord(c) for c in sorted(hit)))
        if not left:break
    print(name,'missing',''.join(sorted(left)),len(out)>>10,'KB');return out
body=s[s.index('<div id="bg">'):];han=set(c for c in body if ord(c)>127)|set(map(chr,range(32,127)));ma=set('风过旷野车上的家公路图册0123456789')|set(''.join(re.findall(r"\['\w+','([^']+)',\d",body)))
s=s.replace('@FONTS@',face('Kai',D+'/f_lxgw-wenkai-webfont/package/files/lxgwwenkai-regular*.woff2',han)+face('Ma',D+'/f_ma-shan-zheng/package/files/*400-normal.woff2',ma))
for k,n in dict(T='bg_title.jpg',V='bg_drive.jpg',H='bg_rest.jpg').items():a=io.BytesIO();Image.open(n).convert('RGB').resize((1600,900),Image.LANCZOS).save(a,'WEBP',quality=84);s=s.replace("'@%s@'"%k,"'"+b64(a.getvalue(),'image/webp')+"'")
for n in('sheet','slip','sw_ink','sw_ochre','sw_red','icons','cells','atlas'):s=s.replace('@%s@'%n,b64(open(n+'.webp','rb').read(),'image/webp'))
J=json.load(open('../ui-kit/sprites.json'));s=s.replace('@SPR@',json.dumps(J)).replace('@ROWS@',str(max(v[1] for v in J.values())+1));open(sys.argv[1],'w').write(s);print(len(s)>>10,'KB')
