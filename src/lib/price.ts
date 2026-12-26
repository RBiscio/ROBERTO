// Accetta "5,90", "5.90", "1.234,50" e "€ 5,90". Restituisce null per i valori
// negativi, non numerici o ambigui come "1.234", così un prezzo non viene mai indovinato.
export function parsePrice(value: unknown): number | null {
  const text = String(value ?? "").replace(/[€\s]/g, "");
  if (/^\d+([.,]\d{1,2})?$/.test(text)) return Number(text.replace(",", "."));
  if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(text)) {
    return Number(text.replace(/\./g, "").replace(",", "."));
  }
  return null;
}
