# Metodo: definizioni, mappa delle voci e soglie

Lo script applica queste definizioni. Se il corso, la banca o il cliente ne usano altre, dichiaralo prima di confrontare i numeri.

## Controlli

| Controllo | Che cosa scopre |
|---|---|
| Attivo = patrimonio netto + passività | Voci mancanti o duplicate |
| Somme ricalcolate = totali nel documento | Errori di trascrizione |
| Utile ricalcolato = utile nel documento | Segni sbagliati nel conto economico |
| Flussi del rendiconto = variazione della cassa | Rendiconto incoerente con lo stato patrimoniale. Richiede l'anno precedente o `cassa_iniziale` |

COIN + attività extraoperative = patrimonio netto + PFN vale di conseguenza, se l'attivo quadra. È utile come riprova quando rifai il conto a mano. Non dimostra però che le voci siano classificate bene: una partecipazione spostata nella PFN lascia il conto in pareggio.

## Mappa dello stato patrimoniale (art. 2424 c.c.)

| Voce nel file dati | Voce del bilancio | Ottica gestionale |
|---|---|---|
| `crediti_soci` | A attivo | Extraoperativa |
| `imm_immateriali`, `imm_materiali` | B.I, B.II | Operativa |
| `partecipazioni_e_titoli_imm` | B.III.1, 3, 4 | Extraoperativa |
| `crediti_finanziari_imm` | B.III.2 | Extraoperativa, con PFN alternativa accanto |
| `rimanenze` | C.I, più immobilizzazioni destinate alla vendita | Operativa |
| `crediti_clienti` | C.II.1 | Operativa |
| `crediti_infragruppo` | C.II.2, 3, 4, 5 | Secondo il campo `infragruppo` |
| `crediti_tributari` | C.II.5-bis, 5-ter | Operativa |
| `altri_crediti` | C.II.5-quater | Operativa |
| `attivita_finanziarie_correnti`, `disponibilita_liquide` | C.III, C.IV | Finanziaria |
| `ratei_risconti_attivi` | D attivo | Operativa |
| `patrimonio_netto` | A passivo | Patrimonio netto |
| `fondi_rischi`, `tfr` | B, C passivo | Operativa |
| `debiti_banche` | D.4 | Finanziaria |
| `altri_debiti_finanziari` | D.1, 2, 3, 5 | Finanziaria |
| `debiti_fornitori` | D.7 | Operativa |
| `debiti_infragruppo` | D.9, 10, 11, 11-bis | Secondo il campo `infragruppo` |
| `debiti_tributari`, `debiti_previdenziali` | D.12, D.13 | Operativa |
| `altri_debiti` | D.6 acconti, D.8, D.14 | Operativa |
| `ratei_risconti_passivi` | E passivo | Operativa |

`crediti_oltre_12m` è il «di cui» dei crediti C.II esigibili oltre l'esercizio. `debiti_oltre_12m` è il «di cui» di tutti i debiti D. Sono già compresi nelle voci sopra: non sommarli due volte.

**Imposte anticipate (5-ter).** Lo schema non ne indica la scadenza: restano tra le attività correnti, salvo che la nota permetta di metterle in `crediti_oltre_12m`. Se pesano, mostra il current ratio anche senza.

**Derivati.** Gli attivi in C.III entrano nella PFN, i passivi nel fondo B.3 restano operativi. Se sono rilevanti e coprono debiti finanziari, dichiaralo e rettifica.

Se una controllata in C.III è una partecipazione non liquida, non trattarla come cassa: segnalala.

## Mappa del conto economico (art. 2425 c.c.)

`ricavi` A1, `var_rimanenze_prodotti` A2 e A3, `lavori_interni` A4, `altri_ricavi` A5, `materie` B6, `servizi` B7, `godimento_beni_terzi` B8, `personale` B9, `ammortamenti` B10a e b, `svalutazioni_immobilizzazioni` B10c, `svalutazione_crediti` B10d, `var_rimanenze_materie` B11, `accantonamenti` B12 e B13, `oneri_diversi` B14, `proventi_finanziari` C15 e C16, `oneri_finanziari` C17, `utili_perdite_cambi` C17-bis, `rettifiche_finanziarie` D, `imposte` 20, `utile_netto` 21.

I segni sono quelli del bilancio: i costi si scrivono positivi. Una variazione delle rimanenze di materie tra parentesi si scrive negativa, perché riduce i costi.

## Formule

| Grandezza | Formula |
|---|---|
| COIN | Attività operative − passività operative |
| PFN stretta | Debiti finanziari − disponibilità liquide − attività finanziarie correnti |
| Valore aggiunto | Valore della produzione − B6 − B7 − B8 − B11 − B14 |
| MOL | Valore aggiunto − personale − svalutazione dei crediti |
| MON | MOL − ammortamenti − svalutazioni delle immobilizzazioni − accantonamenti (= A − B) |
| ROE | Utile netto ÷ patrimonio netto finale |
| ROI | MON ÷ COIN finale = ROS × rotazione |
| ROS, rotazione | MON ÷ ricavi, ricavi ÷ COIN |
| ROD | Oneri finanziari ÷ debiti finanziari finali |
| CCN finanziario | Attività correnti − passività correnti |
| Margine di tesoreria | CCN finanziario − rimanenze |
| CCN commerciale | Crediti verso clienti + rimanenze − debiti verso fornitori, con e senza infragruppo |
| Copertura delle immobilizzazioni | (Patrimonio netto + passività differite) ÷ attività immobilizzate, compresi i crediti oltre 12 mesi |
| Flusso operativo corrente | MOL − variazione del CCN commerciale, prima di imposte e altre voci |
| Free cash flow | Flusso operativo + flusso di investimento del rendiconto |

**Leva finanziaria.** ROE = [ROI + (ROI − ROD) × PFN ÷ PN] × S × I, dove S è ante imposte ÷ risultato ordinario e I è utile netto ÷ ante imposte. Vale con COIN = PN + PFN e con il ROD calcolato sulla PFN. Se ci sono attività extraoperative, usala per spiegare la direzione, non per ricostruire il ROE. Lo script non la calcola.

**MOL e svalutazione dei crediti.** Qui la voce B10d sta sopra il MOL, come costo operativo ricorrente. Altri la mettono sotto. Prima di confrontare due MOL controlla la definizione.

**ROI.** Qui è MON su COIN. Altri usano il risultato prima degli oneri finanziari sul capitale investito totale: i due valori non si confrontano.

**Scenari.** Proiezione a un anno: MOL meno aumento del circolante, oneri finanziari, imposte, investimenti e dividendi. Le imposte si considerano pagate nell'anno e una perdita non genera beneficio fiscale. Il circolante comprende i saldi infragruppo, salvo che siano finanziari.

## Quando il numero va letto con cautela

- **PFN negativa** non significa assenza di debiti: la liquidità supera i debiti finanziari inclusi.
- **Partecipazioni nella PFN** possono trasformare un debito netto in un'eccedenza. Mostra i due valori.
- **COIN negativo** può derivare da anticipi dei clienti o da fornitori scaduti. ROI non interpretabile.
- **Patrimonio netto negativo**: ROE non interpretabile. Una perdita divisa per un patrimonio negativo darebbe un valore positivo.
- **MOL** è un flusso potenziale, non cassa.
- **CCN finanziario positivo** può dipendere da scorte lente o crediti difficili da incassare.
- **Valori di fine anno**: un indice può cambiare per un incasso di dicembre. Con due esercizi puoi calcolare anche i valori medi, ma non mescolare i criteri.

## Soglie orientative

Sono regole pratiche, non norme. Il confronto utile è con gli anni precedenti e con imprese dello stesso settore.

| Indice | Lettura prudente | Attenzione |
|---|---|---|
| Autonomia finanziaria | Sotto 33% rischio, 33-50% sorveglianza, oltre 50% sicurezza | Altre fonti chiamano «equilibrata» la fascia 33-50%. Cita sempre il numero, non solo l'etichetta |
| Copertura delle immobilizzazioni | Almeno 1 | Sotto 1 il breve finanzia anche investimenti durevoli |
| Current ratio | Sotto 1 da approfondire | Può essere normale dove si incassa subito e si paga dopo |
| Oneri finanziari ÷ ricavi | Oltre 5% segnale di allarme | Leggi insieme a MOL e PFN |
| ROI e ROD | ROI maggiore di ROD | Solo in quel caso la leva aumenta il ROE |

## Bilancio abbreviato e micro

Limiti dopo il D.Lgs. 125/2024, da non superare in due su tre (primo esercizio o due esercizi consecutivi):

| | Attivo | Ricavi | Dipendenti medi |
|---|---:|---:|---:|
| Abbreviato (art. 2435-bis) | 5.500.000 € | 11.000.000 € | 50 |
| Micro (art. 2435-ter) | 220.000 € | 440.000 € | 5 |

Sono esonerati dal rendiconto. Se manca, dillo: l'analisi dei flussi resta incompleta. Verifica i limiti su Normattiva prima di usarli per una decisione.
