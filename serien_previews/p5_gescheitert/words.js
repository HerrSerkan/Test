// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)
const WORDS = [["Gescheitert:", 0.133], ["null", 0.718], ["von", 1.044], ["hundert.", 1.26], ["Jeder", 1.991], ["Fehlschlag", 2.491], ["wird", 3.051], ["ein", 3.208], ["Video.", 3.435], ["Und", 4.041], ["jeder", 4.402], ["bringt", 4.757], ["eine", 5.191], ["Lektion.", 5.342], ["Zähl", 6.245], ["mit.", 6.681], ["Fehlschlag", 7.206], ["Nummer", 8.03], ["eins", 8.263], ["kommt", 8.619], ["morgen.", 9.197]];
const SENT = [0.133, 1.991, 4.041, 6.245];
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
