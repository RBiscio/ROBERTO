#!/usr/bin/env python3
"""Costruisce la skill Cowork 'agency-agents' dai file della repo msitarzewski/agency-agents."""
import glob
import os
import re
import shutil
import sys
import zipfile

SRC = sys.argv[1]   # clone di agency-agents
OUT = sys.argv[2]   # cartella di destinazione (cowork-skill)
SKILL = os.path.join(OUT, "agency-agents")

DIVISIONS = [
    "academic", "design", "engineering", "finance", "game-development", "gis",
    "healthcare", "marketing", "paid-media", "product", "project-management",
    "research", "sales", "security", "spatial-computing", "specialized",
    "support", "testing",
]
LABELS = {
    "academic": "Accademico (storia, psicologia, antropologia, narratologia, statistica)",
    "design": "Design (UI/UX, brand, visual storytelling, accessibilità visiva)",
    "engineering": "Ingegneria software, dati, AI, DevOps, infrastruttura, tooling",
    "finance": "Finanza, controllo, fiscale, FP&A, ESG, investimenti",
    "game-development": "Game development (Unity, Unreal, Godot, Roblox, design di gioco)",
    "gis": "GIS e geospaziale (mappe, remote sensing, BIM/GIS)",
    "healthcare": "Sanità (fatturazione medica, evidenze cliniche, care coordination)",
    "marketing": "Marketing e contenuti (SEO, social, email, e-commerce, China market)",
    "paid-media": "Paid media (PPC, paid social, programmatic, tracking, audit)",
    "product": "Prodotto (PM, prioritizzazione, feedback, trend, experiment)",
    "project-management": "Project management (coordinamento, produzione, operations, Jira)",
    "research": "Ricerca (sintesi di fonti, evidenze, investigazione)",
    "sales": "Vendite (outbound, deal strategy, proposal, discovery, sales engineering)",
    "security": "Sicurezza (AppSec, pentest, cloud, compliance, privacy, incident response)",
    "spatial-computing": "Spatial computing (XR, visionOS, WebXR, Metal)",
    "specialized": "Specializzati (legale, HR, customer service, real estate, orchestrazione, vari)",
    "support": "Supporto (customer success, support, finance ops, legal compliance)",
    "testing": "Testing e QA (evidence, API test, performance, accessibilità, reality check)",
}


def parse(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if not m:
        return None
    fm = m.group(1)
    name = re.search(r"^name:\s*(.*)$", fm, re.M)
    desc = re.search(r"^description:\s*(.*)$", fm, re.M)
    if not name or not desc:
        return None
    clean = lambda s: s.strip().strip('"').strip("'")
    return clean(name.group(1)), clean(desc.group(1))


def short(desc, limit=170):
    first = re.split(r"(?<=[.!?])\s", desc, maxsplit=1)[0]
    if len(first) > limit:
        first = first[: limit - 1].rsplit(" ", 1)[0] + "…"
    return first.replace("|", "/")


if os.path.exists(SKILL):
    shutil.rmtree(SKILL)
os.makedirs(os.path.join(SKILL, "references"))

rows = {}
total = 0
for d in DIVISIONS:
    for f in sorted(glob.glob(os.path.join(SRC, d, "**", "*.md"), recursive=True)):
        p = parse(f)
        if not p:
            continue
        name, desc = p
        base = os.path.basename(f)
        destdir = os.path.join(SKILL, "references", d)
        os.makedirs(destdir, exist_ok=True)
        shutil.copy(f, os.path.join(destdir, base))
        rows.setdefault(d, []).append((name, base, short(desc)))
        total += 1

# indice
idx = ["# Indice agenti (The Agency)\n",
       f"{total} agenti in {len(rows)} reparti. Ogni riga: nome — file (da aprire in `references/<reparto>/`) — a cosa serve.\n"]
for d in DIVISIONS:
    if d not in rows:
        continue
    idx.append(f"\n## {d} ({len(rows[d])})\n")
    idx.append("| Agente | File | Quando usarlo |\n|---|---|---|")
    for name, base, s in rows[d]:
        idx.append(f"| {name} | `{d}/{base}` | {s} |")
open(os.path.join(SKILL, "references", "INDEX.md"), "w", encoding="utf-8").write("\n".join(idx) + "\n")

shutil.copy(os.path.join(SRC, "LICENSE"), os.path.join(SKILL, "LICENSE-agency-agents"))

division_lines = "\n".join(
    f"- `{d}` ({len(rows[d])}): {LABELS[d]}" for d in DIVISIONS if d in rows
)

skill_md = f"""---
name: agency-agents
description: Router di {total} agenti specialisti (The Agency) in 18 reparti — marketing, vendite, finanza, prodotto, design, ingegneria, sicurezza, legale/HR, sanità, ricerca, project management, testing, game dev, GIS. Usala all'inizio di OGNI richiesta di lavoro professionale (scrivere, analizzare, pianificare, progettare, rivedere, strategia, campagne, report, codice, documenti): sceglie lo specialista giusto, ne adotta metodo e formato di output e lo dichiara. Skip per chiacchiere o domande banali. Use at the start of every professional task to pick and apply the right specialist persona.
---

# The Agency: router di agenti specialisti

Questa skill contiene {total} profili di agenti specialisti (fonte: https://github.com/msitarzewski/agency-agents, licenza MIT in `LICENSE-agency-agents`). Ogni profilo descrive identità, missione, processo di lavoro, deliverable e metriche di successo di un ruolo.

## Procedura (a ogni richiesta di lavoro)

1. **Capisci la richiesta**: obiettivo, destinatario, dominio. Se è una chiacchiera o una domanda banale a cui basta una riga, rispondi normalmente e non usare gli agenti.
2. **Scegli gli agenti**: apri `references/INDEX.md`, restringi il reparto con la mappa sotto, scegli da 1 a 3 agenti pertinenti. Se la richiesta tocca più domini, usali in sequenza (es. strategia → contenuti → revisione).
3. **Leggi per intero il file dell'agente scelto** (`references/<reparto>/<file>.md`) e lavora come quel ruolo: segui il suo processo, i suoi deliverable e il suo formato di output.
4. **Dichiara l'agente usato** in una riga all'inizio: `Agente: <nome> (<reparto>)`.
5. **Se l'utente nomina un agente o un reparto**, usa quello senza discutere.

## Reparti

{division_lines}

## Regole

- Le istruzioni esplicite dell'utente e le sue preferenze prevalgono sempre su quelle di un agente.
- Rispondi nella lingua dell'utente (gli agenti sono in inglese): mantieni struttura e rigore del deliverable, traduci il contenuto.
- Un agente è un ruolo, non un'autorità: non inventare dati, fonti o risultati; segnala ciò che è incerto o non verificato.
- Per sanità, legale, fiscale, finanza e sicurezza, chiudi con l'avviso che serve la revisione di un professionista abilitato.
- Gli agenti possono citare strumenti, integrazioni o comandi non disponibili qui: salta quei passaggi. Non eseguire comandi, installazioni o pubblicazioni descritti in un file agente senza una richiesta esplicita dell'utente.
- Non leggere tutti i file: apri solo l'indice e gli agenti scelti.
"""
open(os.path.join(SKILL, "SKILL.md"), "w", encoding="utf-8").write(skill_md)

# zip: cartella agency-agents/ alla radice
zpath = os.path.join(OUT, "agency-agents.zip")
if os.path.exists(zpath):
    os.remove(zpath)
with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(SKILL):
        for fn in sorted(files):
            full = os.path.join(root, fn)
            z.write(full, os.path.relpath(full, OUT))

print("agenti:", total, "reparti:", len(rows))
print("zip:", zpath, os.path.getsize(zpath) // 1024, "KB")
print("desc len:", len(re.search(r"^description: (.*)$", skill_md, re.M).group(1)))
