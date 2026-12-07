export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function formatWeight(gram: number) {
  return gram >= 1000 ? `${(gram / 1000).toLocaleString("id-ID")} kg` : `${gram.toLocaleString("id-ID")} g`;
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
}
