# Algorithmusanalyse zur Suche in Texten (aus Pascal/Delphi nach Python übersetzt)

def suche(Muster, inText):
    # Gibt die Position des Fundes zurück,
    # -1 bei erfolgloser Suche
    position = -1
    for i in range(1, len(inText) - len(Muster) + 2):   # FOR i:=1 TO length(inText)-length(Muster)+1
        j = 1
        while j <= len(Muster) and Muster[j - 1] == inText[i + j - 2]:
            if j == len(Muster):
                position = i
            j = j + 1
    return position


def Button1Click():
    suchwort = input("Suchwort: ")   # statt Edit1.Text
    txt = input("Text: ")            # statt Edit2.Text
    if suche(suchwort, txt) == -1:
        print("Suchwort wurde nicht gefunden")
    else:
        print("Suchwort an Stelle " + str(suche(suchwort, txt)) + " im Text gefunden.")


Button1Click()
