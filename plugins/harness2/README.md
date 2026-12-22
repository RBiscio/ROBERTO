# harness2

Applica a ogni lavoro sostanziale il metodo Proponi–Prova–Componi di Harness² (Google Research, Apache 2.0): https://github.com/google-research/harness2

- `skills/harness2/SKILL.md`: il metodo.
- `hooks/`: un promemoria breve aggiunto a ogni messaggio.

Non è un prodotto Google e non contiene codice del progetto originale. Il motore originale ottimizza agenti su benchmark, con chiamate a modelli a pagamento: qui non viene eseguito, quindi i miglioramenti misurati nel paper non valgono per questo plugin.

## Installazione

In Claude Code, dal marketplace di questa repository:

    /plugin marketplace add rbiscio/roberto
    /plugin install harness2@roberto-plugins

In Cowork: carica il plugin nel tuo account claude.ai. Se i promemoria automatici non partono, aggiungi alle istruzioni globali: "Per ogni lavoro sostanziale usa la skill harness2."
