export function normalizeSearch(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
export function matchesSearch(query, ...values) {
  const q = normalizeSearch(query);
  if (!q) return true;
  return values.some(value => normalizeSearch(value).includes(q));
}
