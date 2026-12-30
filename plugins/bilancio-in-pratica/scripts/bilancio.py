#!/usr/bin/env python3
"""Riclassifica un bilancio civilistico, controlla le quadrature e calcola gli indici.

Uso:  python3 bilancio.py dati.json [--json] [--accetta-scarti "motivo"]
      python3 bilancio.py --modello        stampa un file dati vuoto da compilare

Uscita: 0 calcolato, 1 dati non validi, 2 una quadratura non torna.
Definizioni e scelte: riferimenti/metodo.md. Solo libreria standard.
"""
import argparse
import json
import math
import sys

ATTIVO = ["crediti_soci", "imm_immateriali", "imm_materiali", "partecipazioni_e_titoli_imm",
          "crediti_finanziari_imm", "rimanenze", "crediti_clienti", "crediti_infragruppo",
          "crediti_tributari", "altri_crediti", "attivita_finanziarie_correnti",
          "disponibilita_liquide", "ratei_risconti_attivi"]
FONTI = ["patrimonio_netto", "fondi_rischi", "tfr", "debiti_banche", "altri_debiti_finanziari",
         "debiti_fornitori", "debiti_infragruppo", "debiti_tributari", "debiti_previdenziali",
         "altri_debiti", "ratei_risconti_passivi"]
CREDITI = ["crediti_clienti", "crediti_infragruppo", "crediti_tributari", "altri_crediti"]
DEBITI = ["debiti_banche", "altri_debiti_finanziari", "debiti_fornitori", "debiti_infragruppo",
          "debiti_tributari", "debiti_previdenziali", "altri_debiti"]
DI_CUI = ["crediti_oltre_12m", "debiti_oltre_12m"]
DICHIARATI_SP = ["totale_attivo", "totale_passivo"]
RICAVI = ["ricavi", "var_rimanenze_prodotti", "lavori_interni", "altri_ricavi"]
COSTI_ESTERNI = ["materie", "servizi", "godimento_beni_terzi", "var_rimanenze_materie", "oneri_diversi"]
SOTTO_MOL = ["ammortamenti", "svalutazioni_immobilizzazioni", "accantonamenti"]
FINANZIARI = ["proventi_finanziari", "oneri_finanziari", "utili_perdite_cambi", "rettifiche_finanziarie"]
CE = RICAVI + COSTI_ESTERNI + ["personale", "svalutazione_crediti"] + SOTTO_MOL + FINANZIARI + ["imposte", "utile_netto"]
RF = ["flusso_operativo", "flusso_investimento", "flusso_finanziamento"]
SEZIONI = {"stato_patrimoniale": ATTIVO + FONTI + DI_CUI + DICHIARATI_SP,
           "conto_economico": CE, "rendiconto": RF}
IPOTESI = ["crescita_ricavi", "mol_su_ricavi", "ccnc_su_ricavi", "investimenti",
           "ammortamenti", "oneri_finanziari", "aliquota_imposte", "dividendi"]


class DatiNonValidi(Exception):
    pass


def numero(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def valida(d):
    errori = []
    if not isinstance(d, dict):
        raise DatiNonValidi("il file deve contenere un oggetto JSON")
    ignote = set(d) - {"azienda", "unita", "tolleranza", "infragruppo", "esercizi", "scenari"}
    errori += [f"campo sconosciuto: {k}" for k in sorted(ignote)]
    if not numero(d.get("tolleranza")) or d.get("tolleranza", -1) < 0:
        errori.append("tolleranza: indica lo scarto di arrotondamento ammesso (es. 2 per bilanci in euro)")
    if d.get("infragruppo") not in ("operativo", "finanziario", "da_verificare"):
        errori.append('infragruppo: scrivi "operativo", "finanziario" o "da_verificare"')
    es = d.get("esercizi")
    if not isinstance(es, dict) or not es:
        raise DatiNonValidi("; ".join(errori + ["esercizi: serve almeno un anno"]))
    for anno, dati in es.items():
        if not (anno.isdigit() and len(anno) == 4):
            errori.append(f"{anno}: l'esercizio va scritto come anno di 4 cifre")
        if not isinstance(dati, dict):
            errori.append(f"{anno}: dati mancanti")
            continue
        errori += [f"{anno}: sezione sconosciuta {k}" for k in sorted(set(dati) - set(SEZIONI) - {"dipendenti"})]
        if "stato_patrimoniale" not in dati:
            errori.append(f"{anno}: manca lo stato patrimoniale")
        dip = dati.get("dipendenti")
        if dip is not None and (not numero(dip) or dip <= 0):
            errori.append(f"{anno}: dipendenti deve essere maggiore di zero, oppure ometti il campo")
        for sez, voci in SEZIONI.items():
            if sez not in dati:
                continue
            s = dati[sez]
            if not isinstance(s, dict):
                errori.append(f"{anno}/{sez}: formato non valido")
                continue
            facoltative = {"cassa_iniziale"} if sez == "rendiconto" else set()
            errori += [f"{anno}/{sez}: voce sconosciuta {k}" for k in sorted(set(s) - set(voci) - facoltative)]
            errori += [f"{anno}/{sez}: {k} non è un numero" for k in sorted(facoltative & set(s)) if not numero(s[k])]
            # Una voce assente non vale zero: chi compila deve scriverlo.
            errori += [f"{anno}/{sez}: {k} manca o non è un numero (scrivi 0 se la voce non c'è)"
                       for k in voci if not numero(s.get(k))]
        # I "di cui" non entrano nei totali: nessuna quadratura ne scoprirebbe l'errore.
        s = dati.get("stato_patrimoniale")
        if isinstance(s, dict) and all(numero(s.get(k)) for k in SEZIONI["stato_patrimoniale"]):
            for k, voci in (("crediti_oltre_12m", CREDITI), ("debiti_oltre_12m", DEBITI)):
                if not 0 <= s[k] <= sum(s[v] for v in voci) + (d["tolleranza"] if numero(d.get("tolleranza")) else 0):
                    errori.append(f"{anno}: {k} deve stare tra 0 e la somma delle voci di cui fa parte")
    scen = d.get("scenari", {})
    if not isinstance(scen, dict):
        errori.append("scenari: formato non valido")
        scen = {}
    for nome, ip in scen.items():
        if not isinstance(ip, dict) or set(ip) != set(IPOTESI) or not all(numero(v) for v in ip.values()):
            errori.append(f"scenario {nome}: servono esattamente queste ipotesi numeriche: {', '.join(IPOTESI)}")
            continue
        if not (0 <= ip["aliquota_imposte"] <= 1 and -1 < ip["crescita_ricavi"] <= 3
                and abs(ip["mol_su_ricavi"]) <= 1 and abs(ip["ccnc_su_ricavi"]) <= 3):
            errori.append(f"scenario {nome}: percentuali fuori scala. Il 20% si scrive 0.20")
    if errori:
        raise DatiNonValidi("; ".join(errori))


def div(a, b):
    return None if a is None or not b else a / b


def calcola_anno(dati, infra_fin):
    s = dati["stato_patrimoniale"]
    r = {}
    attivo = sum(s[k] for k in ATTIVO)
    fonti = sum(s[k] for k in FONTI)
    r["totale_attivo"], r["totale_fonti"] = attivo, fonti

    # Ottica gestionale
    cred_ic, deb_ic = s["crediti_infragruppo"], s["debiti_infragruppo"]
    att_op = sum(s[k] for k in ("imm_immateriali", "imm_materiali", "rimanenze", "crediti_clienti",
                                "crediti_tributari", "altri_crediti", "ratei_risconti_attivi"))
    pass_op = sum(s[k] for k in ("fondi_rischi", "tfr", "debiti_fornitori", "debiti_tributari",
                                 "debiti_previdenziali", "altri_debiti", "ratei_risconti_passivi"))
    deb_fin = s["debiti_banche"] + s["altri_debiti_finanziari"]
    att_fin = s["disponibilita_liquide"] + s["attivita_finanziarie_correnti"]
    if infra_fin:
        att_fin += cred_ic
        deb_fin += deb_ic
    else:
        att_op += cred_ic
        pass_op += deb_ic
    r["attivita_operative"], r["passivita_operative"] = att_op, pass_op
    r["coin"] = att_op - pass_op
    r["debiti_finanziari"] = deb_fin
    r["pfn"] = deb_fin - att_fin
    r["pfn_con_crediti_imm"] = r["pfn"] - s["crediti_finanziari_imm"]
    r["pfn_con_tutto_BIII"] = r["pfn_con_crediti_imm"] - s["partecipazioni_e_titoli_imm"]
    r["extraoperativo"] = s["partecipazioni_e_titoli_imm"] + s["crediti_finanziari_imm"] + s["crediti_soci"]
    pn = r["patrimonio_netto"] = s["patrimonio_netto"]

    # Ottica finanziaria: contano le scadenze, non il nome della voce
    debiti = sum(s[k] for k in DEBITI)
    ac = r["attivita_correnti"] = sum(s[k] for k in (
        "rimanenze", "crediti_clienti", "crediti_infragruppo", "crediti_tributari", "altri_crediti",
        "attivita_finanziarie_correnti", "disponibilita_liquide", "ratei_risconti_attivi")) - s["crediti_oltre_12m"]
    ai = r["attivita_immobilizzate"] = attivo - ac
    pc = r["passivita_correnti"] = debiti - s["debiti_oltre_12m"] + s["ratei_risconti_passivi"]
    pd = r["passivita_differite"] = s["fondi_rischi"] + s["tfr"] + s["debiti_oltre_12m"]
    r["ccnf"] = ac - pc
    r["margine_tesoreria"] = ac - s["rimanenze"] - pc
    r["ccnc"] = s["crediti_clienti"] + s["rimanenze"] - s["debiti_fornitori"]
    if not infra_fin:
        r["ccnc_con_infragruppo"] = r["ccnc"] + cred_ic - deb_ic
    r["margine_struttura_primario"] = pn - ai
    r["current_ratio"] = div(ac, pc)
    r["quick_ratio"] = div(ac - s["rimanenze"], pc)
    r["autonomia_finanziaria"] = div(pn, fonti)
    r["copertura_immobilizzazioni"] = div(pn + pd, ai)

    controlli = [("Attivo = fonti", attivo - fonti),
                 ("Attivo ricalcolato = totale nel documento", attivo - s["totale_attivo"]),
                 ("Fonti ricalcolate = totale nel documento", fonti - s["totale_passivo"])]

    c = dati.get("conto_economico")
    if c:
        r["ricavi"] = c["ricavi"]
        r["valore_produzione"] = sum(c[k] for k in RICAVI)
        r["valore_aggiunto"] = r["valore_produzione"] - sum(c[k] for k in COSTI_ESTERNI)
        r["mol"] = r["valore_aggiunto"] - c["personale"] - c["svalutazione_crediti"]
        r["mon"] = r["mol"] - sum(c[k] for k in SOTTO_MOL)
        r["ante_imposte"] = (r["mon"] + c["proventi_finanziari"] - c["oneri_finanziari"]
                             + c["utili_perdite_cambi"] + c["rettifiche_finanziarie"])
        r["utile_netto"] = r["ante_imposte"] - c["imposte"]
        controlli.append(("Utile ricalcolato = utile nel documento", r["utile_netto"] - c["utile_netto"]))
        # Con denominatore nullo o negativo il rapporto cambia significato: n.d.
        pn_ok = pn if pn > 0 else None
        coin_ok = r["coin"] if r["coin"] > 0 else None
        ricavi_ok = c["ricavi"] if c["ricavi"] > 0 else None
        r["roe"] = div(r["utile_netto"], pn_ok)
        r["roe_ante_imposte"] = div(r["ante_imposte"], pn_ok)
        r["roi"] = div(r["mon"], coin_ok)
        r["ros"] = div(r["mon"], ricavi_ok)
        r["rotazione_capitale"] = div(c["ricavi"], coin_ok)
        r["mol_su_ricavi"] = div(r["mol"], ricavi_ok)
        oneri = c["oneri_finanziari"] if c["oneri_finanziari"] >= 0 else None
        r["oneri_su_ricavi"] = div(oneri, ricavi_ok)
        r["rod"] = div(oneri, deb_fin if deb_fin > 0 else None)
        r["pfn_su_mol"] = div(r["pfn"], r["mol"]) if r["mol"] > 0 and r["pfn"] > 0 else None
        imm_tec = s["imm_immateriali"] + s["imm_materiali"]
        r["mon_su_imm_tecniche"] = div(r["mon"], imm_tec if imm_tec > 0 else None)
        r["tasso_ammortamento"] = div(c["ammortamenti"], imm_tec if imm_tec > 0 else None)
        n = dati.get("dipendenti")
        if n:
            r["ricavi_pro_capite"] = c["ricavi"] / n
            r["costo_lavoro_pro_capite"] = c["personale"] / n
            r["mon_pro_capite"] = r["mon"] / n
    f = dati.get("rendiconto")
    if f:
        r.update(f)
        r["free_cash_flow"] = f["flusso_operativo"] + f["flusso_investimento"]
        r["variazione_cassa"] = r["free_cash_flow"] + f["flusso_finanziamento"]
    return r, controlli


def scenario(base, ip):
    """Proiezione a un anno. Le ipotesi le sceglie chi analizza: non e' una previsione statistica."""
    ricavi = base["ricavi"] * (1 + ip["crescita_ricavi"])
    mol = ricavi * ip["mol_su_ricavi"]
    mon = mol - ip["ammortamenti"]
    ante = mon - ip["oneri_finanziari"]
    imposte = max(0, ante) * ip["aliquota_imposte"]
    delta_ccnc = ricavi * ip["ccnc_su_ricavi"] - base["ccnc_scenari"]
    flusso = mol - delta_ccnc - ip["oneri_finanziari"] - imposte - ip["investimenti"] - ip["dividendi"]
    return {"ricavi": ricavi, "mol": mol, "mon": mon, "utile_netto": ante - imposte,
            "delta_ccnc": delta_ccnc, "flusso_dopo_investimenti_e_dividendi": flusso,
            "pfn": base["pfn"] - flusso}


def calcola_tutti(d, infra_fin):
    ris, controlli = {}, []
    for a in sorted(d["esercizi"], reverse=True):
        ris[a], cc = calcola_anno(d["esercizi"][a], infra_fin)
        controlli += [(a, n, v) for n, v in cc]
    for a in ris:
        dati, p = d["esercizi"][a], str(int(a) - 1)
        inizio = (dati.get("rendiconto") or {}).get("cassa_iniziale")
        if inizio is None and p in ris:
            inizio = d["esercizi"][p]["stato_patrimoniale"]["disponibilita_liquide"]
        if "variazione_cassa" in ris[a] and inizio is not None:
            fine = dati["stato_patrimoniale"]["disponibilita_liquide"]
            controlli.append((a, "Rendiconto = variazione della cassa", ris[a]["variazione_cassa"] - (fine - inizio)))
        if p in ris and "mol" in ris[a]:
            k = "ccnc" if infra_fin else "ccnc_con_infragruppo"
            ris[a]["variazione_ccnc"] = ris[a][k] - ris[p][k]
            ris[a]["flusso_operativo_corrente"] = ris[a]["mol"] - ris[a]["variazione_ccnc"]
    return ris, controlli


def avvisi_anno(a, dati, r, verificato):
    s, c, o = dati["stato_patrimoniale"], dati.get("conto_economico"), []
    if r["pfn"] * r["pfn_con_tutto_BIII"] < 0:
        o.append("la PFN cambia segno se si sottraggono partecipazioni e crediti immobilizzati. "
                 "Dichiara il perimetro prima di commentarla.")
    if r["coin"] <= 0:
        o.append("COIN nullo o negativo, ROI e rotazione non sono interpretabili (n.d.).")
    elif r["coin"] < 0.02 * r["totale_attivo"]:
        o.append("COIN vicino a zero: ROI e rotazione sono gonfiati dal denominatore.")
    if r["patrimonio_netto"] <= 0:
        o.append("patrimonio netto nullo o negativo, ROE non interpretabile (n.d.).")
    if not c:
        o.append("conto economico assente, redditività non calcolata.")
    else:
        if r["mol"] <= 0 < r["pfn"]:
            o.append("MOL nullo o negativo con debito netto: il margine non copre il debito (PFN / MOL n.d.).")
        if c["oneri_finanziari"] < 0:
            o.append("oneri finanziari negativi nel documento: ROD e peso sui ricavi non sono interpretabili (n.d.).")
    if not dati.get("rendiconto"):
        o.append("rendiconto assente, flussi non calcolati.")
    elif not verificato:
        o.append("rendiconto non verificato con la cassa: manca la cassa iniziale (campo cassa_iniziale).")
    return [f"{a}: {x}" for x in o]


def analizza(d):
    valida(d)
    tol = d["tolleranza"]
    ris, grezzi = calcola_tutti(d, d["infragruppo"] == "finanziario")
    anni = list(ris)
    controlli = [{"anno": a, "controllo": n, "scarto": v, "ok": abs(v) <= tol} for a, n, v in grezzi]
    verificati = {a for a, n, _ in grezzi if n.startswith("Rendiconto")}
    avvisi, alternativa = [], {}
    if d["infragruppo"] == "da_verificare" and any(
            e["stato_patrimoniale"][k] for e in d["esercizi"].values() for k in ("crediti_infragruppo", "debiti_infragruppo")):
        alternativa, _ = calcola_tutti(d, True)
        avvisi.append("Natura dei saldi infragruppo non verificata. Le tabelle li trattano come operativi; "
                      "la sezione «Se l'infragruppo è finanziario» mostra l'altra lettura. Commenta entrambe.")
        for a in anni:
            if ris[a]["pfn"] * alternativa[a]["pfn"] < 0:
                avvisi.append(f"{a}: la PFN cambia segno secondo la natura dei saldi infragruppo.")
        for a, p in zip(anni, anni[1:]):
            x = [t[y].get("roi") for t in (ris, alternativa) for y in (a, p)]
            if None not in x and (x[0] - x[1]) * (x[2] - x[3]) < 0:
                avvisi.append(f"{a} su {p}: il ROI sale in una lettura dell'infragruppo e scende nell'altra. "
                              "Non parlare di tendenza finché non è verificata.")
    for a in anni:
        avvisi += avvisi_anno(a, d["esercizi"][a], ris[a], a in verificati)
    if len(anni) == 1:
        avvisi.append("Un solo esercizio: gli indici non hanno confronto, non parlare di tendenza.")
    esito = {"azienda": d.get("azienda", ""), "unita": d.get("unita", ""), "anni": anni, "tolleranza": tol,
             "risultati": ris, "se_infragruppo_finanziario": alternativa, "controlli": controlli,
             "avvisi": avvisi, "scenari": {}}
    if d.get("scenari"):
        ultimo = ris[anni[0]]
        if "ricavi" not in ultimo:
            raise DatiNonValidi("scenari: serve il conto economico dell'ultimo esercizio")
        # Se l'infragruppo è operativo fa parte del ciclo commerciale.
        base = dict(ultimo, ccnc_scenari=ultimo.get("ccnc_con_infragruppo", ultimo["ccnc"]))
        esito["scenari"] = {n: {"ipotesi": ip, "esito": scenario(base, ip)} for n, ip in d["scenari"].items()}
    return esito


GRUPPI = [
    ("Struttura gestionale", "imp", [
        ("coin", "COIN"), ("extraoperativo", "Attività extraoperative"), ("pfn", "PFN (perimetro stretto)"),
        ("patrimonio_netto", "Patrimonio netto"), ("pfn_con_crediti_imm", "PFN, meno crediti finanziari immobilizzati"),
        ("pfn_con_tutto_BIII", "PFN, meno tutte le immobilizzazioni finanziarie")]),
    ("Conto economico", "imp", [
        ("ricavi", "Ricavi"), ("valore_produzione", "Valore della produzione"), ("valore_aggiunto", "Valore aggiunto"),
        ("mol", "MOL"), ("mon", "MON"), ("ante_imposte", "Risultato ante imposte"), ("utile_netto", "Utile netto")]),
    ("Redditività", "misto", [
        ("roe", "ROE", "p"), ("roe_ante_imposte", "ROE ante imposte", "p"), ("roi", "ROI (MON / COIN)", "p"),
        ("ros", "ROS", "p"), ("rotazione_capitale", "Rotazione del capitale", "v"), ("mol_su_ricavi", "MOL / ricavi", "p"),
        ("rod", "ROD", "p"), ("mon_su_imm_tecniche", "MON / immobilizzazioni tecniche", "p"),
        ("tasso_ammortamento", "Tasso di ammortamento", "p"), ("ricavi_pro_capite", "Ricavi per dipendente", "i"),
        ("costo_lavoro_pro_capite", "Costo del lavoro per dipendente", "i"), ("mon_pro_capite", "MON per dipendente", "i")]),
    ("Liquidità e solidità", "misto", [
        ("attivita_correnti", "Attività correnti", "i"), ("passivita_correnti", "Passività correnti", "i"),
        ("ccnf", "CCN finanziario", "i"), ("margine_tesoreria", "Margine di tesoreria", "i"),
        ("ccnc", "CCN commerciale", "i"), ("ccnc_con_infragruppo", "CCN commerciale con infragruppo", "i"),
        ("margine_struttura_primario", "Margine di struttura primario", "i"),
        ("current_ratio", "Current ratio", "v"), ("quick_ratio", "Quick ratio", "v"),
        ("autonomia_finanziaria", "Autonomia finanziaria", "p"),
        ("copertura_immobilizzazioni", "Copertura delle immobilizzazioni", "v"),
        ("oneri_su_ricavi", "Oneri finanziari / ricavi", "p"), ("pfn_su_mol", "PFN / MOL", "v")]),
    ("Flussi", "imp", [
        ("variazione_ccnc", "Variazione del CCN commerciale (con infragruppo, se operativo)"),
        ("flusso_operativo_corrente", "MOL − variazione del CCN commerciale"),
        ("flusso_operativo", "Flusso operativo (rendiconto)"), ("flusso_investimento", "Flusso di investimento"),
        ("free_cash_flow", "Free cash flow"), ("flusso_finanziamento", "Flusso di finanziamento"),
        ("variazione_cassa", "Variazione della cassa")]),
]


ALTERNATIVA = [("coin", "COIN", "i"), ("pfn", "PFN (perimetro stretto)", "i"), ("roi", "ROI (MON / COIN)", "p"),
               ("rotazione_capitale", "Rotazione del capitale", "v"), ("rod", "ROD", "p"), ("pfn_su_mol", "PFN / MOL", "v"),
               ("flusso_operativo_corrente", "MOL − variazione del CCN commerciale", "i")]


def fmt(v, tipo="i"):
    if v is None:
        return "n.d."
    if tipo == "p":
        t = f"{v * 100:,.1f}%"
    elif tipo == "v":
        t = f"{v:,.2f}"
    else:
        t = f"{v:,.0f}" if abs(v) >= 1000 or abs(v - round(v)) < 1e-9 else f"{v:,.2f}"
    if not any(c in "123456789" for c in t):
        t = t.replace("-", "")
    return t.replace(",", "§").replace(".", ",").replace("§", ".").replace("-", "−")


def markdown(e, motivo=None):
    anni = e["anni"]
    o = [f"# Analisi di bilancio: {e['azienda']}", "", f"Valori in {e['unita']}. Definizioni: `riferimenti/metodo.md`.", ""]
    o += ["## Quadrature", "", f"Scarto ammesso: {fmt(e['tolleranza'])}.", "", "| Anno | Controllo | Scarto | Esito |", "|---|---|---:|---|"]
    o += [f"| {c['anno']} | {c['controllo']} | {fmt(c['scarto'])} | {'quadra' if c['ok'] else '**NON QUADRA**'} |" for c in e["controlli"]]
    if motivo:
        o += ["", f"**Scarti accettati da chi analizza.** Motivo: {motivo}"]
    if e["avvisi"]:
        o += ["", "## Da leggere prima degli indici", ""] + [f"- {a}" for a in e["avvisi"]]
    for titolo, tipo, voci in GRUPPI:
        righe = []
        for v in voci:
            if any(v[0] in e["risultati"][a] for a in anni):
                t = v[2] if tipo == "misto" else "i"
                righe.append(f"| {v[1]} | " + " | ".join(fmt(e["risultati"][a].get(v[0]), t) for a in anni) + " |")
        if righe:
            o += ["", f"## {titolo}", "", "| Voce | " + " | ".join(anni) + " |", "|---|" + "---:|" * len(anni)] + righe
    if e["se_infragruppo_finanziario"]:
        o += ["", "## Se l'infragruppo è finanziario", "", "| Voce | " + " | ".join(anni) + " |", "|---|" + "---:|" * len(anni)]
        o += [f"| {n} | " + " | ".join(fmt(e["se_infragruppo_finanziario"][a].get(k), t) for a in anni) + " |" for k, n, t in ALTERNATIVA]
    if e["scenari"]:
        nomi = list(e["scenari"])
        testa = ["| Voce | " + " | ".join(nomi) + " |", "|---|" + "---:|" * len(nomi)]
        perc = {"crescita_ricavi", "mol_su_ricavi", "ccnc_su_ricavi", "aliquota_imposte"}
        o += ["", f"## Scenari sull'anno dopo il {anni[0]}", "", "Ipotesi scelte da chi analizza, non previsioni statistiche.", ""] + testa
        o += [f"| Ipotesi: {k.replace('_', ' ')} | " + " | ".join(fmt(e["scenari"][n]["ipotesi"][k], "p" if k in perc else "i") for n in nomi) + " |" for k in IPOTESI]
        o += [f"| **{k.replace('_', ' ')}** | " + " | ".join(fmt(e["scenari"][n]["esito"][k]) for n in nomi) + " |" for k in e["scenari"][nomi[0]]["esito"]]
    return "\n".join(o) + "\n"


def modello():
    vuoto = {sez: {k: None for k in voci} for sez, voci in SEZIONI.items()}
    return {"azienda": "", "unita": "euro", "tolleranza": 2, "infragruppo": "da_verificare",
            "esercizi": {"2025": dict(vuoto), "2024": dict(vuoto)}}


def main():
    p = argparse.ArgumentParser(description="Riclassifica un bilancio e calcola gli indici.")
    p.add_argument("file", nargs="?")
    p.add_argument("--modello", action="store_true", help="stampa un file dati vuoto")
    p.add_argument("--json", action="store_true", help="risultati in JSON")
    p.add_argument("--accetta-scarti", metavar="MOTIVO", help="calcola anche se una quadratura non torna")
    a = p.parse_args()
    if a.modello:
        print(json.dumps(modello(), indent=2, ensure_ascii=False))
        return 0
    if not a.file:
        p.error("indica il file dati oppure --modello")
    try:
        with open(a.file, encoding="utf-8") as f:
            e = analizza(json.load(f))
    except (OSError, ValueError, DatiNonValidi) as err:
        print("Dati non validi:\n- " + str(err).replace("; ", "\n- "), file=sys.stderr)
        return 1
    rotti = [c for c in e["controlli"] if not c["ok"]]
    motivo = (a.accetta_scarti or "").strip()
    if rotti and not motivo:
        print("Indici non calcolati: queste quadrature non tornano.", file=sys.stderr)
        for c in rotti:
            print(f"- {c['anno']}: {c['controllo']}, scarto {fmt(c['scarto'])}", file=sys.stderr)
        print("Ricontrolla la trascrizione. Se lo scarto è nel documento originale, "
              'riesegui con --accetta-scarti "motivo".', file=sys.stderr)
        return 2
    if a.json:
        e["scarti_accettati"] = motivo if rotti else None
        print(json.dumps(e, indent=2, ensure_ascii=False))
    else:
        print(markdown(e, motivo if rotti else None), end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())
