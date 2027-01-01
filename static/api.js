// One data layer, two homes: the Flask server (window.SERVER) or a private preview on claude.ai.
const Bad = (m, field) => Object.assign(new Error(m), { user: true, field });
const TONES = { warm: ['Warm', '3000K', '#ffc766'], natural: ['Natural', '4000K', '#ffe3b5'], white: ['White', '6500K', '#d8eaff'] };

async function http(method, url, data, onProgress) {
  if (data instanceof FormData) return new Promise((ok, no) => { // XHR: fetch has no upload progress
    const x = new XMLHttpRequest();
    x.open(method, url); x.setRequestHeader('X-Aylin', '1');
    x.upload.onprogress = e => onProgress?.(e.loaded / e.total);
    x.onerror = () => no(Bad('You seem to be offline. Please check your internet and try again.'));
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch {} x.status < 300 ? ok(d) : no(Bad(d.error || 'The upload did not finish. Please try again.')); };
    x.send(data);
  });
  let r;
  try { r = await fetch(url, { method, headers: { 'X-Aylin': '1', ...(data && { 'Content-Type': 'application/json' }) }, body: data && JSON.stringify(data) }); }
  catch { throw Bad('You seem to be offline. Please check your internet and try again.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Bad(d.error || 'Something went wrong on our side. Please try again.'), { status: r.status, field: d.field });
  return d;
}

const serverApi = {
  shop: () => http('GET', '/api/shop'),
  coupon: (code, items) => http('POST', '/api/coupon', { code, items }),
  order: o => http('POST', '/api/order', o),
  track: d => http('POST', '/api/track', d),
  review: d => http('POST', '/api/review', d),
  suggest: d => http('POST', '/api/suggest', d),
  me: () => http('GET', '/api/me'),
  join: d => http('POST', '/api/join', d),
  signin: d => http('POST', '/api/signin', d),
  signout: () => http('POST', '/api/signout', {}),
  reset: d => http('POST', '/api/reset', d),
  editMe: d => http('PUT', '/api/me', d),
  details: id => http('GET', '/api/details/' + encodeURIComponent(id)),
  resetCode: id => http('POST', `/api/admin/members/${id}/code`),
  receipt(d, file) { const f = new FormData(); f.append('no', d.no); f.append('phone', d.phone); f.append('file', file); return http('POST', '/api/receipt', f); },
  ownerOrder: d => http('POST', '/api/admin/orders', d),
  amounts: (id, d) => http('PUT', `/api/admin/orders/${id}`, d),
  pay: (id, d) => http('POST', `/api/admin/orders/${id}/pay`, d),
  unpay: (id, n) => http('DELETE', `/api/admin/orders/${id}/pay/${n}`),
  message: d => http('POST', '/api/admin/message', d),
  sale: d => http('POST', '/api/admin/sale', d),
  receiptUrl: n => '/api/admin/receipts/' + n,
  state: () => http('GET', '/api/admin/state'),
  setup: d => http('POST', '/api/admin/setup', d),
  login: d => http('POST', '/api/admin/login', d),
  logout: () => http('POST', '/api/admin/logout', {}),
  password: d => http('POST', '/api/admin/password', d),
  all: () => http('GET', '/api/admin/all'),
  save: (kind, id, d) => http('PUT', `/api/admin/${kind}/${encodeURIComponent(id)}`, d),
  del: (kind, id) => http('DELETE', `/api/admin/${kind}/${encodeURIComponent(id)}`),
  status: (id, status) => http('POST', `/api/admin/orders/${id}/status`, { status }),
  upload(file, p) { const f = new FormData(); f.append('file', file); return http('POST', '/api/admin/upload', f, p); }
};

// Without a server there is nowhere safe to check a password, so none is asked for:
// the person's name, number and saved lights stay on their own device.
const deviceMember = {
  device: true,
  read: () => { try { return JSON.parse(localStorage.getItem('aylin.member')); } catch { return null; } },
  write(m) { try { localStorage.setItem('aylin.member', JSON.stringify(m)); } catch {} return m; },
  async me() { const m = this.read(); if (!m) throw Object.assign(Bad('Please sign in to continue.'), { status: 401 }); return { ...m, orders: [] }; },
  async join(d) {
    const mail = d.login.includes('@'), login = mail ? d.login.trim().toLowerCase() : '0' + d.login.replace(/\D/g, '').replace(/^(0092|92|0)/, '');
    return this.write({ login, phone: mail ? '' : login, email: mail ? login : '', city: '', address: '', saved: [], offers: !!d.offers, name: d.name.trim() });
  },
  async signout() { try { localStorage.removeItem('aylin.member'); } catch {} },
  async editMe(d) { return this.write({ ...this.read(), ...d }); }
};

// Preview: the same rules as app.py, kept in the page's own database.
const previewApi = (() => {
  let db;
  const wait = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Bad('The shop is taking too long to load. Please refresh the page.')), ms))]);
  const ready = async () => { db ??= await wait(window.claude.use('db')); if (!db) throw Bad('Please sign in to Claude to open this preview.'); return db; };
  const list = async k => (await wait((await ready()).collection(k).get())).docs.map(d => ({ ...d.data(), id: d.id }));
  const one = async p => { const s = await wait((await ready()).doc(p).get()); return s.exists ? s.data() : null; };
  const lights = async () => (await list('products')).map(calc.fromOld);
  const shopSet = async () => { const s = await one('settings/main') || {}; return s.pays ? s : { ...s, pays: Object.keys(PAYS).map(id => ({ id, on: id === 'cod', title: '', no: '', qr: '', note: '' })) }; };
  const put = async (p, d) => { await (await ready()).doc(p).set(JSON.parse(JSON.stringify(d))); return d; };
  const phone = v => { const n = String(v || '').replace(/\D/g, '').replace(/^(0092|92|0)/, ''); if (!/^3\d{9}$/.test(n)) throw Bad('Please enter a mobile number like 0300 1234567.'); return '0' + n; };
  const lines = async items => {
    if (!items?.length) throw Bad('Your cart is empty.');
    const all = await lights();
    return items.map(i => {
      const p = all.find(p => p.id === i.id && !p.hidden);
      if (!p) throw Bad('One of the lights in your cart is no longer available. Please remove it to continue.');
      const { list: full, price, label, bad } = calc.build(p, i);
      if (bad) throw Bad(bad);
      if (price == null) throw Bad(`Please ask us for the price of ${p.name} on WhatsApp first.`);
      return { p, id: p.id, name: p.name, sku: p.sku || '', variant: label, tone: i.tone || '', qty: i.qty, price, list: full, cost: p.glasses?.length ? null : p.cost ?? null, img: p.media?.find(m => m.type === 'image')?.url || '' };
    });
  };
  const coupon = async (code, sub) => {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return { code: null, disc: 0 };
    const c = await one('coupons/' + code);
    if (!c?.active) throw Bad('This discount code is not valid. Please check the spelling and try again.');
    if (sub < c.min) throw Bad(`This code works on orders of ${rs(c.min)} or more.`);
    return { code, disc: Math.min(sub, c.type === 'percent' ? Math.floor(sub * c.value / 100) : c.value) };
  };
  const info = async o => { const p = (await shopSet()).pays.find(p => p.id === o.pay); return { name: PAYS[o.pay], ...(p && o.pay !== 'cod' && { title: p.title, no: p.no, qr: p.qr, note: p.note }) }; };
  const sum = l => l.reduce((a, i) => a + i.price * i.qty, 0);
  const setStock = async (id, by) => { const p = await one('products/' + id); if (p && p.stock != null) await put('products/' + id, { ...p, stock: Math.max(0, p.stock + by) }); };
  return {
    ...deviceMember,
    preview: true,
    async join(d) { const m = await deviceMember.join.call(this, d), id = m.login.replace(/[^a-z0-9]/g, '-'), old = await one('members/' + id); await put('members/' + id, { log: [], at: Date.now(), ...old, name: m.name, login: m.login, phone: m.phone, email: m.email, offers: m.offers, city: '', address: '' }); return m; },
    async resetCode() { throw Bad('Reset codes work on the live server, not in this preview.'); },
    async details(id) { const p = (await lights()).find(p => p.id === id); return { specs: p?.specs || [], sku: p?.sku || '' }; },
    async shop() {
      const [c, p, s, sl, rl, rv] = await Promise.all([list('categories'), lights(), shopSet(), list('slides'), list('reels'), list('reviews').catch(() => [])]);
      const cats = c.filter(c => !c.hidden);
      return { settings: { ...s, pays: s.pays.filter(p => p.on).map(p => ({ id: p.id, name: PAYS[p.id] })) }, categories: cats, products: p.filter(p => !p.hidden && cats.some(c => c.id === p.cat)).map(({ specs, sku, cost, ...p }) => ({ ...p, more: !!(specs?.length || sku) })), slides: sl.filter(x => !x.hidden), reels: rl.filter(x => !x.hidden), reviews: rv.filter(r => r.status === 'shown').map(({ order, phone, ...r }) => ({ ...r, buyer: !!order })) };
    },
    coupon: async (code, items) => coupon(code, sum(await lines(items))),
    async order(d, owner) {
      if (!d.name?.trim()) throw Bad('Please enter the name.', 'name');
      const s = await shopSet(), ph = phone(d.phone), l = await lines(d.items), need = {}; l.forEach(i => need[i.id] = (need[i.id] || 0) + i.qty);
      for (const { p } of l) if (p.stock != null && p.stock < need[p.id]) throw Bad(p.stock < 1 ? `${p.name} is sold out at the moment.` : `Only ${p.stock} left of ${p.name}. Please lower the quantity.`);
      const sub = sum(l), { code, disc } = owner ? { code: null, disc: 0 } : await coupon(d.coupon, sub), extra = owner ? +d.extra || 0 : 0;
      if (extra > sub) throw Bad('The discount is more than the order.', 'extra');
      const fee = owner ? (d.fee === '' || d.fee == null ? null : +d.fee) : s.freeOver != null && sub - disc >= s.freeOver ? 0 : s.deliveryFee ?? null, paid = owner ? +d.paid || 0 : 0;
      const n = Math.max(1000, ...(await list('orders')).map(o => o.n || 0)) + 1, at = Date.now(), st = owner ? 'confirmed' : 'new', t = k => (d[k] || '').trim();
      const o = calc.total({ id: 'AL-' + n, n, name: t('name'), phone: ph, email: t('email'), city: t('city'), address: t('address'), note: t('note'), pay: d.pay, items: l.map(({ p, ...i }) => i), coupon: code, disc, extra, fee, status: st, at, log: [[st, at]], payments: paid ? [{ amount: paid, way: d.pay, note: '', at }] : [], receipts: [] });
      if (o.due < 0) throw Bad(`The amount received is more than the total of ${rs(o.total)}.`, 'paid');
      await put('orders/' + o.id, o);
      for (const id in need) await setStock(id, -need[id]);
      const c = await one('customers/' + ph) || { notes: '', offers: false, log: [], at };
      await put('customers/' + ph, { ...c, name: o.name, email: o.email || c.email || '', city: o.city || c.city || '', address: o.address || c.address || '', offers: c.offers || !!d.offers });
      return { ...o, payInfo: await info(o) };
    },
    ownerOrder(d) { return this.order(d, true); },
    async amounts(id, d) { const o = { ...await one('orders/' + id), fee: d.fee === '' || d.fee == null ? null : +d.fee, extra: +d.extra || 0 }; if (o.extra > o.sub - o.disc) throw Bad('The discount is more than the order.', 'extra'); return put('orders/' + id, calc.total(o)); },
    async pay(id, d) { const o = calc.total({ ...await one('orders/' + id) }), a = +d.amount; if (a > o.due) throw Bad(`Only ${rs(Math.max(0, o.due))} is left to pay on this order.`, 'amount'); return put('orders/' + id, calc.total({ ...o, payments: [...(o.payments || []), { amount: a, way: d.way, note: d.note || '', at: Date.now() }] })); },
    async unpay(id, n) { const o = await one('orders/' + id); return put('orders/' + id, calc.total({ ...o, payments: o.payments.filter((_, i) => i !== n) })); },
    async suggest(d) { await put('suggestions/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { name: d.name || '', phone: d.phone ? phone(d.phone) : '', text: d.text.trim(), status: 'new', at: Date.now() }); },
    async receipt(d, file) { const o = await one('orders/AL-' + String(d.no).replace(/\D/g, '')); const r = await this.upload(file); await put('orders/' + o.id, { ...o, receipts: [...(o.receipts || []), r.url] }); },
    receiptUrl: u => u,
    async sale({ pct, cat }) { let n = 0; for (const { id, ...p } of await lights()) if ((!cat || p.cat === cat) && (p.price != null || p.variants?.some(v => v.price != null))) { await put('products/' + id, { ...p, disc: +pct, discType: 'percent' }); n++; } return { changed: n, products: await lights() }; },
    async message(d) {
      const K = d.who === 'members' ? 'members' : 'customers'; let to = d.to; const all = await list(K); if (to.length > 1) to = to.filter(i => all.find(c => c.id === i)?.offers);
      if (d.way === 'email' && !d.opened) throw Bad('Email works on the live server, not in this preview.');
      for (const c of all.filter(c => to.includes(c.id))) { const { id, ...x } = c; await put(K + '/' + id, { ...x, log: [...(x.log || []), { way: d.way, text: d.text.slice(0, 300), at: Date.now() }].slice(-30) }); }
      return { sent: to.length, customers: await list('customers'), members: await list('members') };
    },
    async track(d) {
      const ph = phone(d.phone), o = await one('orders/AL-' + (String(d.no).replace(/\D/g, '') || 0));
      if (!o || o.phone !== ph) throw Bad('We could not find an order with these details. Please check the order number and mobile number.', 'no');
      return { ...calc.total({ ...o }), payInfo: await info(o) };
    },
    async review(d) {
      const ph = phone(d.phone), no = String(d.no || '').replace(/\D/g, ''), o = no && await one('orders/AL-' + no);
      if (no && (!o || o.phone !== ph || o.status === 'cancelled' || (d.product !== 'shop' && !o.items.some(i => i.id === d.product)))) throw Bad('We could not find that order. Please check the number, or leave it empty.', 'no');
      await put(`reviews/${o ? o.id + '-' + d.product : 'r-' + Date.now().toString(36)}`, { product: d.product, order: o ? o.id : '', phone: ph, name: d.name.trim().split(/\s+/)[0], stars: d.stars, text: d.text.trim(), status: 'new', at: Date.now() });
    },
    state: async () => ({ signedIn: true }),
    async all() {
      const K = ['categories', 'coupons', 'orders', 'slides', 'reels', 'reviews', 'customers', 'suggestions', 'members'], [settings, products, ...l] = await Promise.all([shopSet(), lights(), ...K.map(list)]), D = { settings, products, mailOn: false };
      K.forEach((k, i) => D[k] = l[i]); D.orders = D.orders.map(o => calc.total({ payments: [], receipts: [], extra: 0, ...o })).sort((a, b) => b.at - a.at);
      return D;
    },
    async save(kind, id, d) {
      if (kind === 'settings') return put('settings/main', { ...(await one('settings/main')), ...d });
      const { id: _, stockWas, ...x } = d;
      if (kind === 'products' && x.sku && (await list('products')).some(p => p.id !== id && (p.sku || '').toLowerCase() === x.sku.toLowerCase())) throw Bad('Another light already uses this code. Please choose a different one.', 'sku');
      if (kind === 'products' && stockWas != null && x.stock != null) { const now = await one('products/' + id); if (now?.stock != null) x.stock = Math.max(0, now.stock + x.stock - stockWas); }
      await put(`${kind}/${id}`, x); return { ...x, id };
    },
    async del(kind, id) {
      if (kind === 'categories' && (await list('products')).some(p => p.cat === id)) throw Bad('Please move or delete the lights in this category first.');
      await (await ready()).doc(`${kind}/${id}`).delete();
    },
    async status(id, status) {
      const o = { ...await one('orders/' + id) }, sign = (status === 'cancelled') - (o.status === 'cancelled');
      if (sign) for (const i of o.items) await setStock(i.id, sign * i.qty);
      return put('orders/' + id, { ...o, status, log: [...o.log, [status, Date.now()]] });
    },
    async upload(file, p) {
      const a = await wait(window.claude.use('assets')); if (!a) throw Bad('Only the shop owner can upload here.');
      p?.(.4); const r = await a.upload(file); p?.(1);
      return { url: '/_blob/' + r.id, type: file.type.startsWith('video') ? 'video' : 'image' };
    }
  };
})();
// Static copy (GitHub Pages): the shop is read from the page, and an order travels to the owner by WhatsApp.
const staticApi = {
  ...deviceMember,
  still: true,
  async details(id) { this.all ??= await http('GET', 'static/details.json'); return this.all[id] || { specs: [], sku: '' }; },
  shop: async () => window.DATA,
  coupon: async () => { throw Bad('Please send your code with the order on WhatsApp.'); },
};
// Static copy with a Google Sheet behind it (google/Code.gs): orders, accounts and the admin all work, with no server to rent.
const sheetApi = (() => {
  const key = { get: () => { try { return localStorage.getItem('aylin.admin') || ''; } catch { return ''; } }, set(t) { try { t ? localStorage.setItem('aylin.admin', t) : localStorage.removeItem('aylin.admin'); } catch {} } };
  async function call(fn, ...args) {
    // The test site shows the real lights, but nothing done there may reach the real shop.
    if (window.TEST && !['shop', 'details', 'coupon', 'state'].includes(fn)) throw Bad('This is the test site, so nothing is saved here. Please use aylinlights.pk.');
    let d;
    // Sent as plain text on purpose: Google's web apps do not answer the extra request a browser makes for JSON.
    try { const r = await fetch(window.SHEET, { method: 'POST', body: JSON.stringify({ fn, args, token: key.get() }) }); d = await r.json(); }
    catch { throw Bad(navigator.onLine === false ? 'You seem to be offline. Please check your internet and try again.' : 'The shop is not answering right now. Please try again in a moment.'); }
    if (d.error) { if (d.status === 401) key.set(''); throw Object.assign(Bad(d.error, d.field || undefined), { status: d.status }); }
    return d.ok;
  }
  const own = {}; for (const fn of ['shop', 'details', 'coupon', 'order', 'track', 'review', 'suggest', 'all', 'save', 'del', 'ownerOrder', 'amounts', 'pay', 'unpay', 'status', 'sale', 'message', 'contacts', 'state', 'billLogin']) own[fn] = (...a) => call(fn, ...a);
  return {
    ...deviceMember, ...own, sheet: true,
    async join(d) { await call('join', d); return deviceMember.join.call(this, d); },
    async google(d) { const m = await call('google', d); return this.write({ login: m.email, phone: m.phone, email: m.email, city: '', address: '', saved: [], offers: !!d.offers, name: m.name }); },
    setup: async d => key.set((await call('setup', d)).token),
    login: async d => key.set((await call('login', d)).token),
    password: async d => { const r = await call('password', d); if (r.token) key.set(r.token); return r; },
    async logout() { await call('logout').catch(() => {}); key.set(''); },
    receiptUrl: u => u,
    async upload(file, p) {
      p?.(.3);
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => no(Bad('This file could not be read. Please choose it again.')); r.readAsDataURL(file); });
      p?.(.6); const r = await call('upload', { type: file.type, data }); p?.(1); return r;
    }
  };
})();
const api = window.STATIC ? (window.SHEET ? sheetApi : staticApi) : window.SERVER ? serverApi : previewApi;
const rs = n => 'Rs ' + Number(n || 0).toLocaleString('en-PK');
