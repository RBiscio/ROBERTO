# bilancio-in-pratica

Tre skill per leggere un bilancio italiano senza essere un tecnico della finanza.

| Skill | Quando | Esempio |
|---|---|---|
| `analizza-bilancio` | Hai un bilancio e vuoi capire come sta l'azienda | «Analizza questo bilancio» |
| `controlla-analisi` | Hai un'analisi già fatta e vuoi sapere se regge | «Controlla questo Excel» |
| `allena-bilancio` | Vuoi esercitarti | «Interrogami su COIN e PFN» |

## Come funziona

Claude legge il documento e interpreta. I conti li fa `scripts/bilancio.py`, che si ferma se una quadratura non torna e scrive «n.d.» quando un indice non ha senso. `scripts/controlla_xlsx.py` cerca nelle formule Excel le differenze di struttura tra le colonne degli anni. Bastano Python 3 e la libreria standard; nessun dato esce dal computer per opera degli script.

Definizioni e soglie: `riferimenti/metodo.md`.

## Limiti

- Schema civilistico italiano (OIC). Non adatto a banche, assicurazioni ed enti pubblici.
- Gli scenari sono proiezioni su ipotesi dichiarate, non previsioni.
- Lo script non può sapere se un credito è incassabile o se un saldo infragruppo è un finanziamento: serve la nota integrativa.
- Non sostituisce il parere di un commercialista o di un revisore.

## Installazione

    /plugin marketplace add rbiscio/roberto
    /plugin install bilancio-in-pratica@roberto-plugins

## Test

    python3 -m unittest discover -s plugins/bilancio-in-pratica/scripts
