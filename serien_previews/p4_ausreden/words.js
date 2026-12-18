// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)
const WORDS = [["Deine", 0.131], ["Ausrede.", 0.469], ["Meine", 1.336], ["Antwort.", 1.757], ["Keine", 2.445], ["Zeit?", 2.692], ["Zu", 3.191], ["alt?", 3.363], ["Kein", 3.765], ["Geld?", 4.013], ["Schreib", 4.654], ["deine", 5.032], ["Ausrede", 5.321], ["in", 5.898], ["die", 6.004], ["Kommentare.", 6.087], ["Die", 6.809], ["beste", 6.963], ["zerlege", 7.253], ["ich", 7.636], ["im", 7.808], ["nächsten", 7.897], ["Video.", 8.308]];
const SENT = [0.131, 2.445, 4.654, 6.809];
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
