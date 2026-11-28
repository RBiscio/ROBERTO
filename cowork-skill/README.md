# Skill Cowork: agency-agents

Skill per Claude Cowork che contiene 283 agenti specialisti in 18 reparti (fonte: https://github.com/msitarzewski/agency-agents, licenza MIT).

## Contenuto

- `agency-agents.zip`: pacchetto da caricare in Cowork (cartella `agency-agents/` alla radice dello zip).
- `agency-agents/SKILL.md`: istruzioni di routing. Sceglie da 1 a 3 agenti, ne legge il profilo e lavora come quel ruolo.
- `agency-agents/references/INDEX.md`: indice di tutti gli agenti con una riga su quando usarli.
- `agency-agents/references/<reparto>/*.md`: i 283 profili completi, letti solo quando servono.

## Installazione in Cowork

1. Scarica `agency-agents.zip` da questo repository (branch `claude/nifty-hamilton-67j7bq`, cartella `cowork-skill/`).
2. In Claude (app desktop) apri Impostazioni, sezione Capacità / Skills, e carica lo zip. Il nome della voce può cambiare con la versione dell'app.
3. Attiva la skill `agency-agents`.

## Farla partire a ogni richiesta

Cowork decide da solo quando usare una skill, in base alla sua descrizione. Per rendere l'uso sistematico aggiungi questa riga alle istruzioni globali o di progetto di Cowork:

> A ogni richiesta di lavoro usa la skill agency-agents: scegli l'agente specialista adatto, applica il suo metodo e dimmi quale hai usato.

## Aggiornare gli agenti

Gli agenti vengono dalla repo originale. Per rigenerare la skill dopo un aggiornamento, rifai il clone e riesegui `python3 cowork-skill/build_skill.py <clone-agency-agents> cowork-skill`; lo zip va poi ricaricato in Cowork.
