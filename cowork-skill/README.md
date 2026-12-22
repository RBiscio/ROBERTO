# Skill Cowork: agency-agents

Skill per Claude Cowork che contiene 283 agenti specialisti in 18 reparti (fonte: https://github.com/msitarzewski/agency-agents, licenza MIT).

## Contenuto

- `agency-agents.zip`: pacchetto da caricare in Cowork (cartella `agency-agents/` alla radice dello zip).
- `agency-agents/SKILL.md`: istruzioni di routing. Sceglie da 1 a 3 agenti, ne legge il profilo e lavora come quel ruolo.
- `agency-agents/references/INDEX.md`: indice di tutti gli agenti con una riga su quando usarli.
- `agency-agents/references/<reparto>/*.md`: i 283 profili completi, letti solo quando servono.

## Installazione in Cowork

Passaggi dalla guida ufficiale (https://support.claude.com/en/articles/12512180-use-skills-in-claude):

1. Scarica `agency-agents.zip` da questo repository (cartella `cowork-skill/`).
2. Prerequisito: in Impostazioni → Capacità attiva "Crea e modifica file" (esecuzione di codice). Senza, la sezione Skills non compare o resta grigia.
3. Apri **Customize → Skills** (anche dalla barra laterale di Cowork).
4. Clicca "+", poi "+ Create skill", poi "Upload a skill".
5. Carica `agency-agents.zip` e attiva l'interruttore della skill.

Se la voce per caricare non c'è, su Team ed Enterprise un amministratore può aver disattivato le skill create dagli utenti.

Note sul pacchetto: la cartella nello zip si chiama `agency-agents`, come il campo `name` della skill, e la `description` è sotto i 200 caratteri richiesti dalla guida.

## Farla partire a ogni richiesta

Cowork decide da solo quando usare una skill, in base alla sua descrizione. Per rendere l'uso sistematico aggiungi questa riga alle istruzioni globali o di progetto di Cowork:

> A ogni richiesta di lavoro usa la skill agency-agents: scegli l'agente specialista adatto, applica il suo metodo e dimmi quale hai usato.

## Aggiornare gli agenti

Gli agenti vengono dalla repo originale. Per rigenerare la skill dopo un aggiornamento, rifai il clone e riesegui `python3 cowork-skill/build_skill.py <clone-agency-agents> cowork-skill`; lo zip va poi ricaricato in Cowork.
