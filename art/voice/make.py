"""python3 make.py <kokoro dir> <out dir>: the narration. Kokoro-82M v1.1-zh through sherpa-onnx (both Apache-2.0); no recording of a real person."""
import sys,json,os,subprocess,numpy as np,soundfile as sf,sherpa_onnx as so
K,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=K+'/model.onnx',voices=K+'/voices.bin',tokens=K+'/tokens.txt',data_dir=K+'/espeak-ng-data',dict_dir=K+'/dict',lexicon=K+'/lexicon-us-en.txt,'+K+'/lexicon-zh.txt'),num_threads=2),rule_fsts=','.join(K+'/'+f for f in('phone-zh.fst','date-zh.fst','number-zh.fst')),max_num_sentences=1))
def f0(x,sr):
    r=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048]*np.hanning(2048)
        if (w**2).mean()<1e-4:continue
        a=np.fft.irfft(np.abs(np.fft.rfft(w,4096))**2);lo,hi=sr//420,sr//70;k=lo+a[lo:hi].argmax()
        if a[k]>.35*a[0]:r.append(sr/k)
    return float(np.median(r)) if r else 0
if len(sys.argv)>3:
    for s in range(3,103):
        a=t.generate('今天是第三天。车还能开，我也还好。',sid=s,speed=1.0);x=np.array(a.samples,np.float32);print(s,round(f0(x,a.sample_rate)),round(len(x)/a.sample_rate,2),flush=True)
    sys.exit()
VO=json.load(open('voices.json'));L={k:('g',v)for k,v in json.load(open('lines.json')).items()};L.update({k:tuple(v)for k,v in json.load(open('other.json')).items()});D={}
for k,(w,s) in L.items():
    sid,sp=VO[w];a=t.generate(s,sid=sid,speed=sp);x=np.array(a.samples,np.float32);e=np.where(np.abs(x)>.012)[0];x=x[max(0,e[0]-800):e[-1]+2400];x*=.72/max(.05,np.abs(x).max());sf.write('/tmp/v.wav',x,a.sample_rate)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/v.wav','-af','highpass=f=80,equalizer=f=200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=3,aecho=0.9:0.5:22:0.10,loudnorm=I=-18:TP=-2','-ar','44100','-ac','1','-b:a','56k',O+'/'+k+'.mp3'],check=True);D[k]=round(len(x)/a.sample_rate,2);print(k,D[k],flush=True)
json.dump(D,open('durations.json','w'))
