// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)
const WORDS = [["Tag", 0.242], ["eins", 0.367], ["von", 0.733], ["dreihundertfünfundsechzig.", 0.967], ["Jeden", 2.605], ["Tag", 2.839], ["nur", 3.072], ["ein", 3.272], ["Prozent", 3.489], ["besser.", 3.886], ["Nach", 4.399], ["einem", 4.811], ["Jahr:", 5.087], ["siebenunddreißigmal", 5.667], ["stärker.", 6.838], ["Was", 7.572], ["ist", 7.909], ["Regel", 8.003], ["Nummer", 8.242], ["eins?", 8.425], ["Du", 8.915], ["entscheidest.", 9.274]];
const SENT = [0.242, 2.605, 4.399, 7.572];
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
