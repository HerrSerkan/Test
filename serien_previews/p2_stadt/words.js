// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)
const WORDS = [["Willkommen", 0.188], ["in", 0.489], ["der", 0.567], ["Stadt", 0.711], ["der", 0.983], ["Gewinner.", 1.223], ["Jeder", 2.011], ["Follower", 2.511], ["ist", 2.945], ["ein", 3.195], ["Bewohner.", 3.434], ["Nebenan", 4.068], ["liegt", 4.486], ["Normalien,", 4.7], ["die", 5.603], ["Stadt", 5.697], ["der", 5.986], ["Ausreden.", 6.286], ["Welches", 7.039], ["Gebäude", 7.406], ["bauen", 7.806], ["wir", 8.089], ["zuerst?", 8.339]];
const SENT = [0.188, 2.011, 4.068, 7.039];
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
