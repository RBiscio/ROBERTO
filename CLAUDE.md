# ROBERTO – istruzioni di progetto

## Agenti specialisti (The Agency)

In `.claude/agents/` ci sono 283 agenti specialisti (fonte: https://github.com/msitarzewski/agency-agents, licenza in `.claude/agents/LICENSE-agency-agents`).
Reparti: academic, design, engineering, finance, game-development, gis, healthcare, marketing, paid-media, product, project-management, research, sales, security, spatial-computing, specialized, support, testing.

### Regola d'uso: a ogni richiesta

1. Prima di rispondere, valuta se uno o più agenti di `.claude/agents/` coprono la richiesta (leggi il campo `description` di ciascun agente).
2. Se sì, delega usando lo strumento Agent con quel subagent, senza aspettare che l'utente lo chieda. Per richieste che toccano più reparti, usa più agenti in parallelo.
3. Se nessun agente è pertinente, rispondi direttamente.
4. Dì all'utente, in una riga, quale agente hai usato.
5. Se l'utente nomina un agente o un reparto, usa quello.

## Metodo Harness²

Per ogni lavoro sostanziale (più passaggi, documento, codice, analisi, decisione) applica il metodo in `plugins/harness2/skills/harness2/SKILL.md`. Per domande brevi e modifiche banali rispondi direttamente.

## Gestionale "artigian intelligence"

@AGENTS.md
