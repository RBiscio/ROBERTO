---
name: controlla-analisi
description: Verifica un'analisi di bilancio già svolta (Excel, PDF, slide o testo) - formule, quadrature, perimetro della PFN, coerenza tra anni e tra numeri e commenti. Usala per "controlla questa analisi", "è giusto questo Excel?", "correggi l'esercizio". Per partire da un bilancio usa analizza-bilancio.
---

# Controlla un'analisi

Cerca gli errori che cambiano il giudizio. Leggi prima `${CLAUDE_PLUGIN_ROOT}/riferimenti/metodo.md`.

## 1. Controlla le formule

Per un file Excel:

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/controlla_xlsx.py" analisi.xlsx
```

Segnala le righe in cui i due anni sono costruiti in modo diverso, per esempio un addendo presente solo in un esercizio o una formula accanto a un numero scritto a mano. Riconosce le colonne degli anni dall'intestazione (2025, 2024). È un segnale: può essere un errore oppure una voce reale non spiegata. Cerca l'importo nel bilancio prima di concludere.

Se l'output dice che un foglio non ha colonne degli anni, il confronto lì è parziale: controllalo tu. Lo script non trova una classificazione sbagliata applicata allo stesso modo in tutti gli anni. Quelli li cerchi tu al passo 3.

## 2. Ricalcola

Compila `dati.json` dal bilancio originale, come in analizza-bilancio, e lancia `scripts/bilancio.py`. Confronta voce per voce. Se hai solo l'analisi e non il bilancio, puoi verificare la coerenza interna ma non la correttezza dei dati: dillo.

## 3. Controlla le scelte

- **PFN:** quali attività finanziarie sono sottratte? Se ci sono partecipazioni, mostra il valore con e senza. Controlla se cambia segno.
- **Infragruppo:** operativo o finanziario? La scelta è la stessa nei due anni e in tutti gli indici?
- **Scadenze:** crediti e debiti oltre 12 mesi sono fuori dalle voci correnti?
- **Numeratore e denominatore:** MON con COIN, utile netto con patrimonio netto.
- **Commenti:** la frase regge sul numero? «Migliora» è un giudizio, «aumenta» è un fatto.
- **Soglie:** sono dichiarate come orientative? Con quale fonte?

## 4. Consegna

Una tabella ordinata per gravità:

| Gravità | Dove | Che cosa c'è | Valore corretto o alternativo | Effetto sul giudizio |
|---|---|---|---|---|

Distingui **errore** (il numero è sbagliato), **scelta da dichiarare** (è difendibile ma cambia la lettura) e **da verificare** (serve un documento). Scrivi anche che cosa è corretto. Non modificare il file originale se l'utente non lo chiede.
