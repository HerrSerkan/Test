// Wortzeiten der deutschen Stimme (Jessica, nach Pausenkürzung und Tempo ×1,25)
const WORDS = [["Zwei", 0.068], ["Leben.", 0.26], ["Gleicher", 0.721], ["Start.", 1.125], ["Einer", 1.722], ["handelt.", 2.131], ["Einer", 2.624], ["wartet.", 2.926], ["Jedes", 3.522], ["Video", 4.016], ["springt", 4.286], ["ein", 4.78], ["Jahr", 4.932], ["weiter.", 5.105], ["Jahr", 5.655], ["eins", 5.875], ["beginnt", 6.208], ["jetzt.", 6.757]];
const SENT = [0.068, 1.722, 3.522, 5.655];
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
