#!/usr/bin/env python3
"""Cerca nelle formule di un file Excel i segnali tipici di un errore.

Uso:  python3 controlla_xlsx.py analisi.xlsx

1. Righe in cui le colonne degli anni sono costruite in modo diverso (un addendo in piu',
   un segno cambiato, una formula accanto a un numero scritto a mano).
2. Celle con errori (#DIV/0!, #REF!...).
3. Quante formule contengono importi scritti a mano.
Sono segnali da verificare, non errori certi. Solo libreria standard.
"""
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
LIMITE = 50_000_000  # byte decompressi per singolo foglio


def leggi(z, nome):
    if z.getinfo(nome).file_size > LIMITE:
        raise ValueError(f"{nome}: troppo grande")
    dati = z.read(nome)
    if b"<!DOCTYPE" in dati[:2000]:
        raise ValueError(f"{nome}: DTD non ammesso")
    return ET.fromstring(dati)


def struttura(f):
    """Formula senza i valori: 12+34 e 5+6 hanno la stessa struttura."""
    f = re.sub(r'"[^"]*"', '"t"', f)
    f = re.sub(r"\$?[A-Z]{1,3}\$?(\d+)", r"cella\1", f)
    f = re.sub(r"(?<![\w.])\d+(?:\.\d+)?", "n", f)
    return re.sub(r"\s", "", f)


def importi(f):
    f = re.sub(r'"[^"]*"|\$?[A-Z]{1,3}\$?\d+', "", f)
    return [x for x in re.findall(r"(?<![\w.])\d+(?:\.\d+)?", f) if len(x.split(".")[0]) >= 4]


def lettera(rif):
    return re.match(r"[A-Z]+", rif).group()


def anno(testo):
    return bool(re.fullmatch(r"(19|20)\d\d(\.0)?", (testo or "").strip()))


def main():
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        return 1
    try:
        with zipfile.ZipFile(sys.argv[1]) as z:
            rel = {r.get("Id"): r.get("Target") for r in leggi(z, "xl/_rels/workbook.xml.rels")}
            testi = []
            if "xl/sharedStrings.xml" in z.namelist():
                testi = ["".join(t.text or "" for t in si.iter(M + "t")) for si in leggi(z, "xl/sharedStrings.xml").iter(M + "si")]
            fogli = []
            for s in leggi(z, "xl/workbook.xml").iter(M + "sheet"):
                t = rel[s.get(R + "id")]
                fogli.append((s.get("name"), leggi(z, t.lstrip("/") if t.startswith("/") else "xl/" + t)))
    except (OSError, KeyError, ValueError, zipfile.BadZipFile, ET.ParseError) as err:
        print(f"File non leggibile: {err}", file=sys.stderr)
        return 1
    diverse, errori, senza_anni, a_mano, totale = [], [], [], 0, 0
    for nome, x in fogli:
        colonne, trovate, formule_foglio = set(), False, 0
        for riga in x.iter(M + "row"):
            celle = {}
            for c in riga.iter(M + "c"):
                f, v = c.find(M + "f"), c.find(M + "v")
                testo = v.text if v is not None else None
                if c.get("t") == "s" and testo is not None:
                    testo = testi[int(testo)]
                elif c.get("t") == "inlineStr":
                    testo = "".join(t.text or "" for t in c.iter(M + "t"))
                if c.get("t") == "e":
                    errori.append(f"{nome}!{c.get('r')}: {testo or 'errore'}")
                formula = f.text if f is not None else None
                if formula:
                    totale += 1
                    formule_foglio += 1
                    a_mano += bool(importi(formula))
                numero = f is None and c.get("t") in (None, "n") and testo is not None
                celle[lettera(c.get("r"))] = (c.get("r"), formula, testo, numero)
            intestazione = {k for k, (_, f, t, _) in celle.items() if not f and anno(t)}
            if len(intestazione) > 1:
                colonne, trovate = intestazione, True
                continue
            if colonne:
                gruppo = [(r, "=" + f if f else t, struttura(f) if f else "numero") for r, f, t, n in
                          (celle[k] for k in sorted(colonne & set(celle), key=lambda k: (len(k), k))) if f or n]
            else:
                # Senza anni riconosciuti confronta solo le formule con importi scritti a mano.
                gruppo = [(r, "=" + f, struttura(f)) for r, f, _, _ in celle.values() if f and importi(f)]
            if len({s for _, _, s in gruppo}) > 1:
                diverse.append((nome, gruppo))
        if formule_foglio and not trovate:
            senza_anni.append(nome)
    print(f"Formule lette: {totale}. Con importi scritti a mano: {a_mano}.")
    if senza_anni:
        print("Fogli senza colonne degli anni riconosciute, confronto parziale: " + ", ".join(senza_anni))
    print(f"\nRighe costruite in modo diverso: {len(diverse)}")
    for nome, gruppo in diverse:
        print(f"- {nome}")
        for r, f, _ in gruppo:
            print(f"    {r}: {f}")
    print(f"\nCelle in errore: {len(errori)}")
    for e in errori:
        print(f"- {e}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
