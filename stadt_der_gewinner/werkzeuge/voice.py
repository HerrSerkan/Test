# python3 voice.py sprechertext.txt outdir  -> vo_raw.mp3, words_raw.json (Jessica, eleven_v3, mit Zeitstempeln)
import sys,json,base64,subprocess,re
src,out=sys.argv[1],sys.argv[2]; import os; VOICE=os.environ.get('VOICE','cgSgspJ2msm6clMCkdW9')
lines=[l.strip() for l in open(src) if l.strip()]
EMPH=set(sys.argv[3].split(',')) if len(sys.argv)>3 else set()
def em(l): return ' '.join(w.upper() if re.sub(r'[^\wäöüß]','',w.lower()) in EMPH else w for w in l.split())
text='[energetic, motivational, fast-paced] '+' '.join(em(l) for l in lines)
body=json.dumps({"text":text,"model_id":"eleven_v3","language_code":"de"})
r=subprocess.run(['curl','-s','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'/with-timestamps','-H','xi-api-key: proxy-injected','-H','Content-Type: application/json','-d',body],capture_output=True,text=True)
d=json.loads(r.stdout)
if 'audio_base64' not in d: print(r.stdout[:500]); sys.exit(1)
open(out+'/vo_raw.mp3','wb').write(base64.b64decode(d['audio_base64']))
al=d['alignment']; ch=al['characters']; st=al['character_start_times_seconds']
s=''.join(ch); words=[]; i=0
while i<len(s):
    if s[i]=='[': i=s.index(']',i)+1; continue
    if s[i].isspace(): i+=1; continue
    j=i
    while j<len(s) and not s[j].isspace(): j+=1
    words.append([s[i:j],st[i]]); i=j
json.dump(words,open(out+'/words_raw.json','w'),ensure_ascii=False)
print(len(words),'Wörter; Text', text[:80])
