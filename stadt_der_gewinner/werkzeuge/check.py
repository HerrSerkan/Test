# python3 check.py audio sprechertext [words_json|words_js]  -> Abweichungen Text + Versatz
import sys,subprocess,numpy as np,json,re,difflib
from faster_whisper import WhisperModel
au,txt=sys.argv[1],sys.argv[2]
m=WhisperModel(sys.argv[4] if len(sys.argv)>4 else 'large-v3',device='cpu',compute_type='int8')
n=lambda t:re.sub(r'[^\wäöüß]','',t.lower())
raw=subprocess.run(['ffmpeg','-v','error','-i',au,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.int16).astype(np.float32)/32768
segs,_=m.transcribe(np.concatenate([np.zeros(8000,np.float32),a]),language='de',beam_size=5,word_timestamps=True)
hw=[(n(w.word),w.start-0.5) for s in segs for w in s.words]
ref=[n(w) for w in open(txt).read().split()]
for op,a1,a2,b1,b2 in difflib.SequenceMatcher(None,ref,[w for w,_ in hw]).get_opcodes():
    if op!='equal': print('TEXT',op,ref[a1:a2],'->',[w for w,_ in hw[b1:b2]], 'bei', round(hw[b1][1],1) if b1<len(hw) else '')
if len(sys.argv)>3:
    p=sys.argv[3]; src=open(p).read()
    W=json.loads(re.search(r'WORDS = (\[.*?\]);',src,re.S).group(1)) if p.endswith('.js') else json.loads(src)
    sm=difflib.SequenceMatcher(None,[n(w) for w,_ in W],[w for w,_ in hw])
    d=[(W[b.a+k][1]-hw[b.b+k][1],W[b.a+k][0]) for b in sm.get_matching_blocks() for k in range(b.size)]
    v=[x for x,_ in d]; print('Versatz median',round(float(np.median(v)),2),'min',round(min(v),2),'max',round(max(v),2))
    print('groß:',[(w,round(x,2)) for x,w in d if abs(x-np.median(v))>0.5][:15])
