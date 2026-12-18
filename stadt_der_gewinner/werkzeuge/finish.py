# python3 finish.py outdir sprechertext.txt words.js  -> tight + Tempo 1.25 + Kompressor, words.js
import sys,json,subprocess,re,wave,numpy as np
o,src,wjs=sys.argv[1:4]; TP=float(sys.argv[4]) if len(sys.argv)>4 else 1.25; SR=44100
raw=subprocess.run(['ffmpeg','-v','error','-i',o+'/vo_raw.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32).copy()
log=subprocess.run(['ffmpeg','-i',o+'/vo_raw.mp3','-af','silencedetect=n=-40dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
st=[float(v) for v in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',log)]
anch=[];pos=0.0;out=[];cur=0.0
for a,b in zip(st,en):
    if a<0.01: cur=max(0,b-0.05); continue
    keep=0.5 if b-a>=0.6 else 0.15
    out.append(x[int(cur*SR):int((a+keep/2)*SR)]); anch.append((cur,pos)); pos+=(a+keep/2-cur); anch.append((a+keep/2,pos)); cur=b-keep/2
out.append(x[int(cur*SR):]); anch.append((cur,pos)); pos+=len(x)/SR-cur; anch.append((len(x)/SR,pos))
y=np.concatenate(out)
w=wave.open(o+'/tight.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',o+'/tight.wav','-af',f'atempo={TP},acompressor=threshold=-18dB:ratio=3:attack=5:release=80',o+'/vo.wav'],check=True)
ax=[a for a,b in anch]; ay=[b for a,b in anch]
W=json.load(open(o+'/words_raw.json'))
lines=[l.strip() for l in open(src) if l.strip()]; plain=[w for l in lines for w in l.split()]
assert len(plain)==len(W),(len(plain),len(W),W[-5:])
out=[[p,round(float(np.interp(t,ax,ay))/TP,3)] for p,(_,t) in zip(plain,W)]
idx=np.cumsum([0]+[len(l.split()) for l in lines[:-1]]); SENT=[out[i][1] for i in idx]
open(wjs,'w').write('// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)\nconst WORDS = '+json.dumps(out,ensure_ascii=False)+';\nconst SENT = '+json.dumps(SENT)+';\n')
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o+'/vo.wav'],capture_output=True,text=True).stdout)
print('Stimme',round(d,2),'s; letztes Wort',out[-1])
