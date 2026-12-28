export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

/** 12500000 → "12,5 jt". Untuk label sumbu grafik. */
export function formatCompact(value: number) {
  return new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatWeight(gram: number) {
  return gram >= 1000 ? `${(gram / 1000).toLocaleString("id-ID")} kg` : `${gram.toLocaleString("id-ID")} g`;
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
}

/** "Bandung" (type "Kota") → "Kota Bandung"; "Kota Tangerang" tetap. */
export function formatCityName(city: { name: string; type: string }) {
  return city.name.startsWith(city.type) ? city.name : `${city.type} ${city.name}`;
}

const JAKARTA = "Asia/Jakarta";

/** ISO → nilai `<input type="datetime-local">` dalam WIB, mis. "2026-12-31T23:59". */
export function toJakartaInput(iso: string) {
  // Locale sv-SE memberi format "YYYY-MM-DD HH:mm:ss".
  return new Date(iso).toLocaleString("sv-SE", { timeZone: JAKARTA, hour12: false }).replace(" ", "T").slice(0, 16);
}

/** Nilai `datetime-local` (dianggap WIB) → ISO 8601 berzona waktu, format yang diterima backend. */
export function fromJakartaInput(local: string) {
  return `${local}:00+07:00`;
}

/** "1 Des 2026, 00.00 – 31 Des 2026, 23.59" (WIB). */
export function formatDateRange(startIso: string, endIso: string) {
  return `${formatDateTime(startIso)} – ${formatDateTime(endIso)}`;
}
