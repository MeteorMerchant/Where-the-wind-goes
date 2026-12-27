"""python3 build.py <game tree> <out.html>: the playable game (drive3/, unchanged) plus skin.js, skin.css, the windscreen projection and her map.
Font: Xiaolai SC and Noto Sans SC (SIL OFL 1.1), cut to the characters the game uses. FONTS=dir with unpacked npm @fontsource packages."""
import sys,os,re,io,glob,json,base64
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
here=os.path.dirname(os.path.abspath(__file__));tree,out=sys.argv[1:3];d=tree+'/drive3/';D=os.environ.get('FONTS','/tmp/ui')
rd=lambda f:open(f,encoding='utf8').read();b64=lambda b,t:'data:%s;base64,'%t+base64.b64encode(b).decode()
page=rd(d+'page.html');names=re.findall(r"'([\w-]+)'",re.search(r"\[('base'.*?)\]",rd(d+'build.cjs')).group(1))
def webp(u,q=90):
    b=io.BytesIO();Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).save(b,'WEBP',quality=q,method=4);return b64(b.getvalue(),'image/webp')
for n in('sky','atlas','materials','main'):page=page.replace('@%s@'%n,webp(rd(tree+'/work/main.txt' if n=='main' else d+n+'.txt').strip()))
game='\n'.join(rd(d+n+'.js')for n in names);game=re.sub(r'const FA_ART=\{glb:"[^"]*"','const FA_ART={glb:""',game)
gh=rd(here+'/../valley/glass-hud.js').split('{const r0=vlRender')[0].replace('.04*12000./(12000.-texture2D(z,gl_FragCoord.xy/res).r*(12000.-.04))','.025*800./(800.-texture2D(z,gl_FragCoord.xy/res).r*(800.-.025))')
assert '.025*800.' in gh
atlas=json.load(open(here+'/../ui-notebook/atlas.json'));atlas['img']=b64(open(here+'/../ui-notebook/atlas.webp','rb').read(),'image/webp')
# the wreck modeller of art/valley, without the valley
V1,V2=rd(here+'/../valley/valley.js'),rd(here+'/../valley/ruin.js');cut=lambda t,a,z:t[t.index(a):t.index(z,t.index(a))]
ruin='const VL={dead:true}\n'+cut(V1,'function vlBuilder(){','const vlSolid')+cut(V1,'const vlAt=','\n')+'\n'+cut(V2,'function vlRnd','/* ').split('const VL_FLOOD')[0]+cut(V2,'const VL_BODY=','function vlJam(')
vl=json.load(open(here+'/../script/lines.json'));vl.update({k:v[1]for k,v in json.load(open(here+'/../script/other.json')).items()})
ruin='const VO_T='+json.dumps(vl,ensure_ascii=False)+',VO_D='+json.dumps({k:round(max(1.7,.75+.185*len(v)),2)for k,v in vl.items()})+'\n'+ruin
skin=rd(here+'/skin.js')+'\n'+rd(here+'/hands.js')+'\n'+rd(here+'/motion.js')+'\n'+ruin+'\n'+rd(here+'/highway.js')+'\n'+rd(here+'/night.js')+'\n'+'\n'.join(rd(here+'/'+n+'.js')for n in('sound','fx','storm','prologue','radio','wild','land','glass','notebook','guide','quiet','body','refit','emap','gorge','evening','sketch','awning','tonight','ride','air','wet','lamp','wide','nest','shop'))+'\n'+rd(here+'/opening.js');text=re.sub(r'"[A-Za-z0-9+/=]{400,}"','',game)+re.sub(r'base64,[A-Za-z0-9+/=]+','',page)+skin+gh
C=set(c for c in text if '\u2e80'<=c<='\uffef' or c in '·…—“”‘’°×→←↑↓▶◀●┄↗')|set(map(chr,range(32,127)))
def faces(pat,chars):
    left=set(chars);o=[]
    for f in sorted(glob.glob(D+'/'+pat)):
        t=TTFont(f);hit=left&set(map(chr,t.getBestCmap()))
        if not hit:continue
        q=subset.Subsetter(subset.Options());q.populate(text=''.join(hit));q.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b);left-=hit;o.append((','.join('U+%X'%ord(c)for c in sorted(hit)),base64.b64encode(b.getvalue()).decode()))
    print(pat[:24],len(chars),'missing',''.join(sorted(left)));return o
css=''.join('@font-face{font-family:Hand;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}\n'%(b,u)for u,b in faces('f_xiaolai/package/files/*400-normal.woff2',C))
hc=set(re.sub(r'\s','','今晚西风云隙云墙接近阵雨持续降雨冰雹雨势减弱雨雹间歇滞留雨带约还有分钟车内况避棚下已前方公里米挡空时升白草坡风口岔路旧风塔水文站外°%翻倒的货车旧加油弃营有光路口身后云墙大雨找地方停放晴号自制辅助第年检正常电瓶伏件图谱种司机：孙女'+''.join(c for n in('emap','gorge','guide','body','sketch','awning')for c in rd(here+'/'+n+'.js') if '\u4e00'<=c<='\u9fff')+re.search(r"GD_NAME,\{.*",rd(here+'/refit.js')).group(0)+re.search(r"GL_CH='([^']*)'",rd(here+'/glass.js')).group(1)))|set(c for c in gh if ord(c)>127)|set(map(chr,range(32,127)))|set('↑↓←→')
gf=[['GlassHUD',w,u,b]for w in(500,700)for u,b in faces('f_noto-sans-sc/package/files/*%d-normal.woff2'%w,hc)]
page=page.replace('/*CONTROL*/',rd(d+'controls.css')).replace('</style>',css+rd(here+'/skin.css')+'</style>',1).replace('/*THREE*/','/*'+rd(d+'LICENSE')+'*/\n'+rd(d+'three.min.js'))
page=page.replace('<div id="cover">','<img id="skWall" alt="" style="display:none" src="'+b64(open(here+'/../storm-front/wall.webp','rb').read(),'image/webp')+'"><div id="cover">',1).replace("$('atlas').decode()","$('atlas').decode()")
page=page.replace('/*GAME*/',game+'\nconst GH_FONTS='+json.dumps(gf)+'\nconst SK_ATLAS='+json.dumps(atlas)+'\n'+gh+'\n'+skin)
open(out,'w',encoding='utf8').write(page);print(len(page)>>20,'MB')
