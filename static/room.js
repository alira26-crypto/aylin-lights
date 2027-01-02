// "Try lights in your room": a drawn room in the customer's own size, or a photo of the room, with our lights in it,
// and a plan of how many lights fit on the ceiling and the walls. Everything stays on the customer's device.
window.Planner = (() => {
  // [file in static/room, where it goes, name, catalog number, page, picture width, height]
  const LIGHTS = [
  ["globe-chandelier","hang","Black and Gold Globe Chandelier","","p:black-gold-globe-chandelier",482,529],
  ["palace-crystal","hang","Palace Crystal Chandelier","","p:palace-crystal-chandelier",511,620],
  ["wave-glass","hang","Wave Glass Pendant","","p:wave-glass-pendant",560,202],
  ["bubble-crystal-ring-chandelier-na-18","hang","Bubble Crystal Ring Chandelier","Chandelier NA-18","d:crystal-chandeliers",560,522],
  ["royal-pyramid-crystal-chandelier-na-01","hang","Royal Pyramid Crystal Chandelier","Chandelier NA-01","d:crystal-chandeliers",499,620],
  ["classic-candle-chandelier-na-04","hang","Classic Candle Chandelier","Chandelier NA-04","d:candle-chandeliers",559,620],
  ["crystal-three-ring-chandelier-na-33","hang","Crystal Three-Ring Chandelier","Chandelier NA-33","d:ring-chandeliers",560,580],
  ["glass-globe-ring-chandelier-na-23","hang","Glass Globe Ring Chandelier","Chandelier NA-23","d:globe-chandeliers",560,620],
  ["black-pearl-chandelier-16-lights-na-02","hang","Black Pearl Chandelier, 16 Lights","Chandelier NA-02","d:candle-chandeliers",466,620],
  ["black-pearl-chandelier-8-lights-na-03","hang","Black Pearl Chandelier, 8 Lights","Chandelier NA-03","d:candle-chandeliers",560,605],
  ["two-tier-candle-chandelier-al-05","hang","Two-Tier Candle Chandelier","Chandelier AL-05","d:candle-chandeliers",560,618],
  ["cup-shade-chandelier-na-35","hang","Cup Shade Chandelier","Chandelier NA-35","d:modern-chandeliers",549,347],
  ["dome-shade-chandelier-al-20","hang","Dome Shade Chandelier","Chandelier AL-20","d:modern-chandeliers",560,331],
  ["two-tier-bubble-crystal-chandelier-na-19","hang","Two-Tier Bubble Crystal Chandelier","Chandelier NA-19","d:crystal-chandeliers",560,594],
  ["bubble-crystal-single-ring-na-20","hang","Bubble Crystal Single Ring","Chandelier NA-20","d:crystal-chandeliers",560,575],
  ["classic-crystal-chandelier-al-01","hang","Classic Crystal Chandelier","Chandelier AL-01","d:crystal-chandeliers",429,384],
  ["three-ring-pendant-key-pattern-al-28","hang","Three-Ring Pendant, Key Pattern","Chandelier AL-28","d:ring-chandeliers",447,620],
  ["glass-block-ring-chandelier-al-32","hang","Glass Block Ring Chandelier","Chandelier AL-32","d:ring-chandeliers",446,620],
  ["twisted-ribbon-pendant-al-35","hang","Twisted Ribbon Pendant","Chandelier AL-35","d:ring-chandeliers",560,579],
  ["slim-ring-pendant-al-36","hang","Slim Ring Pendant","Chandelier AL-36","d:ring-chandeliers",408,620],
  ["linear-stick-chandelier-al-21","hang","Linear Stick Chandelier","Chandelier AL-21","d:dining-table-lights",452,620],
  ["bubble-crystal-oval-chandelier-na-17","hang","Bubble Crystal Oval Chandelier","Chandelier NA-17","d:crystal-chandeliers",560,197],
  ["long-tiered-crystal-chandelier-al-03","hang","Long Tiered Crystal Chandelier","Chandelier AL-03","d:staircase-chandeliers",182,620],
  ["firefly-globe-pendant-smoke-na-48","hang","Firefly Globe Pendant, Smoke","Chandelier NA-48","d:hanging-lights",247,620],
  ["golden-sunray-pendant-na-58","hang","Golden Sunray Pendant","Chandelier NA-58","d:hanging-lights",560,414],
  ["alabaster-pebble-pendant-na-50","hang","Alabaster Pebble Pendant","Chandelier NA-50","d:hanging-lights",300,620],
  ["opal-dome-pendant-5-lights-na-61","hang","Opal Dome Pendant, 5 Lights","Chandelier NA-61","d:hanging-lights",488,620],
  ["amber-glass-pendant-3-lights-na-56","hang","Amber Glass Pendant, 3 Lights","Chandelier NA-56","d:hanging-lights",344,620],
  ["smoke-drop-pendant-3-lights-na-57","hang","Smoke Drop Pendant, 3 Lights","Chandelier NA-57","d:hanging-lights",285,620],
  ["scroll-arm-wall-lantern-al-42w","wall","Scroll Arm Wall Lantern","Wall Light AL-42","d:outdoor-wall-lights",366,619],
  ["wave-wall-light-al-05w","wall","Wave Wall Light","Wall Light AL-05","d:bedroom-wall-lights",88,620],
  ["hand-globe-wall-light-black-al-34w","wall","Hand Globe Wall Light, Black","Wall Light AL-34","d:bedroom-wall-lights",560,620],
  ["glass-disc-wall-light-al-03w","wall","Glass Disc Wall Light","Wall Light AL-03","d:bedroom-wall-lights",300,620],
  ["twisted-bar-wall-light-al-09w","wall","Twisted Bar Wall Light","Wall Light AL-09","d:bedroom-wall-lights",132,620],
  ["globe-glass-wall-sconce-al-21w","wall","Globe Glass Wall Sconce","Wall Light AL-21","d:decorative-wall-lights",226,620],
  ["pleated-shade-wall-sconce-al-22w","wall","Pleated Shade Wall Sconce","Wall Light AL-22","d:decorative-wall-lights",328,620],
  ["eclipse-disc-wall-light-al-07w","wall","Eclipse Disc Wall Light","Wall Light AL-07","d:decorative-wall-lights",135,292],
  ["marble-bowl-wall-light-al-25w","wall","Marble Bowl Wall Light","Wall Light AL-25","d:decorative-wall-lights",360,620],
  ["feather-wall-light-al-32w","wall","Feather Wall Light","Wall Light AL-32","d:decorative-wall-lights",196,620],
  ["crystal-edge-wall-light-na-01w","wall","Crystal Edge Wall Light","Wall Light NA-01","d:bedroom-wall-lights",105,620],
  ["crystal-fringe-vanity-al-04v","mirror","Crystal Fringe Vanity","Vanity Light AL-04","d:mirror-lights",560,172],
  ["glow-base-crystal-vanity-al-03v","mirror","Glow Base Crystal Vanity","Vanity Light AL-03","d:mirror-lights",560,144],
  ["crystal-ball-mirror-light-al-08v","mirror","Crystal Ball Mirror Light","Vanity Light AL-08","d:mirror-lights",560,158]
  ].map(([id, kind, name, code, to, w, hh]) => ({ id, kind, name, code, to, r: w / hh }));
  const L = id => LIGHTS.find(x => x.id === id);
  const TYPES = { drawing: ['Drawing room or lounge', 150, 14, 16, 10], bedroom: ['Bedroom', 120, 12, 14, 10], dining: ['Dining room', 150, 12, 14, 10], kitchen: ['Kitchen', 300, 10, 12, 10], bath: ['Bathroom', 200, 6, 8, 9], hall: ['Entrance hall', 120, 12, 14, 12], stairs: ['Stairs', 120, 10, 16, 20], shop: ['Shop or office', 400, 14, 20, 10], garage: ['Garage', 200, 18, 20, 10], garden: ['Garden', 20, 30, 30, 8], street: ['House front and street', 20, 30, 20, 14] };
  const out = () => st.type === 'garden' || st.type === 'street'; // under the sky: no ceiling, only the front wall
  const WALLS = { front: 'Front wall', left: 'Left wall', right: 'Right wall' }, HUE = { warm: [255, 200, 128], natural: [255, 230, 196], white: [214, 232, 255] };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ft = n => Math.round(n * 2) / 2;

  /* ---------- the sums. Simple rules of thumb, the same as in our guides; the shop confirms before an order. ---------- */
  function plan(type, W, D, H) {
    const lux = TYPES[type][1], m2 = W * D * .0929, lumens = Math.ceil(m2 * lux / .5 / 100) * 100; // half of the light is lost on the way to the floor and walls
    const long = Math.max(W, D), short = Math.min(W, D), two = long / short >= 1.7 && long >= 18, size = clamp(Math.round((two ? short + long / 2 : long + short) * (type === 'dining' ? .8 : 1)), 10, 72);
    const low = type === 'dining' || type === 'kitchen' ? 5.5 : 7, drop = ft(Math.max(0, H - low)), flat = drop < 2;
    const gap = clamp(H / 2, 4, 6), a = Math.max(1, Math.round(W / gap)), b = Math.max(1, Math.round(D / gap)), n = a * b, watt = [5, 7, 9, 12, 15, 18, 24].find(w => w * 90 * n >= lumens) || 24;
    const strip = 2 * (Math.max(1, W - 3) + Math.max(1, D - 3)), metres = Math.ceil(strip * .3048), load = metres * 10, need = load * 1.2, supply = [60, 100, 150, 200, 250, 300, 400].find(x => x >= need), sup = supply ? [1, supply] : [Math.ceil(need / 400), 400];
    const fits = x => Math.max(1, Math.floor(x / 6)), side = Math.floor(D / 7) + 1;
    return { front: Math.max(2, Math.floor(W / 8)), path: { side, n: side * 2, gap: ft(D / side) }, lumens, lamp: { n: two ? 2 : 1, size, drop, flat }, spots: { a, b, n, watt, gx: ft(W / a), gz: ft(D / b) }, strip: { feet: Math.round(strip), metres, load, sup }, wall: { side: fits(D), end: fits(W), high: ft(Math.min(6, H * .6)) } };
  }

  /* ---------- what is in the room ---------- */
  const st = { type: 'drawing', W: 14, D: 16, H: 10, tone: 'warm', on: true, photo: null, items: [], own: [], spots: true, strip: true, sel: null, tab: 'hang' };
  let id = 0, root, cv, x, sc = {}, lm, raf = 0, first = true;
  const list = () => st.photo ? st.own : st.items, sel = () => list().find(i => i.id === st.sel);
  const P0 = () => plan(st.type, st.W, st.D, st.H);
  // A hanging light in its best size: as wide as the room asks, and not lower than people are tall.
  function fitHang(d) { const p = P0().lamp, w = Math.min(p.size / 12, st.W * .55); return Math.max(.6, Math.min(w, Math.max(1.4, p.drop * .92) * L(d).r)); }
  const wide = d => { const l = L(d); return l.kind === 'mirror' ? Math.min(2.5, st.W * .4) : Math.min(1.7, st.H * .18) * Math.min(l.r, 1.1); };
  function hang(d, k = 0, n = 1) { const w = fitHang(d), deep = st.D > st.W, at = (k + 1) / (n + 1); return { id: ++id, d, x: deep ? st.W / 2 : st.W * at, z: type2(deep ? st.D * (n === 1 ? .56 : .45 + .35 * k) : st.D * .56), w, drop: Math.max(w / L(d).r, st.H > 12 ? P0().lamp.drop * .6 : 0) }; }
  const type2 = z => st.type === 'bedroom' ? st.D * .6 : z;
  function onWall(d, k) { const y = P0().wall.high, mirror = L(d).kind === 'mirror', spread = { bedroom: 4.1, drawing: 5.2, dining: 4.2 }[st.type] || st.W * .34, side = Math.min(spread, st.W / 2 - 1); return { id: ++id, d, wall: 'front', u: mirror ? st.W / 2 : st.W / 2 + (k % 2 ? side : -side), y: mirror ? Math.min(6.9, st.H - 1.2) : y, w: wide(d) }; }
  function start() {
    const t = st.type; st.sel = null; st.spots = t !== 'hall' && t !== 'stairs'; st.tab = out() ? 'wall' : st.tab; st.strip = ['drawing', 'bedroom', 'dining'].includes(t); st.items = [];
    const main = { drawing: 'palace-crystal', bedroom: 'globe-chandelier', dining: 'wave-glass', hall: LIGHTS[4].id, stairs: LIGHTS.find(l => l.id.startsWith('alabaster')).id }[t], n = P0().lamp.n;
    if (main) for (let k = 0; k < n; k++) st.items.push(hang(main, k, n));
    const wall = LIGHTS.find(l => l.id.startsWith('glass-disc')).id, mir = LIGHTS.find(l => l.kind === 'mirror').id;
    if (['drawing', 'bedroom'].includes(t)) st.items.push(onWall(wall, 0), onWall(wall, 1));
    if (out()) { const l = 'scroll-arm-wall-lantern-al-42w'; st.items.push(onWall(l, 0), onWall(l, 1)); }
    if (t === 'bath') st.items.push(onWall(mir, 0));
  }
  const inside = i => { if (i.wall) { const len = i.wall === 'front' ? st.W : st.D; i.u = clamp(i.u, i.w / 2, len - i.w / 2); i.y = clamp(i.y, 1.5, st.H - .6); } else { i.x = clamp(i.x, i.w / 2, st.W - i.w / 2); i.z = clamp(i.z, Math.min(1, st.D / 2), st.D - Math.min(i.w / 2, st.D / 2)); i.drop = clamp(i.drop, i.w / L(i.d).r, Math.max(i.w / L(i.d).r, st.H - 2)); } };

  /* ---------- drawing ---------- */
  const pics = {}, pic = d => { const p = pics[d]; if (p) return p; const im = new Image(), o = pics[d] = { im, ok: false }; im.onload = () => { o.ok = true; const c = o.off = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#0b0906b8'; g.fillRect(0, 0, c.width, c.height); paint(); }; im.src = `static/room/${d}.webp`; return o; };
  function view() { const { W, D, H } = st, cw = cv.width, ch = cv.height, c = Math.max(W, H) * .85, near = Math.min(cw / W, ch / H) * 1.6; sc = { c, near, cw, ch }; }
  const at = (X, Y, Z) => { const k = sc.near * sc.c / (sc.c + Z); return [sc.cw / 2 + (X - st.W / 2) * k, sc.ch / 2 - (Y - st.H * .5) * k, k]; };
  const poly = (g, p, fill) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } };
  const shade = (c, k) => `rgb(${c.map(v => Math.round(clamp(v * k, 0, 255))).join()})`;
  function box(x0, x1, y0, y1, z0, z1, c) {
    if (at(0, y1, 0)[1] > at(0, st.H / 2, 0)[1]) poly(x, [at(x0, y1, z0), at(x1, y1, z0), at(x1, y1, z1), at(x0, y1, z1)], shade(c, 1.18));
    if (x1 < st.W / 2) poly(x, [at(x1, y0, z0), at(x1, y1, z0), at(x1, y1, z1), at(x1, y0, z1)], shade(c, .72));
    if (x0 > st.W / 2) poly(x, [at(x0, y0, z0), at(x0, y1, z0), at(x0, y1, z1), at(x0, y0, z1)], shade(c, .72));
    poly(x, [at(x0, y0, z0), at(x1, y0, z0), at(x1, y1, z0), at(x0, y1, z0)], shade(c, 1));
  }
  function yard() {
    const { W, D, H } = st, n = -sc.c * .9, far = 400, road = st.type === 'street', m = W / 2, sky = x.createLinearGradient(0, 0, 0, sc.ch); sky.addColorStop(0, '#4b5f8c'); sky.addColorStop(.6, '#a9b4c9'); x.fillStyle = sky; x.fillRect(0, 0, sc.cw, sc.ch);
    poly(x, [at(-far, 0, n), at(far, 0, n), at(far, 0, D), at(-far, 0, D)], road ? '#77746e' : '#5d7f45'); poly(x, [at(m - 2.4, 0, n), at(m + 2.4, 0, n), at(m + 2.4, 0, D), at(m - 2.4, 0, D)], road ? '#a29a8c' : '#b7a88f');
    if (!road) for (const [a, r] of [[-3, 5], [W * .2, 4], [W * .84, 5], [W + 3, 4.5]]) { const c = at(a, H + 1.5, D + 1); x.fillStyle = '#3f6136'; x.beginPath(); x.ellipse(c[0], c[1], r * c[2], r * .9 * c[2], 0, 0, 7); x.fill(); }
    poly(x, [at(0, 0, D), at(W, 0, D), at(W, H, D), at(0, H, D)], road ? '#d9cdb9' : '#b9a58c'); poly(x, [at(-.3, H, D), at(W + .3, H, D), at(W + .3, H + .5, D), at(-.3, H + .5, D)], '#efe6d6');
    const g = road ? 4.2 : 2, gh = Math.min(road ? 8.5 : 7, H - .8); poly(x, [at(m - g, 0, D), at(m + g, 0, D), at(m + g, gh, D), at(m - g, gh, D)], road ? '#4a3a2c' : '#6b4d36'); x.strokeStyle = '#b08a45'; x.lineWidth = 3; x.stroke(); for (let k = -g + .6; k < g; k += .6) { const a = at(m + k, .3, D), b = at(m + k, gh - .3, D); x.lineWidth = 1.5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    if (road && H > 11) for (const a of [W * .17, W * .83]) poly(x, [at(a - 1.6, H - 4.6, D), at(a + 1.6, H - 4.6, D), at(a + 1.6, H - 1.4, D), at(a - 1.6, H - 1.4, D)], '#5f7285');
    if (!road) for (const a of [W * .12, W * .28, W * .72, W * .88]) { const c = at(a, .9, D - 2); x.fillStyle = '#4c7440'; x.beginPath(); x.ellipse(c[0], c[1], 1.7 * c[2], 1.1 * c[2], 0, 0, 7); x.fill(); }
  }
  function walls() {
    if (out()) return yard();
    const { W, D, H } = st, n = -sc.c * .9, wl = [214, 202, 184], fl = [134, 98, 66];
    poly(x, [at(0, 0, n), at(0, 0, D), at(0, H, D), at(0, H, n)], shade(wl, .86)); poly(x, [at(W, 0, n), at(W, 0, D), at(W, H, D), at(W, H, n)], shade(wl, .86));
    poly(x, [at(0, H, n), at(W, H, n), at(W, H, D), at(0, H, D)], '#e9e2d6'); poly(x, [at(0, 0, n), at(W, 0, n), at(W, 0, D), at(0, 0, D)], shade(fl, 1)); poly(x, [at(0, 0, D), at(W, 0, D), at(W, H, D), at(0, H, D)], shade(wl, 1));
    x.strokeStyle = '#00000022'; x.lineWidth = 1.5; const line = (a, b) => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    const s = W / Math.round(W / 1.1); for (let i = s; i < W - .01; i += s) line(at(i, 0, n), at(i, 0, D));
    for (let k = 0, m = Math.max(2, Math.round(W / 4.5)), g = .5, pw = (W - g) / m - g; k < m; k++) { const a = g + k * (pw + g), q = [at(a, 1.4, D), at(a + pw, 1.4, D), at(a + pw, H - 1.4, D), at(a, H - 1.4, D)]; poly(x, q); x.strokeStyle = '#0000001c'; x.lineWidth = 3; x.stroke(); }
    for (const X of [0, W]) poly(x, [at(X, 0, n), at(X, 0, D), at(X, .4, D), at(X, .4, n)], '#f1ebdf'); poly(x, [at(0, 0, D), at(W, 0, D), at(W, .4, D), at(0, .4, D)], '#f6f1e7');
    if (st.strip) { const a = 1.5, q = [at(a, H, Math.max(a, n)), at(W - a, H, a), at(W - a, H, D - a), at(a, H, D - a)]; poly(x, q, '#f3ede2'); x.strokeStyle = '#00000030'; x.lineWidth = 2; x.stroke(); }
    furniture();
  }
  function furniture() {
    const { W, D } = st, m = W / 2, t = st.type, rug = (w, a, b, c) => poly(x, [at(m - w / 2, .02, a), at(m + w / 2, .02, a), at(m + w / 2, .02, b), at(m - w / 2, .02, b)], c);
    if (t === 'drawing') { const w = Math.min(7.5, W * .62); rug(w + 1.6, D - 8.5, D - 2, '#8f7c68'); box(m - w / 2, m + w / 2, .4, 2.9, D - .9, D - .2, [74, 104, 102]); box(m - w / 2, m + w / 2, .3, 1.5, D - 3.2, D - .9, [92, 126, 122]); box(m - w / 2 - .6, m - w / 2, .3, 2.1, D - 3.3, D - .3, [82, 114, 111]); box(m + w / 2, m + w / 2 + .6, .3, 2.1, D - 3.3, D - .3, [82, 114, 111]); box(m - 1.9, m + 1.9, 1.15, 1.3, D - 6.6, D - 4.7, [74, 52, 36]); box(m - 1.7, m - 1.5, 0, 1.15, D - 6.5, D - 6.3, [150, 116, 60]); box(m + 1.5, m + 1.7, 0, 1.15, D - 6.5, D - 6.3, [150, 116, 60]); }
    if (t === 'bedroom') { const w = Math.min(3, W * .27); box(m - w - .3, m + w + .3, .3, 4, D - .5, D - .1, [110, 84, 66]); for (const s of [-1, 1]) { const c = m + s * (w + 1.4); box(c - .8, c + .8, 0, 1.8, D - 1.7, D - .2, [88, 64, 46]); } box(m - w, m + w, .2, 1.7, D - 7, D - .5, [206, 198, 188]); box(m - w, m + w, 1.7, 1.95, D - 7, D - 2.8, [92, 112, 124]); for (const s of [-1, 1]) box(m + s * w / 2 - w * .4, m + s * w / 2 + w * .4, 1.7, 2.3, D - 2.1, D - .8, [238, 232, 224]); }
    if (t === 'dining') { const w = Math.min(3.4, W * .3), z = D * .56; rug(w * 2 + 2.5, z - 3, z + 3, '#8f7c68'); for (const s of [-.6, 0, .6]) box(m + s * w - .7, m + s * w + .7, .2, 3.2, z + 2.1, z + 2.4, [112, 88, 66]); box(m - w * .55, m + w * .55, 0, 2.4, z - .4, z + .4, [70, 50, 36]); box(m - w, m + w, 2.4, 2.6, z - 1.6, z + 1.6, [104, 72, 46]); for (const s of [-.6, 0, .6]) box(m + s * w - .7, m + s * w + .7, .2, 3, z - 2.5, z - 2.2, [124, 98, 74]); }
    if (t === 'kitchen') { box(.1, W - .1, 0, 2.9, D - 2, D, [118, 96, 76]); box(0, W, 2.9, 3.05, D - 2.1, D, [60, 54, 50]); box(.1, W - .1, 5, 7.2, D - 1.1, D, [146, 122, 98]); }
    if (t === 'bath') { box(m - 1.9, m + 1.9, 1.2, 2.8, D - 1.7, D, [122, 96, 72]); box(m - 2, m + 2, 2.8, 2.95, D - 1.8, D, [232, 228, 222]); poly(x, [at(m - 1.5, 3.7, D), at(m + 1.5, 3.7, D), at(m + 1.5, 6.3, D), at(m - 1.5, 6.3, D)], '#c9d3d6'); }
    if (t === 'hall') { rug(4, D * .2, D - 1, '#8a6a56'); box(m - 2.2, m + 2.2, 2.5, 2.7, D - 1.3, D - .1, [92, 64, 42]); for (const s of [-2, 1.9]) box(m + s, m + s + .1, 0, 2.5, D - 1.2, D - 1.1, [150, 116, 60]); }
    if (t === 'stairs') { const k = Math.max(6, Math.round(Math.min(st.H * .55, 11) / .65)), z0 = D * .3, dz = (D - z0) / k; for (let j = k - 1; j >= 0; j--) box(W * .48, W - .05, 0, .65 * (j + 1), z0 + j * dz, z0 + (j + 1) * dz, [176, 158, 136]); }
    if (t === 'garage') { const w = Math.min(3, W * .3), a = Math.max(2, D - 15), z = D - 2; for (const q of [-1, 1]) box(m + q * (w - .35) - .35, m + q * (w - .35) + .35, 0, 1.3, a + .3, a + 1.4, [34, 34, 36]); box(m - w * .8, m + w * .8, 2.6, 4.5, a + 4, z - 2, [66, 80, 92]); box(m - w, m + w, .7, 2.7, a, z, [128, 44, 38]); for (const q of [-1, 1]) box(m + q * w * .7 - .4, m + q * w * .7 + .4, 1.7, 2.2, a - .02, a, [236, 230, 212]); box(.2, 1.3, 0, 6, D - 5, D - .3, [120, 104, 86]); }
    if (t === 'shop') { for (const y of [1, 3, 5]) box(.6, W - .6, y, y + .15, D - 1.3, D, [150, 118, 82]); box(m - 2.6, m + 2.6, 0, 3, D * .5, D * .5 + 1.8, [116, 88, 62]); }
  }
  // Light falls on the room as a map: dark where no light reaches, full where it does. The same map works on a photo.
  function glowMap(fn) {
    const k = .25, B = .3; lm ||= document.createElement('canvas'); lm.width = Math.round(cv.width * k); lm.height = Math.round(cv.height * k); const g = lm.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0);
    const c = HUE[st.tone], tint = a => `rgba(255,255,255,${a * B})`; g.fillStyle = '#000'; g.fillRect(0, 0, lm.width, lm.height); g.globalCompositeOperation = 'lighter'; g.scale(k, k);
    const blob = (X, Y, rx, ry, a) => { if (rx < 1 || ry < 1) return; g.save(); g.translate(X, Y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, tint(a)); q.addColorStop(.25, tint(a * .76)); q.addColorStop(.5, tint(a * .36)); q.addColorStop(.75, tint(a * .1)); q.addColorStop(1, tint(0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    if (st.on) fn(blob, a => { g.fillStyle = tint(a); g.fillRect(0, 0, cv.width, cv.height); }, g, tint);
    // Many lights together grow bright slowly and stay the right colour, as the eye sees it.
    const px = g.getImageData(0, 0, lm.width, lm.height), d = px.data, dim = st.photo ? [.34, .34, .39] : [.17, .17, .215], map = []; for (let v = 0; v < 256; v++) { const e = 1 - Math.exp(-2.4 * v / 255 / B), w = e * e * .6; map.push([0, 1, 2].map(n => Math.min(255, 255 * (dim[n] + (1 - dim[n]) * e * (c[n] / 255 * (1 - w) + w))))); }
    for (let n = 0; n < d.length; n += 4) { const m = map[d[n]]; d[n] = m[0]; d[n + 1] = m[1]; d[n + 2] = m[2]; } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(px, 0, 0);
    x.save(); x.imageSmoothingQuality = 'high'; x.globalCompositeOperation = 'multiply'; x.drawImage(lm, 0, 0, cv.width, cv.height); x.restore();
  }
  const halo = (X, Y, r, a) => { const c = HUE[st.tone], q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${c.join()},${a})`); q.addColorStop(1, `rgba(${c.join()},0)`); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = q; x.fillRect(X - r, Y - r, 2 * r, 2 * r); x.restore(); };
  const spotsAt = () => { const { a, b } = P0().spots, o = []; if (out()) { const q = P0().path; for (let j = q.side - 1; j >= 0; j--) for (const X of [st.W / 2 - 3.2, st.W / 2 + 3.2]) o.push([X, (j + .5) * st.D / q.side]); return o; } for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) o.push([(i + .5) * st.W / a, (j + .5) * st.D / b]); return o; };
  const wallAt = (i, du = 0, dy = 0) => i.wall === 'front' ? at(i.u + du, i.y + dy, st.D) : i.wall === 'left' ? at(0, i.y + dy, i.u + du) : at(st.W, i.y + dy, st.D - i.u - du);
  function frameOf(i) { // four corners of a light on the screen: top left, top right, bottom left
    if (st.photo) { const w = i.s * cv.width, hh = w / (i.d === 'spot' ? 1 : L(i.d).r), X = i.px * cv.width, Y = i.py * cv.height; return [[X - w / 2, Y - hh / 2], [X + w / 2, Y - hh / 2], [X - w / 2, Y + hh / 2]]; }
    const hh = i.w / L(i.d).r; if (i.wall) return [wallAt(i, -i.w / 2, hh / 2), wallAt(i, i.w / 2, hh / 2), wallAt(i, -i.w / 2, -hh / 2)];
    const y = st.H - i.drop, a = at(i.x, y + hh, i.z), w = i.w * a[2]; return [[a[0] - w / 2, a[1]], [a[0] + w / 2, a[1]], [a[0] - w / 2, a[1] + hh * a[2]]];
  }
  const mid = q => [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2, Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1])];
  function fixture(i) {
    const q = frameOf(i), m = mid(q);
    if (i.d === 'spot') { const r = m[2] / 2; x.fillStyle = '#2b251c'; x.beginPath(); x.ellipse(m[0], m[1], r, r * .5, 0, 0, 7); x.fill(); x.fillStyle = st.on ? '#fffaf0' : '#8d8577'; x.beginPath(); x.ellipse(m[0], m[1], r * .72, r * .34, 0, 0, 7); x.fill(); if (st.on) halo(m[0], m[1], r * 4, .5); }
    else {
      const p = pic(i.d); if (!p.ok) return; if (!st.photo && !i.wall) { const c = at(i.x, st.H, i.z); if (c[1] < q[0][1] - 1) { x.strokeStyle = '#3a2f1a'; x.lineWidth = Math.max(1.5, c[2] * .05); x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(m[0], q[0][1] + 2); x.stroke(); } }
      const im = st.on ? p.im : p.off; x.save(); x.transform((q[1][0] - q[0][0]) / im.width, (q[1][1] - q[0][1]) / im.width, (q[2][0] - q[0][0]) / im.height, (q[2][1] - q[0][1]) / im.height, q[0][0], q[0][1]); x.drawImage(im, 0, 0); x.restore();
      if (st.on) halo(m[0], m[1], Math.max(m[2], m[3]) * (L(i.d).kind === 'hang' ? .9 : 1.1), .2);
    }
    if (i.id === st.sel && !sc.clean) { const a = q[0], b = q[1], c = q[2], d = [b[0] + c[0] - a[0], b[1] + c[1] - a[1]]; poly(x, [a, b, d, c]); x.strokeStyle = '#ffdf94'; x.lineWidth = 3; x.setLineDash([10, 7]); x.stroke(); x.setLineDash([]); }
  }
  function paint() {
    if (!cv?.isConnected) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(render);
  }
  function render() {
    x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
    if (st.photo) {
      x.drawImage(st.photo, 0, 0, cv.width, cv.height); const U = cv.width;
      if (st.own.length) glowMap((blob, wash) => { wash(Math.min(.3, st.own.length * .09)); for (const i of st.own) { const m = mid(frameOf(i)); if (i.d === 'spot') { blob(m[0], m[1], U * .1, U * .05, .5); blob(m[0], m[1] + U * .18, U * .13, U * .2, .42); } else if (L(i.d).kind === 'hang') { blob(m[0], m[1], U * .5, U * .46, .75); blob(m[0], m[1] - m[3] * .6, U * .3, U * .1, .3); } else { blob(m[0], m[1] - m[3] * .5, m[2] * 1.2 + U * .05, U * .17, .6); blob(m[0], m[1] + m[3] * .5, m[2] * 1.2 + U * .05, U * .17, .6); } } });
      st.own.forEach(fixture); return;
    }
    view(); walls(); const { W, D, H } = st, all = spotsAt();
    glowMap((blob, wash, g, tint) => {
      const lamps = st.items.filter(i => !i.wall), wl = st.items.filter(i => i.wall);
      const pool = (X, Z, r, a) => { const p = at(X, 0, Z), e = at(X, 0, Math.max(-sc.c * .6, Z - r)), f = at(X, 0, Z + r); blob(p[0], (e[1] + f[1]) / 2, r * p[2], Math.abs(e[1] - f[1]) / 2, a); };
      if (out()) { wash(.05 + Math.min(.12, wl.length * .03)); if (st.spots) for (const [X, Z] of all) { pool(X, Z, 4.2, .6); const c = at(X, 1.7, Z); blob(c[0], c[1], 1.6 * c[2], 1.4 * c[2], .6); } }
      else wash(Math.min(.55, lamps.length * .24 + (st.spots ? .32 : 0) + (st.strip ? .1 : 0) + wl.length * .03));
      for (const i of lamps) { const m = mid(frameOf(i)), c = at(i.x, H, i.z); blob(m[0], m[1], 8 * c[2], 7 * c[2], .6); blob(c[0], c[1], 5 * c[2], 1.6 * c[2], .4); pool(i.x, i.z, 5.5, .45); }
      if (st.spots && !out()) { for (const [X, Z] of all) { const c = at(X, H, Z); pool(X, Z, Math.min(4, H * .36), .26); blob(c[0], c[1], 1.3 * c[2], .6 * c[2], .25); } const last = Math.max(...all.map(s => s[1])); if (D - last < 4) for (const [X, Z] of all) if (Z === last) { const w = at(X, H - 1, D); blob(w[0], w[1] + 1.8 * w[2], 1.9 * w[2], 3.6 * w[2], .32); } }
      for (const i of wl) { const m = mid(frameOf(i)), k = wallAt(i)[2], s = i.wall === 'front' ? 1 : .6; blob(m[0], m[1] - m[3] * .55, 1.8 * k * s, 2.6 * k, .7); blob(m[0], m[1] + m[3] * .55, 1.8 * k * s, 2.6 * k, .7); }
      if (st.strip) { const a = 1.5; for (const [w, v] of [[2.2, .1], [1.2, .14], [.5, .3]]) { g.strokeStyle = tint(v); g.lineWidth = w * at(0, H, D)[2] * 1.3; g.lineJoin = 'round'; poly(g, [at(a, H, a), at(W - a, H, a), at(W - a, H, D - a), at(a, H, D - a)]); g.stroke(); } }
    });
    if (st.strip && st.on) { const a = 1.5; poly(x, [at(a, H, a), at(W - a, H, a), at(W - a, H, D - a), at(a, H, D - a)]); x.strokeStyle = `rgba(${HUE[st.tone].map(v => Math.min(255, v + 40)).join()},.95)`; x.lineWidth = 3.5; x.stroke(); }
    if (st.spots && out()) for (const [X, Z] of all) { box(X - .16, X + .16, 0, 1.5, Z, Z + .3, st.on ? [92, 80, 60] : [26, 24, 24]); const c = at(X, 1.7, Z); x.fillStyle = st.on ? '#fff3d6' : '#4b473f'; x.fillRect(c[0] - .24 * c[2], c[1] - .2 * c[2], .48 * c[2], .42 * c[2]); if (st.on) halo(c[0], c[1], 1.5 * c[2], .5); }
    if (st.spots && !out()) for (const [X, Z] of all) { const c = at(X, H, Z), r = .24 * c[2]; x.fillStyle = '#b9ae9a'; x.beginPath(); x.ellipse(c[0], c[1], r, r * .42, 0, 0, 7); x.fill(); x.fillStyle = st.on ? '#fffdf6' : '#6d665a'; x.beginPath(); x.ellipse(c[0], c[1], r * .7, r * .28, 0, 0, 7); x.fill(); if (st.on) halo(c[0], c[1], r * 3, .45); }
    st.items.filter(i => i.wall).forEach(fixture); st.items.filter(i => !i.wall).sort((a, b) => b.z - a.z).forEach(fixture);
  }

  /* ---------- the page ---------- */
  const shell = () => `<section class="wrap planner"><h1>Try lights in your room</h1><p class="sub">Type the size of your room, or use its photo. Put our lights on the ceiling and walls, and see how many fit.</p>
  <div class="pl"><div class="pl-l"><div class="pl-m opts" role="group" aria-label="What to show"><button data-pl="room">Drawn room</button><button data-pl="photo">${ic('photo')}My room photo</button><input type="file" accept="image/*" hidden id="pl-file" aria-label="Photo of your room"></div>
  <div class="pl-c"><canvas id="pl-cv" tabindex="0" role="img"></canvas><div class="pl-e" hidden><h2>Add a photo of your room</h2><p>Stand back, so the ceiling shows too. The photo stays on your phone and is not sent to us.</p><button class="btn" data-pl="pick">${ic('photo')}Choose a photo</button></div></div><div id="pl-bar"></div>
  <div class="pl-t"><button class="sw btn line" data-pl="on">${ic('power')}<span></span></button><div class="opts" role="group" aria-label="Light colour">${Object.entries(TONES).map(([k, [n, t]]) => `<button data-pl="tone" data-v="${k}">${n} <small>${t}</small></button>`).join('')}</div></div></div>
  <div class="pl-r"><div id="pl-size"></div><div id="pl-pick"></div></div></div><div id="pl-plan"></div></section>`;
  function bar() {
    const i = sel(), b = (a, t, l) => `<button data-pl="${a}"${l ? ` aria-label="${l}"` : ''}>${t}</button>`;
    return !i ? `<p class="mut pl-h">${list().length ? 'Tap a light to move it or change its size.' : st.photo ? 'Choose a light to put in your photo.' : 'Choose a light to put in the room.'}</p>`
      : `<div class="pl-s"><p><b>${i.d === 'spot' ? 'Ceiling spot' : h(L(i.d).name)}</b>${!st.photo ? `, about ${Math.round(i.w * 12)} inches wide` : ''}</p><div>${b('small', ic('minus'), 'Smaller')}${b('big', ic('plus'), 'Bigger')}${!st.photo && !i.wall ? b('up', 'Higher') + b('down', 'Lower') : ''}${b('copy', 'One more')}${b('drop', 'Remove')}</div></div>`;
  }
  const size = () => st.photo !== null || st.wantPhoto ? '' : `<form class="pl-f" novalidate><label>Kind of room<select id="pl-type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${k === st.type ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><div>${[['W', 'Width', 5, 60], ['D', 'Length', 5, 60], ['H', out() ? 'Wall height' : 'Ceiling height', 7, 30]].map(([k, n, a, b]) => `<label for="pl-${k}">${n}<input id="pl-${k}" type="number" inputmode="decimal" min="${a}" max="${b}" step="0.5" value="${st[k]}"></label>`).join('')}</div><p class="mut" id="pl-err">All sizes in feet.</p></form>`;
  const TABS = { hang: 'Ceiling', wall: 'Walls', mirror: 'Mirror' };
  function picker() {
    const l = LIGHTS.filter(x => x.kind === st.tab), now = sel()?.d, tick = (k, n) => `<button data-pl="${k}" aria-pressed="${st[k]}">${n}</button>`;
    return `<div class="opts pl-tabs" role="group" aria-label="Where the light goes">${Object.entries(TABS).filter(([k]) => st.photo || !out() || k === 'wall').map(([k, n]) => `<button data-pl="tab" data-v="${k}" aria-pressed="${st.tab === k}">${n}</button>`).join('')}</div>
    ${st.tab === 'hang' ? st.photo ? `<div class="opts"><button data-pl="spot">${ic('plus')}Add a ceiling spot</button></div>` : `<div class="opts">${tick('spots', 'COB spots')}${tick('strip', 'Hidden strip light')}</div>` : !st.photo && out() ? `<div class="opts">${tick('spots', 'Path lights')}</div>` : ''}
    <ul class="pl-g">${l.map(x => `<li><button data-pl="put" data-v="${x.id}" aria-pressed="${now === x.id}"><img src="static/room/s/${x.id}.webp" alt="" loading="lazy"><span>${h(x.name)}</span></button></li>`).join('')}</ul>`;
  }
  const page = l => l.to[0] === 'p' ? (P(l.to.slice(2)) ? `<a href="#p-${l.to.slice(2)}">See this light</a>` : '') : SRV ? `<a href="${BASE}designs/${l.to.slice(2)}/#${l.id}">See in our designs</a>` : '';
  const used = () => { const n = {}; list().forEach(i => n[i.d] = (n[i.d] || 0) + 1); return Object.entries(n); };
  const rows = p => out() ? [['Wall lights', `${p.front} on the front wall`, `About 8 feet apart and ${p.wall.high} feet from the ground, with one on each side of the gate.`, 'Front wall'], ['Path lights', many(p.path.n, 'light'), `${p.path.side} on each side of the path, about ${p.path.gap} feet apart.`, 'Ground'], ['Gate lights', '2 lights', 'One on top of each gate pillar, so visitors see the way in.', 'Gate pillars']] : [['Main light', `${many(p.lamp.n, 'light')}, about ${p.lamp.size} inches wide`, p.lamp.flat ? 'Your ceiling is low, so choose a flat one close to the roof.' : `It can come down ${p.lamp.drop} feet from the ceiling${['dining', 'kitchen'].includes(st.type) ? ' over the table or counter' : ', so people can still walk under it'}.`, 'Ceiling'],
    ['COB spots', `${many(p.spots.n, 'spot')}, ${p.spots.watt} watts each`, `${p.spots.b} rows of ${p.spots.a}. Keep ${p.spots.gx} feet between them across and ${p.spots.gz} feet along the room. These alone can light the whole room.`, 'Ceiling'],
    ['Hidden strip light', `${p.strip.feet} feet, or ${p.strip.metres} metres`, `For a false ceiling 1.5 feet from the walls. At 10 watts a metre it needs ${p.strip.sup[0] > 1 ? `${p.strip.sup[0]} power supplies` : 'a power supply'} of ${p.strip.sup[1]} watts.`, 'Ceiling'],
    ['Wall lights', p.wall.side === p.wall.end ? `Up to ${p.wall.end} on each wall` : `Up to ${p.wall.end} on each ${st.W} foot wall, ${p.wall.side} on each ${st.D} foot wall`, `About 6 feet apart and ${p.wall.high} feet from the floor. Leave out windows and doors. Two are enough for a soft evening light.`, 'Walls']];
  function planBox() {
    const own = !!(st.photo || st.wantPhoto), u = used().filter(([d]) => d !== 'spot'), p = P0();
    return `${own ? '' : `<h2>What fits in your ${h(st.W)} by ${h(st.D)} foot ${out() ? 'space' : 'room'}</h2><p class="sub">${out() ? 'Warm light looks best outside. Tell us if the lights will be open to rain, so we suggest ones made for it.' : `A ${TYPES[st.type][0].toLowerCase()} of this size needs about ${p.lumens.toLocaleString('en-US')} lumens in all. You do not need every row: choose a main light or spots, then add the soft lights you like.`}</p><table class="pl-p"><thead><tr><th scope="col">Where</th><th scope="col">Light</th><th scope="col">How many</th><th scope="col">How to place</th></tr></thead><tbody>${rows(p).map(([a, b, c, w]) => `<tr><td>${w}</td><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table>`}
    ${u.length ? `<h2 class="pl-u">In your ${own ? 'photo' : 'room'} now</h2><ul class="pl-l2">${u.map(([d, n]) => `<li><img src="static/room/s/${d}.webp" alt="" width="64" height="64"><div><b>${n} x ${h(L(d).name)}</b><small>${h(L(d).code)}</small></div>${page(L(d))}</li>`).join('')}</ul>` : ''}
    <div class="row pl-go"><button class="btn" data-pl="send">${ic('chat')}Send to us for a price</button><button class="btn line" data-pl="keep">${ic('photo')}Save the picture</button></div><p class="mut">This is a guide to help you choose. We check the sizes and your wiring points with you before you order.</p>`;
  }
  function ui(parts = 'bar pick plan') {
    if (!root?.isConnected) return; const empty = st.wantPhoto && !st.photo;
    const keepIn = (sel, html) => { const e = $(sel, root), g = $('.pl-g', e), y = g?.scrollTop, x = g?.scrollLeft, a = document.activeElement, was = e.contains(a) && a.dataset?.pl ? `[data-pl="${a.dataset.pl}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ''}` : ''; e.innerHTML = html; if (g && $('.pl-g', e)) Object.assign($('.pl-g', e), { scrollTop: y, scrollLeft: x }); if (was) $(was, e)?.focus({ preventScroll: true }); };
    if (parts.includes('size')) keepIn('#pl-size', size()); if (parts.includes('bar')) keepIn('#pl-bar', empty ? '' : bar()); if (parts.includes('pick')) keepIn('#pl-pick', empty ? '' : picker()); if (parts.includes('plan')) { keepIn('#pl-plan', empty ? '' : planBox()); wire($('#pl-plan', root)); }
    for (const b of $$('[data-pl=tone]', root)) b.setAttribute('aria-pressed', b.dataset.v === st.tone);
    $('[data-pl=room]', root).setAttribute('aria-pressed', !st.wantPhoto); $('[data-pl=photo]', root).setAttribute('aria-pressed', !!st.wantPhoto); const s = $('[data-pl=on]', root); s.setAttribute('aria-pressed', st.on); $('span', s).textContent = st.on ? 'Switch off' : 'Switch on';
    $('.pl-e', root).hidden = !empty; cv.hidden = empty; $('.pl-t', root).hidden = empty;
    cv.setAttribute('aria-label', `${st.photo ? 'Your photo' : 'The room'} with ${used().map(([d, n]) => `${n} ${d === 'spot' ? 'ceiling spot' : L(d).name}`).join(', ') || 'no lights chosen yet'}${!st.photo && st.spots ? out() ? ', path lights' : ', COB spots' : ''}${!st.photo && st.strip ? ', hidden strip light' : ''}`);
    paint();
  }
  const shape = () => { const small = innerWidth < 760; if (st.photo) { const k = Math.min(1, 1400 / Math.max(st.photo.width, st.photo.height)); cv.width = Math.round(st.photo.width * k); cv.height = Math.round(st.photo.height * k); } else { cv.width = small ? 900 : 1280; cv.height = small ? 940 : 860; } };
  async function load(file) {
    if (!file) return; if (file.type && !file.type.startsWith('image/')) return toast('Please choose a photo.', true);
    const u = URL.createObjectURL(file), im = new Image(); im.src = u;
    try { await im.decode(); } catch { return toast('This photo did not open. Please try another one.', true); } finally { setTimeout(() => URL.revokeObjectURL(u), 1e4); }
    const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    st.photo = c; st.wantPhoto = true; st.sel = null; if (!st.own.length) putOwn('palace-crystal', 0); shape(); ui('size bar pick plan');
  }
  function putOwn(d, k) { const l = L(d), i = { id: ++id, d, px: clamp(.5 + (l?.kind === 'wall' ? [-.3, .3, 0, -.15, .15] : [0, .22, -.22, .36, -.36])[k % 5], .06, .94), py: d === 'spot' ? .07 : l.kind === 'hang' ? .24 : .42, s: d === 'spot' ? .035 : l.kind === 'hang' ? .28 : l.kind === 'mirror' ? .24 : .1 * Math.min(1, l.r) + .02 }; if (l?.kind === 'hang' && st.photo) i.py = Math.max(.02, i.s * st.photo.width / l.r / 2 / st.photo.height + .01); st.own.push(i); st.sel = i.id; }
  function put(d) {
    const i = sel(), k = L(d).kind;
    if (i && i.d !== 'spot' && L(i.d).kind === k) { const all = !st.photo && k === 'wall' ? st.items.filter(z => z.d === i.d) : [i]; for (const z of all) { if (st.photo) z.s *= k === 'wall' ? clamp(L(d).r / L(i.d).r, .4, 2) : 1; z.d = d; if (!st.photo) { z.w = z.wall ? wide(d) : fitHang(d); if (!z.wall) z.drop = z.w / L(d).r; inside(z); } } } // a pair of wall lights changes together
    else if (st.photo) putOwn(d, st.own.filter(z => z.d !== 'spot' && L(z.d).kind === k).length);
    else if (k === 'hang') { const old = st.items.filter(z => !z.wall), n = old.length || P0().lamp.n; if (old.length) old.forEach(z => { z.d = d; z.w = fitHang(d); z.drop = z.w / L(d).r; inside(z); }); else for (let j = 0; j < n; j++) st.items.push(hang(d, j, n)); st.sel = st.items.find(z => !z.wall).id; }
    else { const old = st.items.filter(z => z.wall && L(z.d).kind === k); if (old.length) old.forEach(z => { z.d = d; z.w = wide(d); inside(z); }); else for (let j = 0; j < (k === 'wall' ? 2 : 1); j++) { const z = onWall(d, j); inside(z); st.items.push(z); } st.sel = st.items.findLast(z => z.d === d).id; }
  }
  const text = () => { const p = P0(), own = !!st.photo; return [`Hello Aylin Lights, I tried lights in my room on your website.`, own ? 'I used a photo of my room.' : `${TYPES[st.type][0]}: ${st.W} x ${st.D} feet, ${out() ? 'wall' : 'ceiling'} ${st.H} feet high.`, ...used().map(([d, n]) => d === 'spot' ? `${n} x ceiling spot` : `${n} x ${L(d).name}${L(d).code ? ` (${L(d).code})` : ''}`), ...(own ? [] : [st.spots && (out() ? `${p.path.n} x path light` : `${p.spots.n} x COB spot, ${p.spots.watt} watts`), st.strip && `Hidden strip light, ${p.strip.metres} metres`]), `Light colour: ${TONES[st.tone][0]} ${TONES[st.tone][1]}`, 'Please tell me the sizes and the price.'].filter(Boolean).join('\n'); };
  const shot = () => new Promise(ok => { sc.clean = true; const s = st.sel; st.sel = null; render(); st.sel = s; cv.toBlob(b => { paint(); ok(b); }, 'image/jpeg', .9); });
  async function save() { const b = await shot(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-room-aylin-lights.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); toast('The picture is saved on your device.'); }
  const size1 = (i, k) => { if (st.photo) i.s = clamp(i.s * k, .015, .95); else { i.sized = true; const l = L(i.d), same = i.wall ? st.items.filter(z => z.d === i.d) : [i]; same.forEach(z => { const r = z.drop - z.w / l.r; z.w = clamp(z.w * k, .25, Math.min(st.W * .9, (st.H - 1) * l.r)); if (!z.wall) z.drop = z.w / l.r + Math.max(0, r); inside(z); }); } };
  const DO = {
    room() { st.wantPhoto = false; st.keepPhoto = st.photo || st.keepPhoto; st.photo = null; st.sel = null; shape(); ui('size bar pick plan'); },
    photo() { if (st.wantPhoto && st.photo) return $('#pl-file').click(); st.wantPhoto = true; st.photo = st.keepPhoto || null; st.sel = null; shape(); ui('size bar pick plan'); },
    pick: () => $('#pl-file').click(), on() { st.on = !st.on; ui(''); }, tone(b) { st.tone = b.dataset.v; st.on = true; ui(''); }, tab(b) { st.tab = b.dataset.v; if (sel() && (sel().d === 'spot' ? 'hang' : L(sel().d).kind) !== st.tab) st.sel = null; ui(); },
    spots() { st.spots = !st.spots; ui(); }, strip() { st.strip = !st.strip; ui(); }, spot() { putOwn('spot', st.own.filter(i => i.d === 'spot').length); ui(); }, put(b) { put(b.dataset.v); ui(); },
    small() { size1(sel(), 1 / 1.12); ui('bar'); }, big() { size1(sel(), 1.12); ui('bar'); }, up() { sel().drop -= .5; inside(sel()); ui(''); }, down() { sel().drop += .5; inside(sel()); ui(''); },
    copy() { const i = sel(), n = { ...i, id: ++id }; if (st.photo) n.px = clamp(i.px + (i.px > .6 ? -1 : 1) * Math.max(.1, i.s * .8), .03, .97); else if (i.wall) { n.u += (i.u > (i.wall === 'front' ? st.W : st.D) / 2 ? -1 : 1) * 2; inside(n); } else { n.x += (i.x > st.W / 2 ? -1 : 1) * i.w * 1.1; inside(n); } list().push(n); st.sel = n.id; ui(); },
    drop() { const l = list(); l.splice(l.indexOf(sel()), 1); st.sel = null; ui(); cv.focus({ preventScroll: true }); }, keep: save,
    async send() { // phones can share the picture together with the words; elsewhere WhatsApp opens with the words
      const b = await shot(), file = new File([b], 'my-room.jpg', { type: 'image/jpeg' });
      openLayer(`<div class="sh"><h2>Send to us</h2><button class="ib" data-a="shut" aria-label="Close">${ic('x')}</button></div><div class="form" style="padding:20px"><p>WhatsApp opens with your room and your lights written in it. To show us the picture too, save it first and attach it in the chat.</p><button class="btn line" id="pl-sv">${ic('photo')}Save the picture</button><a class="btn" target="_blank" rel="noopener" href="${h(wa(text()))}">${ic('chat')}Open WhatsApp</a>${navigator.canShare?.({ files: [file] }) ? '<button class="lk" id="pl-sh">Share the picture another way</button>' : ''}</div>`);
      $('#pl-sv').onclick = save; if ($('#pl-sh')) $('#pl-sh').onclick = () => navigator.share({ files: [file], text: text() }).catch(() => {});
    }
  };
  // A new room size: every light keeps its place in the room, and lights nobody moved get the size that suits it.
  function resize(to) { const a = to.W / st.W, b = to.D / st.D, c = to.H / st.H; Object.assign(st, to); for (const i of st.items) { if (i.wall) { i.u *= i.wall === 'front' ? a : b; i.y *= c; } else { i.x *= a; i.z *= b; if (!i.sized) i.w = fitHang(i.d); i.drop = Math.max(i.w / L(i.d).r, st.H > 12 ? P0().lamp.drop * .6 : 0); } inside(i); } }
  // Which wall, and where on it, a point of the screen shows.
  function toWall(px, py) {
    const a = at(0, 0, st.D)[0], b = at(st.W, 0, st.D)[0], cx = sc.cw / 2; let wall = out() ? 'front' : px < a ? 'left' : px > b ? 'right' : 'front', k = at(0, 0, st.D)[2], u;
    if (wall === 'front') u = (px - cx) / k + st.W / 2; else { k = Math.abs(px - cx) / (st.W / 2); const z = sc.near * sc.c / k - sc.c; u = wall === 'left' ? z : st.D - z; }
    return { wall, u, y: st.H / 2 - (py - sc.ch / 2) / k };
  }
  function toCeiling(px, py) { const k = Math.max(1, (sc.ch / 2 - py) / (st.H / 2)); return { z: sc.near * sc.c / k - sc.c, x: (px - sc.cw / 2) / k + st.W / 2 }; }
  function touch() {
    let d = null; const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    const find = ([X, Y]) => [...list()].sort((a, b) => st.photo ? 0 : (a.wall ? 1 : 0) - (b.wall ? 1 : 0) || (a.z || 0) - (b.z || 0)).find(i => { const m = mid(frameOf(i)), g = 16; return Math.abs(X - m[0]) < Math.max(m[2], frameOf(i)[1][0] - frameOf(i)[0][0]) / 2 + g && Math.abs(Y - m[1]) < m[3] / 2 + g; });
    cv.onpointerdown = e => {
      const p = pt(e), i = find(p); if (!i) { if (st.sel) { st.sel = null; ui(); } return; }
      st.sel = i.id; if (i.d !== 'spot') st.tab = L(i.d).kind; cv.setPointerCapture(e.pointerId); cv.classList.add('hold');
      const a = st.photo ? [i.px * cv.width, i.py * cv.height] : i.wall ? wallAt(i) : at(i.x, st.H, i.z); d = { i, dx: p[0] - a[0], dy: p[1] - a[1] }; ui();
    };
    cv.onpointermove = e => { if (!d) { cv.style.cursor = find(pt(e)) ? 'grab' : ''; return; } const p = pt(e), X = p[0] - d.dx, Y = p[1] - d.dy, i = d.i; if (st.photo) { i.px = clamp(X / cv.width, 0, 1); i.py = clamp(Y / cv.height, 0, 1); } else { Object.assign(i, i.wall ? toWall(X, Y) : toCeiling(X, Y)); inside(i); } paint(); };
    cv.onpointerup = cv.onpointercancel = () => { d = null; cv.classList.remove('hold'); };
    // A finger on a light moves the light; anywhere else it scrolls the page.
    cv.addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length === 1 && find(pt(t))) e.preventDefault(); }, { passive: false });
    cv.onkeydown = e => {
      const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], l = list(); if (e.key === 'Enter' && l.length) { st.sel = l[(l.findIndex(i => i.id === st.sel) + 1) % l.length].id; return ui(); }
      const i = sel(); if (!i) return; if (e.key === 'Delete') return DO.drop(); if (!s) return; e.preventDefault(); if (st.photo) { i.px = clamp(i.px + s[0] * .01, 0, 1); i.py = clamp(i.py - s[1] * .01, 0, 1); } else { if (i.wall) { i.u += s[0] * .25; i.y += s[1] * .25; } else { i.x += s[0] * .25; i.z += s[1] * .25; } inside(i); } paint();
    };
  }
  function open(el) {
    if (first) { start(); first = false; } root = el; el.innerHTML = shell(); cv = $('#pl-cv', el); shape(); touch(); let t;
    el.onclick = e => { const b = e.target.closest('[data-pl]'); if (b) DO[b.dataset.pl]?.(b); };
    el.onsubmit = e => e.preventDefault(); $('#pl-file', el).onchange = e => { load(e.target.files[0]); e.target.value = ''; };
    el.addEventListener('change', e => { if (e.target.id !== 'pl-type') return; st.type = e.target.value; if (!out() && st.tab === 'wall') st.tab = 'hang'; [st.W, st.D, st.H] = TYPES[st.type].slice(2); start(); ui('size bar pick plan'); });
    el.addEventListener('input', e => { if (!/^pl-[WDH]$/.test(e.target.id)) return; clearTimeout(t); const to = {}; let bad = '';
      for (const k of ['W', 'D', 'H']) { const i = $('#pl-' + k), v = Math.round(parseFloat(i.value) * 2) / 2, ok = v >= +i.min && v <= +i.max; i.setAttribute('aria-invalid', !ok); if (ok) to[k] = v; else bad ||= `Please enter ${i.min} to ${i.max} feet.`; }
      $('#pl-err').textContent = bad || 'All sizes in feet.'; $('#pl-err').classList.toggle('bad', !!bad); if (!bad) t = setTimeout(() => { resize(to); ui('bar pick plan'); }, 250); });
    let was = innerWidth < 760; window.onresize = () => { if (innerWidth < 760 !== was && cv.isConnected) { was = innerWidth < 760; shape(); paint(); } };
    ui('size bar pick plan');
  }
  return { open, plan };
})();
