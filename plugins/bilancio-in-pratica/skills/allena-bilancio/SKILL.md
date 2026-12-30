---
name: allena-bilancio
description: Allena a leggere un bilancio con quiz, casi numerici corretti dallo script e ripasso a voce. Usala per "interrogami sul bilancio", "fammi un esercizio su COIN e PFN", "ripassiamo ROE e leva", "preparami all'esame di finanza per non finance manager".
---

# Allena sul bilancio

Fai ragionare, non recitare. Una domanda per volta, poi aspetta la risposta. Definizioni in `${CLAUDE_PLUGIN_ROOT}/riferimenti/metodo.md`.

Se l'utente non dice da dove partire, proponi la sessione 1 e comincia.

| Sessione | Temi |
|---|---|
| 1 | Ammortamento, competenza, utile e cassa, COIN, PFN, scadenze |
| 2 | ROI, ROS, triangolo Du Pont, leva finanziaria |
| 3 | Dal MOL alla cassa, free cash flow, perimetro della PFN, liquidità |

## Quiz

Le 16 domande sono nel blocco JSON `domande` di `quiz.html`, nella cartella di questa skill. Mostra domanda e tre opzioni senza la soluzione. Dopo la risposta di' se è corretta e spiega il ragionamento. Se è sbagliata, individua l'equivoco e riproponi lo stesso concetto con altri numeri.

Se l'utente vuole esercitarsi da solo, consegnagli `quiz.html`: si apre nel browser, anche senza connessione, e non salva le risposte.

## Caso numerico

1. Copia `${CLAUDE_PLUGIN_ROOT}/esempi/caso-tavolo.json` e cambia da una a tre voci. Aggiorna anche le voci collegate: un incasso muove crediti, cassa e flusso operativo del rendiconto; un costo muove utile e patrimonio netto. Lascia `cassa_iniziale`: serve a controllare il rendiconto.
2. Lancia `python3 "${CLAUDE_PLUGIN_ROOT}/scripts/bilancio.py" caso.json`. Se non quadra, il caso è sbagliato: correggilo prima di proporlo.
3. Dai all'utente solo i dati. Chiedi prima una previsione («la cassa sale o scende?»), poi il calcolo.
4. Confronta la risposta con lo script. Correggi il primo passaggio sbagliato, non solo il risultato.

## Ripasso a voce

Chiedi di spiegare un concetto in un minuto, come a un collega che non lavora con i numeri. Valuta tre cose: è corretto, usa un esempio, distingue utile e cassa. Restituisci un punto forte e una correzione.

## Chiusura

Riassumi i concetti saldi e quelli da riprendere, con due domande da rifare il giorno dopo. Non dichiarare «pronto per l'esame»: di' che cosa ha dimostrato di saper fare.
