import copy
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

QUI = Path(__file__).resolve().parent
sys.path.insert(0, str(QUI))
import bilancio  # noqa: E402

RADICE = QUI.parent
CASO = json.loads((RADICE / "esempi/caso-tavolo.json").read_text(encoding="utf-8"))


def caso():
    return copy.deepcopy(CASO)


def lancia(script, *arg):
    return subprocess.run([sys.executable, str(QUI / script), *arg], capture_output=True, text=True)


def su_file(d, *arg):
    with tempfile.TemporaryDirectory() as t:
        f = Path(t) / "d.json"
        f.write_text(json.dumps(d), encoding="utf-8")
        return lancia("bilancio.py", str(f), *arg)


class CasoSvolto(unittest.TestCase):
    """Valori attesi: scheda 07 della guida di studio, calcolati a mano."""

    def test_valori(self):
        r = bilancio.analizza(caso())["risultati"]["2026"]
        attesi = {"coin": 6500, "pfn": -3800, "mol": 4000, "mon": 3000, "utile_netto": 2300, "ccnf": 10300,
                  "current_ratio": 5.12, "quick_ratio": 4.32, "ros": .30, "roi": 3000 / 6500,
                  "free_cash_flow": -4200, "variazione_cassa": -200}
        for k, v in attesi.items():
            self.assertAlmostEqual(r[k], v, msg=k)

    def test_incasso_anticipato(self):
        d = caso()
        s = d["esercizi"]["2026"]["stato_patrimoniale"]
        s["crediti_clienti"], s["disponibilita_liquide"] = 0, 10800
        self.assertEqual(su_file(d).returncode, 2)  # il rendiconto va aggiornato
        d["esercizi"]["2026"]["rendiconto"]["flusso_operativo"] = 3800
        self.assertEqual(su_file(d).returncode, 0)
        r = bilancio.analizza(d)["risultati"]["2026"]
        self.assertEqual((r["utile_netto"], r["coin"], r["pfn"]), (2300, 3500, -6800))

    def test_scenario_a_mano(self):
        x = bilancio.analizza(caso())["scenari"]["realista"]["esito"]
        # 10500*40%=4200; -1000-200=3000; imposte 840; circolante 3150-3000=150
        self.assertAlmostEqual(x["utile_netto"], 2160)
        self.assertAlmostEqual(x["pfn"], -3800 - (4200 - 150 - 200 - 840))


class Perimetri(unittest.TestCase):
    def test_identita_con_extraoperativo_e_infragruppo(self):
        for infra in ("operativo", "finanziario", "da_verificare"):
            d = caso()
            d["infragruppo"] = infra
            s = d["esercizi"]["2026"]["stato_patrimoniale"]
            s.update(partecipazioni_e_titoli_imm=9000, crediti_finanziari_imm=500, crediti_soci=100,
                     crediti_infragruppo=700, debiti_infragruppo=10300, totale_attivo=27100, totale_passivo=27100)
            e = bilancio.analizza(d)
            r = e["risultati"]["2026"]
            self.assertAlmostEqual(r["coin"] + r["extraoperativo"], r["patrimonio_netto"] + r["pfn"])
            self.assertTrue(all(c["ok"] for c in e["controlli"]))
        self.assertEqual(e["se_infragruppo_finanziario"]["2026"]["pfn"], -3800 + 10300 - 700)
        self.assertTrue(any("segno secondo la natura" in a for a in e["avvisi"]))

    def test_roi_opposto_secondo_infragruppo(self):
        d = caso()
        d["infragruppo"] = "da_verificare"
        d["esercizi"]["2025"] = copy.deepcopy(d["esercizi"]["2026"])
        for a, ic in (("2026", 5000), ("2025", 0)):
            s = d["esercizi"][a]["stato_patrimoniale"]
            s["debiti_infragruppo"], s["imm_materiali"] = ic, s["imm_materiali"] + ic * 0.9
            s["disponibilita_liquide"] += ic * 0.1
            s["totale_attivo"] = s["totale_passivo"] = 16800 + ic
        self.assertTrue(any("ROI sale" in a for a in bilancio.analizza(d)["avvisi"]))

    def test_avviso_cambio_segno(self):
        d = caso()
        s = d["esercizi"]["2026"]["stato_patrimoniale"]
        s.update(partecipazioni_e_titoli_imm=9000, debiti_banche=13000, totale_attivo=25800, totale_passivo=25800)
        self.assertTrue(any("cambia segno" in a for a in bilancio.analizza(d)["avvisi"]))

    def test_crediti_oltre_12_mesi(self):
        d = caso()
        d["esercizi"]["2026"]["stato_patrimoniale"]["crediti_oltre_12m"] = 1000
        r = bilancio.analizza(d)["risultati"]["2026"]
        self.assertEqual((r["attivita_correnti"], r["attivita_immobilizzate"]), (11800, 5000))


class Guardie(unittest.TestCase):
    def test_voce_mancante_non_vale_zero(self):
        d = caso()
        del d["esercizi"]["2026"]["stato_patrimoniale"]["tfr"]
        p = su_file(d)
        self.assertEqual(p.returncode, 1)
        self.assertIn("tfr", p.stderr)

    def test_modello_vuoto_rifiutato(self):
        self.assertEqual(su_file(json.loads(lancia("bilancio.py", "--modello").stdout)).returncode, 1)

    def test_voce_scritta_male(self):
        d = caso()
        d["esercizi"]["2026"]["stato_patrimoniale"]["cassa"] = 1
        self.assertEqual(su_file(d).returncode, 1)

    def test_blocco_e_scarto_accettato(self):
        d = caso()
        s = d["esercizi"]["2026"]["stato_patrimoniale"]
        s["crediti_clienti"] += 556
        s["totale_attivo"] += 556
        p = su_file(d)
        self.assertEqual((p.returncode, p.stdout), (2, ""))
        self.assertEqual(su_file(d, "--accetta-scarti", " ").returncode, 2)
        p = su_file(d, "--accetta-scarti", "nel documento")
        self.assertEqual(p.returncode, 0)
        self.assertIn("NON QUADRA", p.stdout)

    def test_di_cui_fuori_scala(self):
        for k, v in (("crediti_oltre_12m", 50000), ("crediti_oltre_12m", -5000), ("debiti_oltre_12m", 9000)):
            d = caso()
            d["esercizi"]["2026"]["stato_patrimoniale"][k] = v
            self.assertEqual(su_file(d).returncode, 1)

    def test_percentuali_intere(self):
        for k, v in (("crescita_ricavi", 5), ("mol_su_ricavi", 40), ("aliquota_imposte", 28)):
            d = caso()
            d["scenari"]["realista"][k] = v
            self.assertEqual(su_file(d).returncode, 1)

    def test_rendiconto_non_verificato(self):
        d = caso()
        del d["esercizi"]["2026"]["rendiconto"]["cassa_iniziale"]
        self.assertTrue(any("non verificato" in a for a in bilancio.analizza(d)["avvisi"]))

    def test_mol_negativo_con_debito(self):
        d = caso()
        x = d["esercizi"]["2026"]
        x["conto_economico"].update(servizi=11000, utile_netto=-2700)
        x["stato_patrimoniale"].update(patrimonio_netto=5300, debiti_banche=9000)
        self.assertTrue(any("non copre il debito" in a for a in bilancio.analizza(d)["avvisi"]))

    def test_rendiconto_incoerente(self):
        d = caso()
        prima = copy.deepcopy(d["esercizi"]["2026"])
        del d["esercizi"]["2026"]["rendiconto"]["cassa_iniziale"]
        d["esercizi"]["2025"] = prima  # stessa cassa a inizio anno: la variazione dichiarata non torna
        self.assertEqual(su_file(d).returncode, 2)

    def test_patrimonio_negativo(self):
        d = caso()
        s = d["esercizi"]["2026"]["stato_patrimoniale"]
        s["patrimonio_netto"], s["debiti_banche"] = -1000, 15300
        e = bilancio.analizza(d)
        self.assertIsNone(e["risultati"]["2026"]["roe"])
        self.assertTrue(any("ROE" in a for a in e["avvisi"]))


class Excel(unittest.TestCase):
    def crea(self, cartella, righe):
        ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
        f = Path(cartella) / "a.xlsx"
        tag = lambda x: f"<v>{x}</v>" if isinstance(x, int) else f"<f>{x}</f>"
        corpo = "".join(f'<row r="{n}"><c r="B{n}">{tag(b)}</c><c r="D{n}">{tag(d)}</c></row>'
                        for n, (b, d) in enumerate(righe, 1))
        with zipfile.ZipFile(f, "w") as z:
            z.writestr("xl/workbook.xml", f'<workbook {ns} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="F" sheetId="1" r:id="r1"/></sheets></workbook>')
            z.writestr("xl/_rels/workbook.xml.rels", '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>')
            z.writestr("xl/worksheets/sheet1.xml", f"<worksheet {ns}><sheetData>{corpo}</sheetData></worksheet>")
        return str(f)

    def test_addendo_in_piu(self):
        with tempfile.TemporaryDirectory() as t:
            f = self.crea(t, [("1000+2000", "1500+2500+3500"), ("4000/B1", "5000/D1"), ("B1-B2", "D1-D2")])
            p = lancia("controlla_xlsx.py", f)
        self.assertEqual(p.returncode, 0)
        self.assertIn("modo diverso: 1", p.stdout)
        self.assertIn("D1: =1500+2500+3500", p.stdout)

    def test_colonne_degli_anni(self):
        with tempfile.TemporaryDirectory() as t:
            f = self.crea(t, [(2025, 2024), ("B1+B2+B3", "D1+D2+D3+D5"), ("B1-B2", "D1-D2"), ("1000+2000", 3000)])
            p = lancia("controlla_xlsx.py", f)
        self.assertIn("modo diverso: 2", p.stdout)
        self.assertIn("D2: =D1+D2+D3+D5", p.stdout)
        self.assertIn("D4: 3000", p.stdout)

    def test_file_non_valido(self):
        self.assertEqual(lancia("controlla_xlsx.py", str(QUI / "bilancio.py")).returncode, 1)


class Quiz(unittest.TestCase):
    def test_domande(self):
        t = (RADICE / "skills/allena-bilancio/quiz.html").read_text(encoding="utf-8")
        q = json.loads(t.split('id="domande">')[1].split("</script>")[0])
        self.assertEqual([sum(x["sessione"] == s for x in q) for s in (1, 2, 3)], [8, 4, 4])
        for x in q:
            self.assertEqual(len(set(x["risposte"])), 3)
            self.assertIn(x["corretta"], (0, 1, 2))
            self.assertTrue(x["spiegazione"])


if __name__ == "__main__":
    unittest.main()
