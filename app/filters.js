// Search, filtering and sorting. State can be preset from the URL (?q=&cat=&store=&verdict=&min=&sort=)
// so a shared link opens on the same view.

import { discountPct } from './cards.js';

export const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function readState() {
  const p = new URLSearchParams(location.search);
  return {
    q: (p.get('q') ?? '').trim(),
    cat: p.get('cat') ?? 'all',
    store: p.get('store') ?? 'all',
    verdict: p.get('verdict') ?? 'all',
    min: Number(p.get('min') ?? 0) || 0,
    sort: p.get('sort') ?? 'best',
  };
}

export function matches(d, s) {
  if (s.cat !== 'all' && d.cat !== s.cat) return false;
  if (s.store !== 'all' && d.store !== s.store && !(d.stores ?? []).some((x) => x.store === s.store)) return false;
  if (s.verdict !== 'all' && d.verdict !== s.verdict) return false;
  if (discountPct(d) < s.min) return false;
  if (s.q) {
    const hay = `${d.name} ${d.cat} ${d.store} ${d.source}`.toLowerCase();
    if (!hay.includes(s.q.toLowerCase())) return false;
  }
  return true;
}

export function sortDeals(list, sort) {
  const by = {
    best: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a) || a.price - b.price,
    discount: (a, b) => discountPct(b) - discountPct(a) || a.price - b.price,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return [...list].sort(by[sort] ?? by.best);
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.cat))].sort();
}

export function storesOf(deals) {
  const set = new Set();
  for (const d of deals) {
    set.add(d.store);
    for (const s of d.stores ?? []) set.add(s.store);
  }
  return [...set].sort();
}
