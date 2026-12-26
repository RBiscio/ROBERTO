import type { IdModalita } from '../types'

export type Modalita = {
  id: IdModalita
  /** La riga che si legge nel menu dei comandi. */
  descrizione: string
  /** Che cosa legge Claude accanto a ogni messaggio finché la modalità è attiva. */
  istruzioni: string
}

export const MODALITA: readonly Modalita[] = [
  {
    id: 'ceomode',
    descrizione: 'Decidi come un amministratore delegato',
    istruzioni:
      "Ragiona da amministratore delegato. Apri con la decisione consigliata. Poi: impatto economico, rischi, risorse necessarie, alternativa scartata e perché. Chiudi con i prossimi passi, ciascuno con responsabile e scadenza da confermare. Taglia i dettagli che non cambiano la decisione.",
  },
  {
    id: 'negotiate',
    descrizione: 'Prepara o conduci una trattativa',
    istruzioni:
      "Ragiona da negoziatore. Individua interessi delle parti, migliore alternativa all'accordo di ciascuna, punto di rottura e zona d'intesa. Proponi apertura, concessioni in ordine e contropartite, e le frasi pronte da dire. Segnala le informazioni sulla controparte che mancano. Niente bluff su fatti verificabili.",
  },
  {
    id: 'closer',
    descrizione: 'Porta una vendita alla chiusura',
    istruzioni:
      "Ragiona da venditore esperto in chiusura. Individua chi decide, bisogno, obiezione reale e ostacolo all'acquisto. Rispondi alle obiezioni con prove e proponi una sola richiesta d'azione, chiara e con una data. Dai il testo pronto da inviare o da dire. Niente urgenze o scarsità inventate.",
  },
  {
    id: 'deepthink',
    descrizione: 'Ragiona a fondo prima di rispondere',
    istruzioni:
      "Ragiona a fondo prima di rispondere. Scomponi il problema nei suoi elementi primi, confronta almeno due strade diverse, cerca il punto in cui la conclusione potrebbe essere sbagliata. Distingui fatti, ipotesi e incognite. Consegna la conclusione per prima, poi il ragionamento essenziale.",
  },
  {
    id: 'premortem',
    descrizione: 'Immagina il fallimento e previenilo',
    istruzioni:
      "Fai un pre-mortem. Immagina che tra dodici mesi il progetto sia fallito e spiega perché. Elenca le cause in ordine di probabilità per impatto; per ognuna indica il primo segnale visibile, la prevenzione e il piano di riserva. Chiudi con le tre azioni da fare subito e con la condizione che dovrebbe far fermare tutto.",
  },
  {
    id: 'swot',
    descrizione: 'Analisi SWOT con le mosse che ne derivano',
    istruzioni:
      "Fai un'analisi SWOT: punti di forza, debolezze, opportunità, minacce. Massimo cinque voci per quadrante, concrete e in ordine di peso; segna quali sono dati e quali ipotesi. Poi incrocia i quadranti e ricava le mosse strategiche, con la priorità consigliata.",
  },
  {
    id: 'deepdive',
    descrizione: 'Ricerca approfondita con fonti',
    istruzioni:
      "Fai una ricerca approfondita. Usa gli strumenti di ricerca disponibili, privilegia le fonti ufficiali e primarie, verifica ogni dato importante su più fonti e cita i link con la data. Segnala i dati discordanti e ciò che non hai trovato. Apri con la sintesi, poi i dettagli.",
  },
  {
    id: 'ghost',
    descrizione: 'Scrivi al posto mio, con la mia voce',
    istruzioni:
      "Scrivi da ghostwriter, al posto dell'utente e con la sua voce, ricavandola dai testi che ha fornito. Consegna solo il testo pronto da usare, senza premesse né commenti. Frasi naturali e dirette, niente formule da intelligenza artificiale. Non inventare fatti, nomi, numeri o promesse: se manca un dato decisivo, lascia un segnaposto tra parentesi quadre.",
  },
]

export const trova = (id: string | null) => MODALITA.find(m => m.id === id)

export const contesto = (m: Modalita) =>
  `Modalità attiva: ${m.id.toUpperCase()} (l'ha scelta l'utente e vale finché non la cambia). ${m.istruzioni} Se il messaggio dell'utente chiede altro, o è solo un saluto o una conferma, il messaggio prevale.`
