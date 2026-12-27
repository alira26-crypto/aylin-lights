// All price maths for the browser. money.py holds the same rules; the server always has the last word.
const PAYS = { cod: 'Cash on delivery', jazzcash: 'JazzCash', easypaisa: 'Easypaisa', raast: 'Raast', bank: 'Bank transfer' };
const calc = {
  final(p, base) { return base == null || !p.disc ? base ?? null : p.discType === 'fixed' ? Math.max(1, base - p.disc) : Math.floor((base * (100 - p.disc) + 50) / 100); },
  base: (p, v) => v?.price ?? p.price ?? null,
  price(p, v) { const list = calc.base(p, v); return { list, price: calc.final(p, list) }; },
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
