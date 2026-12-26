# mods-roberto

Mod personale per Claude Code. Aggiunge quattro cose:

- **Pannello laterale**: i 100 codici divisi in 10 categorie. Apri una categoria e clicca un codice per inserirlo nel messaggio. Se lo chiudi, torna con `/codici` o con il pulsante «Codici».
- **Otto modalità**: `/ceomode`, `/negotiate`, `/closer`, `/deepthink`, `/premortem`, `/swot`, `/deepdive`, `/ghost`.
- **Barra di stato** sopra il campo di scrittura, con la modalità attiva.
- **Tema sobrio**, chiaro e scuro, nelle app desktop e mobile. Il terminale non disegna temi.

## Come si usa una modalità

- `/swot` attiva la modalità.
- `/swot apertura di un secondo punto vendita` la attiva e invia subito la richiesta. Se contiene un file (`@nome`) o un altro comando, la richiesta torna nel campo di scrittura: premi Invio.
- `/swot off` la spegne, come il pulsante «Disattiva».

È attiva una modalità alla volta. Resta attiva finché non la cambi o la spegni, e vale solo per quella conversazione, anche se la riprendi più tardi.

## Dove modificare

- Testi delle modalità: `hooks/modalita.ts`
- Elenco dei codici: `hooks/codici.ts`
- Colori: `hooks/tema.ts`

Dopo una modifica: `claude plugin validate .` e `claude plugin test .`

`hooks/make-colors.js` e `hooks/make-colors.d.ts` vengono da Claude Code e non vanno modificati.

## Installazione

```
/plugin install mods-roberto --marketplace RBiscio/ROBERTO
```
