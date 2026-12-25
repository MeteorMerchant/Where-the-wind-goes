"""Subset faces for the windscreen projection and the spoken line -> hud-fonts.js. Noto Sans SC, Xiaolai SC: SIL OFL 1.1 (npm @fontsource/*). FONTS=dir."""
import os,glob,io,base64,json
from fontTools import subset
from fontTools.ttLib import TTFont
D=os.environ.get('FONTS','/tmp/ui');here=os.path.dirname(os.path.abspath(__file__));out=[]
s=open(here+'/glass-hud.js').read();C=set(c for c in s if ord(c)>127)|set(map(chr,range(32,127)))
for name,w,pat in [('GlassHUD',500,'f_noto-sans-sc/package/files/*500-normal.woff2'),('GlassHUD',700,'f_noto-sans-sc/package/files/*700-normal.woff2'),('HerHand',400,'f_xiaolai/package/files/*400-normal.woff2')]:
    left=set(C)
    for f in sorted(glob.glob(D+'/'+pat)):
        t=TTFont(f);hit=left&set(map(chr,t.getBestCmap()))
        if not hit:continue
        q=subset.Subsetter(subset.Options());q.populate(text=''.join(hit));q.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b);left-=hit
        out.append([name,w,','.join('U+%X'%ord(c) for c in sorted(hit)),base64.b64encode(b.getvalue()).decode()])
    print(name,w,'missing',''.join(sorted(left)))
open(here+'/hud-fonts.js','w').write('const GH_FONTS='+json.dumps(out)+'\n')
