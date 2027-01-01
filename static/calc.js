// All price maths for the browser. money.py holds the same rules; the server always has the last word.
const PAYS = { cod: 'Cash on delivery', jazzcash: 'JazzCash', easypaisa: 'Easypaisa', raast: 'Raast', bank: 'Bank transfer' };
const calc = {
  final(p, base) { return base == null || !p.disc ? base ?? null : p.discType === 'fixed' ? Math.max(1, base - p.disc) : Math.floor((base * (100 - p.disc) + 50) / 100); },
  base: (p, v) => v?.price ?? p.price ?? null,
  price(p, v) { const list = calc.base(p, v); return { list, price: calc.final(p, list) }; },
  // One piece as the customer built it: a size, plus how many of each glass (parts = {name: count}).
  // Size price and glass prices add up, then the light's discount comes off.
  build(p, i = {}) {
    const v = p.variants?.length ? p.variants.find(v => v.n === i.variant) : null, G = p.glasses || [], got = G.map(g => [g, Math.floor(+i.parts?.[g.n]) || 0]).filter(x => x[1] > 0), n = got.reduce((a, x) => a + x[1], 0), lim = calc.limits(p);
    const label = [v?.n, ...got.map(([g, c]) => `${c} x ${g.n}`)].filter(Boolean).join(', ');
    let bad = '';
    if (p.variants?.length && !v) bad = `Please choose a ${(p.optName || 'size').toLowerCase()} for ${p.name}.`;
    else if (G.length && (Object.entries(i.parts || {}).some(([k, c]) => c > 0 && !G.some(g => g.n === k)) || !n)) bad = `Please choose the glasses for ${p.name}.`;
    else if (G.length && (n < lim[0] || n > lim[1])) bad = n < lim[0] ? `${p.name} needs at least ${lim[0]} glasses.` : `${p.name} can have ${lim[1]} glasses at most.`;
    let list = calc.base(p, v); for (const [g, c] of got) list = list == null || g.price == null ? null : list + g.price * c;
    return { list, price: calc.final(p, list), label, n, bad };
  },
  limits: p => [p.glassMin || 1, p.glassMax || 99],
  // What the page shows first: one of every glass, as far as the limits allow.
  firstParts(p) { const G = p.glasses || [], [a, b] = calc.limits(p), o = {}; if (!G.length) return undefined; for (let k = 0; k < Math.min(b, Math.max(a, G.length)); k++) { const n = G[k % G.length].n; o[n] = (o[n] || 0) + 1; } return o; },
  // Every size with its lowest price: the fewest glasses, all of the cheapest kind.
  lowest(p) {
    const G = (p.glasses || []).filter(g => g.price != null), g = G.length ? Math.min(...G.map(g => g.price)) * calc.limits(p)[0] : 0;
    return (p.variants?.length ? p.variants : [null]).map(v => { const b = calc.base(p, v), list = b == null || (p.glasses?.length && !G.length) ? null : b + g; return { n: v?.n, list, price: calc.final(p, list) }; });
  },
  total(o) {
    o.sub = o.items.reduce((a, i) => a + i.price * i.qty, 0);
    o.saved = o.items.reduce((a, i) => a + ((i.list ?? i.price) - i.price) * i.qty, 0);
    o.total = Math.max(0, o.sub - (o.disc || 0) - (o.extra || 0)) + (o.fee || 0);
    o.paid = (o.payments || []).reduce((a, p) => a + p.amount, 0);
    o.due = o.total - o.paid; return o;
  },
  // Older records kept a sale price and an old price: same result, new form.
  fromOld(p) {
    if (!('was' in p) && 'disc' in p) return p;
    const { was, ...x } = p, gap = was && x.price != null && was > x.price ? was - x.price : 0;
    return { ...x, disc: gap || x.disc || 0, discType: gap ? 'fixed' : x.discType || 'percent', cost: x.cost ?? null, price: gap ? was : x.price, variants: (x.variants || []).map(v => gap && v.price != null ? { ...v, price: v.price + gap } : v) };
  }
};
