# agency-agents (plugin)

283 agenti specialisti in 18 reparti (fonte: https://github.com/msitarzewski/agency-agents, licenza MIT) e una skill che sceglie l'agente giusto a ogni richiesta di lavoro.

- `agents/`: i 283 agenti (subagent). Girano in Cowork e Claude Code; in chat appaiono grigi.
- `skills/agency-agents/`: skill di routing con indice (`references/INDEX.md`) e profili completi. Funziona ovunque, anche in chat.

## Installazione

Dalla repo GitHub `RBiscio/ROBERTO` (il marketplace si chiama `roberto-plugins`).

**Cowork / Claude (app)**: Customize → Plugins → Add → Add marketplace → Add from a repository → `RBiscio/ROBERTO` → poi installa `agency-agents` dalla scheda Discover. Il plugin viene salvato nell'account e si sincronizza anche in Claude Code.

**Claude Code (terminale)**:

```bash
claude plugin marketplace add RBiscio/ROBERTO
claude plugin install agency-agents@roberto-plugins
```

## Costo

Gli agenti aggiungono circa 24.000 token fissi a ogni sessione (elenco di nomi e descrizioni). Se pesa troppo, tieni solo la skill oppure copia in un plugin separato i reparti che usi.
