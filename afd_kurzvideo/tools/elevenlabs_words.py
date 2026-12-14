"""ElevenLabs-Antwort (with-timestamps) -> build/voice.mp3 + words.json/words.js
python3 tools/elevenlabs_words.py build/tts_resp.json"""
import sys, os, json, base64
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = json.load(open(sys.argv[1]))
open(os.path.join(D, 'build', 'voice.mp3'), 'wb').write(base64.b64decode(r['audio_base64']))
a = r.get('normalized_alignment') if False else r['alignment']
ch, st, en = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
words, cur = [], None
for c, s, e in zip(ch, st, en):
    if c.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = [c, s, e]
    else: cur[0] += c; cur[2] = e
if cur: words.append(cur)
words = [[w, round(s, 3), round(e, 3)] for w, s, e in words]
json.dump(words, open(os.path.join(D, 'words.json'), 'w'), ensure_ascii=False)
open(os.path.join(D, 'words.js'), 'w').write('window.WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
print(len(words), 'Wörter, Ende', words[-1][2], 's')
