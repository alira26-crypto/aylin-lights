const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const h = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('aylin.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('aylin.' + k, JSON.stringify(v)); } catch {} } };
const small = u => String(u || '').replace(/^(media\/[a-f0-9]+)\.webp$/, '$1-600.webp').replace(/^(https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+)=w1200$/, '$1=w600'); // cards use the 600 px copy the server keeps
const DRIVE = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]{20,60})\/view$/; // added in admin: a job copies it to media/ (see site/live_repo)
const src = u => DRIVE.test(u || '') ? `media/${u.match(DRIVE)[1]}.mp4` : /^(media\/|static\/|\/_blob\/|blob:|https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+(=w\d+)?$)/.test(u || '') ? h(u) : '';
const link = u => /^https:\/\//.test(u || '') ? h(u) : '#';
const ICON = { up: '<path d="M12 20V4M5 11l7-7 7 7"/>', insta: '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>', cart: '<path d="M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  chat: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.800z"/><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500"/>', share: '<path d="M12 15V4M8 7l4-4 4 4M5 12v8h14v-8"/>', power: '<path d="M12 3v9M6.500 7a8 8 0 1 0 11 0"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1"/>', box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>', pct: '<path d="M6 18 18 6"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>', photo: '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/><circle cx="16" cy="9" r="1.500"/>', cash: '<path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.01M18 15v.01"/>', heart: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>', star: '<path d="m12 3 2.700 5.800 6.300.800-4.600 4.300 1.200 6.300L12 17.100 6.400 20.200l1.200-6.300L3 9.600l6.300-.800z"/>', pause: '<path d="M8 5v14M16 5v14"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', lock: '<path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', warn: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.500v.01"/>', people: '<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.700 4 2.500 4 5.500"/>', dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', play: '<path d="M8 5v14l11-7z"/>', edit: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', bin: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

let S = { settings: {}, categories: [], products: [], slides: [], reels: [], reviews: [] }, cart = store.get('cart', []), saved = store.get('saved', []), seen = store.get('seen', []), coupon = null, lit = true, tone = 'warm', f = { q: '', tone: '', sort: 'new' };
const cur = {};
const P = id => S.products.find(p => p.id === id);
const photo = p => p.media?.find(m => m.type === 'image')?.url || p.media?.find(m => m.img)?.img;
// Every video on the site: its file, cover, name, the light it shows and its Instagram page.
const reelOf = p => S.reels.find(r => r.title === p.name);
const clipOf = p => { const m = p.media?.find(m => m.type === 'video'), r = reelOf(p); return m ? { url: m.url, img: m.img || photo(p), title: p.name, p: p.id, ig: r?.url } : r?.video ? { url: r.video, img: r.img, title: p.name, p: p.id, ig: r.url } : null; };
const reels = () => [...S.reels].sort((a, b) => a.sort - b.sort);
const clips = () => reels().filter(r => r.video).map(r => ({ url: r.video, img: r.img, title: r.title, ig: r.url, p: S.products.find(p => p.name === r.title)?.id }));
const from = p => { const l = calc.lowest(p).filter(x => x.price != null); if (!l.length) return [null, false, null]; const m = l.reduce((a, b) => b.price < a.price ? b : a); return [m.price, new Set(l.map(x => x.price)).size > 1 || !!p.glasses?.length, m.list]; };
const offText = p => p.disc ? (p.discType === 'fixed' ? `${rs(p.disc)} off` : `${p.disc}% off`) : '';
const sold = p => p.stock != null && p.stock < 1;
const wa = t => `https://wa.me/${(S.settings.phone || '').replace(/\D/g, '').replace(/^0/, '92')}?text=${encodeURIComponent(t)}`;
const lineOf = i => { const p = P(i.id); if (!p) return null; const b = calc.build(p, i); return { ...i, p, ...b, price: b.bad ? null : b.price }; };
const lines = () => cart.map(lineOf).filter(i => i && i.price != null);
let fresher = false; // true while the newest lights are still on their way from the Sheet
const waiting = () => fresher && (/^p-/.test(route()) ? !P(route().slice(2)) : route() === 'checkout' && cart.some(i => lineOf(i)?.price == null));
const hold = '<section class="wrap empty"><p role="status">One moment please, we are getting the newest lights.</p></section>';
const plain = () => lines().map(({ id, variant, tone, qty, parts }) => ({ id, variant, tone, qty, parts }));
const same = (a, b) => a.id === b.id && a.variant === b.variant && a.tone === b.tone && calc.build(P(a.id), a).label === calc.build(P(b.id), b).label;
const pick = () => { const { id, variant, tone, qty, parts } = cur; return { id, variant, tone, qty, ...(parts && { parts: { ...parts } }) }; };

// Short messages. undo = [label, function] adds one button.
function toast(m, bad, undo) {
  const t = $('#toast'); t.setAttribute('role', bad ? 'alert' : 'status');
  t.innerHTML = `${ic(bad ? 'warn' : 'ok')}<span>${h(m)}</span>${undo ? `<button class="lk" id="t-undo">${h(undo[0])}</button>` : ''}<button class="tx" aria-label="Close message">${ic('x')}</button>`;
  t.className = 'on' + (bad ? ' bad' : ''); const off = () => { t.className = ''; };
  $('.tx', t).onclick = off; if (undo) $('#t-undo').onclick = () => { off(); undo[1](); };
  clearTimeout(toast.t); toast.t = setTimeout(off, bad ? 7000 : undo ? 6000 : 3800);
}
// A question or a notice in the middle of the screen. Resolves to true when the main button is pressed.
function ask(title, text, yes, no = 'Cancel') {
  const from = document.activeElement;
  return new Promise(done => {
    const b = document.createElement('div'); b.className = 'pop';
    b.innerHTML = `<div class="shade"></div><div class="popbox" role="alertdialog" aria-modal="true" aria-labelledby="pop-t" aria-describedby="pop-d"><h2 id="pop-t">${h(title)}</h2>${text ? `<p id="pop-d">${h(text)}</p>` : ''}<div class="row"><button class="btn" data-y="1">${h(yes)}</button>${no ? `<button class="btn line">${h(no)}</button>` : ''}</div></div>`;
    const end = v => { b.remove(); from?.isConnected && from.focus(); done(v); }, B = () => $$('button', b);
    document.body.append(b); B().forEach(x => x.onclick = () => end(!!x.dataset.y)); $('.shade', b).onclick = () => end(false); B().at(-1).focus();
    b.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') end(false); if (e.key === 'Tab') { e.preventDefault(); const l = B(); l[(l.indexOf(document.activeElement) + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus(); } };
  });
}
// A mistake in one box is explained under that box. Everything else gets a message at the top.
const oops = (e, fm) => {
  if (!e?.user) console.error(e);
  const el = e?.field && (fm?.isConnected ? fm : document).querySelector(`${fm?.isConnected ? '' : 'form '}[name="${e.field}"]`);
  if (el?.id && el.offsetParent) { mark(el, e.message); el.closest('details')?.setAttribute('open', ''); el.focus(); return; }
  toast(e?.user ? e.message : 'Something went wrong on our side. Please try again.', true);
};

/* Customer account: only saving a light and seeing extra details ask for it. */
let me = null, then = null;
const need = (why, act) => me ? act() : (then = act, gate(why));
const first = () => me.name.split(' ')[0];
function gate(why, mode = 'join', phone = '') {
  const dev = api.device, W = { save: ['Sign in to save this light', 'Your saved lights will be waiting for you when you come back.'], more: ['Sign in to see all the details', 'You will see the full details of this light right away.'], '': [dev ? 'Welcome to Aylin Lights' : mode === 'signin' ? 'Welcome back' : 'Create your account', 'Save the lights you like and see full details.'] }[why || ''];
  const pw = (id, n, ac) => `<label for="${id}">${n}<span class="pwbox"><input id="${id}" name="password" type="password" autocomplete="${ac}" maxlength="200"><button type="button" data-a="eye" aria-label="Show password">Show</button></span></label>`, ph = `<label for="j-login">Mobile number or email<input id="j-login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120" placeholder="0300 1234567 or name@gmail.com" value="${h(phone)}"></label>`;
  const F = {
    join: `<form data-f="join" class="form" novalidate><label for="j-name">Full name<input id="j-name" name="name" autocomplete="name" maxlength="80"></label>${ph}${dev ? '<p class="mut">No password is needed. Your saved lights stay on this device.' + (api.sheet ? ' The shop keeps your name and contact in its customer list. <a href="#privacy"><u>Privacy policy</u></a>' : '') + '</p>' : pw('j-pw', 'Choose a password<small class="tip">At least 8 characters</small>', 'new-password')}${api.still ? '' : '<label class="tick"><input type="checkbox" name="offers">Send me offers and new lights</label>'}<button class="btn">${dev ? 'Continue' : 'Create account'}</button></form>`,
    signin: `<form data-f="signin" class="form" novalidate>${ph}${pw('j-pw', 'Password', 'current-password')}<button class="btn">Sign in</button><button type="button" class="lk" data-a="gate" data-m="reset">Forgot your password?</button></form>`,
    reset: `<form data-f="reset" class="form" novalidate><p>Please message us on WhatsApp and tell us your mobile number or email. We will send you a code that works for 24 hours.</p><a class="btn line" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, I forgot my website password. Please send me a reset code.'))}">${ic('chat')}Ask for a code</a>${ph}<label for="j-code">Code<input id="j-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12"></label>${pw('j-pw', 'New password<small class="tip">At least 8 characters</small>', 'new-password')}<button class="btn">Change password</button></form>`
  };
  gate.why = why; const G = api.google && !window.TEST && S.settings.googleId && mode === 'join';
  openLayer(`<button class="ib popx" data-a="shut" aria-label="Close">${ic('x')}</button><img src="static/logo-192.webp" width="84" height="84" alt=""><h2>${mode === 'reset' ? 'Reset your password' : W[0]}</h2>${mode === 'reset' ? '' : `<p class="mut">${W[1]}</p>`}${dev ? '' : `<div class="tabs" role="group" aria-label="Account"><button data-a="gate" data-m="join" aria-pressed="${mode === 'join'}">New here</button><button data-a="gate" data-m="signin" aria-pressed="${mode === 'signin'}">I have an account</button></div>`}${G ? '<div id="gsi"></div><p class="or"><span>or</span></p>' : ''}${F[mode]}<p class="mut foot">You can look around and order without an account.</p>`, 'gatebox');
  $(mode === 'join' ? '#j-name' : '#j-login').focus(); if (G) googleBtn();
}
// The button is Google's own. What it gives back is checked by our script at Google before anyone is signed in.
let gsi;
function googleBtn() {
  gsi ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = no; document.head.append(s); });
  gsi.then(() => { const box = $('#gsi'); if (!box) return; google.accounts.id.initialize({ client_id: S.settings.googleId, callback: r => gmail(r.credential) }); google.accounts.id.renderButton(box, { theme: 'filled_black', size: 'large', text: 'continue_with', width: Math.min(380, box.clientWidth) }); }).catch(() => { gsi = null; $('#gsi')?.remove(); $('.or')?.remove(); });
}
function gmail(pass) {
  gmail.pass = pass; const act = then; openLayer(`<button class="ib popx" data-a="shut" aria-label="Close">${ic('x')}</button><img src="static/logo-192.webp" width="84" height="84" alt=""><h2>One last thing</h2><p class="mut">Your WhatsApp number helps us answer you. You can leave it empty.</p><form data-f="gmail" class="form" novalidate><label for="g-tel">Mobile number, if you like<input id="g-tel" name="phone" type="tel" autocomplete="tel" placeholder="0300 1234567"></label><label class="tick"><input type="checkbox" name="offers">Send me offers and new lights</label><button class="btn">Continue</button></form>`, 'gatebox'); then = act; $('#g-tel').focus();
}
function entered(m, words) {
  const old = saved; me = m; store.set('in', 1); saved = [...new Set([...(m.saved || []), ...old])]; store.set('saved', saved);
  if (saved.length !== (m.saved || []).length) api.editMe({ saved }).catch(() => {});
  const act = then; then = null; shut(); keep(draw); toast(words); if (act) act();
}
const fresh = () => { if (me && !api.device) api.me().then(x => { me = x; if (route() === 'account') keep(draw); }).catch(() => {}); };
const gone = () => { me = null; saved = []; store.set('saved', []); store.set('in', 0); };
async function loadMe() { if (!store.get('in') && !api.device) return; try { me = await api.me(); saved = me.saved || []; } catch (e) { if (e.status === 401 && store.get('in')) gone(); } }

/* Addresses: real paths on the server so every page can be found on Google, #names in the preview. */
const SRV = !!window.SERVER;
const BASE = window.BASE || '/';
const path = r => !SRV ? '#' + r : BASE + (r === 'home' || !r ? '' : /^(c|p|guide)-/.test(r) ? r.replace('-', '/') : r.startsWith('admin-') ? 'admin/' + r.slice(6) : r) + (window.STATIC && r !== 'home' && r ? '/' : '');
const route = () => { if (!SRV) return location.hash.slice(1) || 'home'; if (window.START) return START; const [a, b] = decodeURIComponent(location.pathname).slice(BASE.length - 1).split('/').filter(Boolean); return !a ? 'home' : b ? `${a}-${b}` : a; };
const spots = {}; let stepped = false;
function go(r) { if (route() === r && !window.START) { last = null; return draw(); } spots[route()] = scrollY; stepped = true; if (SRV) { window.START = null; history.pushState(null, '', path(r)); draw(); } else location.hash = r; }
const wire = el => $$('a[href^="#"]:not(.skip)', el).forEach(a => { a.dataset.r = a.getAttribute('href').slice(1); a.setAttribute('href', path(a.dataset.r)); });
const tell = (ev, p) => { try { window.fbq?.('track', ev, p); window.gtag?.('event', { ViewContent: 'view_item', AddToCart: 'add_to_cart', Purchase: 'purchase' }[ev], { currency: 'PKR', value: p.value, transaction_id: p.order }); } catch {} };

/* ---------- pieces ---------- */
function price(p) {
  const [n, many, was] = from(p);
  if (n == null) return '<span class="price">Ask for price</span>';
  const off = was > n;
  return `<span class="price${off ? ' cut' : ''}">${many ? 'From ' : ''}${rs(n)}</span>${off ? ` <s>${rs(was)}</s>` : ''}`;
}
const starsOf = id => { const l = S.reviews.filter(r => r.product === id); return l.length ? [l.reduce((a, r) => a + r.stars, 0) / l.length, l.length] : null; };
const stars = n => `<span class="stars" role="img" aria-label="${Math.round(n * 10) / 10} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">${ic('star')}</i>`).join('')}</span>`;
const heart = p => { const on = saved.includes(p.id); return `<button class="heart" data-a="save" data-id="${h(p.id)}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Save'} ${h(p.name)}">${ic('heart')}</button>`; };
const card = (p, i = 9, list) => { const H = Array.isArray(list) ? 'h2' : 'h3'; // on list pages the light's name comes right under the page heading

  const [n] = from(p), off = n != null && offText(p), quick = n != null && !sold(p) && !p.variants?.length && !p.glasses?.length && (p.tones?.length || 0) < 2, st = starsOf(p.id);
  return `<article class="card${sold(p) ? ' out' : ''}"><a href="#p-${h(p.id)}"><div class="pic">${photo(p) ? `<img src="${src(small(photo(p)))}" alt="${h(p.name)}" width="440" height="520" ${i < 4 ? '' : 'loading="lazy" '}decoding="async">` : ic('photo')}${sold(p) ? '<b class="flag">Sold out</b>' : off ? `<b class="flag sale">${off}</b>` : ''}</div><${H} class="cn">${h(p.name)}</${H}><p>${price(p)}</p>${st ? `<p class="rate">${stars(st[0])} ${st[1]}</p>` : ''}</a>${heart(p)}${clipOf(p) ? `<div class="onpic"><button class="playb" data-a="watch" data-p="${h(p.id)}" aria-label="Watch the video of ${h(p.name)}">${ic('play')}</button></div>` : ''}${quick ? `<button class="quick" data-a="quick" data-id="${h(p.id)}" aria-label="Add ${h(p.name)} to cart">${ic('plus')}</button>` : ''}</article>`;
};
const rail = (title, body, more = '', cls = '', sub = '') => `<section class="wrap railbox ${cls}"><div class="hd"><h2>${title}</h2><div class="arrows">${more}<button class="ib" data-a="slide" data-by="-1" aria-label="Scroll back">${ic('left')}</button><button class="ib" data-a="slide" data-by="1" aria-label="Scroll forward">${ic('right')}</button></div></div>${sub}<div class="rail" tabindex="0" role="region" aria-label="${title}">${body}</div></section>`;
const cpic = c => c.img || photo(S.products.find(p => p.cat === c.id && photo(p)) || {});
const cats = () => [...S.categories].sort((a, b) => a.sort - b.sort);

function header() {
  const n = cart.reduce((a, i) => a + i.qty, 0), a = (S.settings.announce || '').split('\n').map(x => x.trim()).filter(Boolean), run = k => `<ul${k ? ' aria-hidden="true"' : ''}>${a.map(x => `<li>${h(x)}</li>`).join('')}</ul>`;
  // While the owner keeps it on (admin, Settings), this runs along the top in place of the usual messages.
  const s = S.settings;
  // While the owner keeps it on (admin, Settings) this line stays at the very top and blinks softly. His messages run below it.
  const build = `<div class="build${ticking ? '' : ' stop'}" role="region" aria-label="Notice"><p><b>Our website is under construction.</b> <span><span class="lg">For more information, message</span><span class="sm">Message</span> us on ${s.ig ? `<a target="_blank" rel="noopener" href="${link(s.ig)}">${ic('insta')}Instagram</a> or ` : ''}<a target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, I am on your website and need some information.'))}">${ic('chat')}WhatsApp</a></span></p></div>`;
  return `${window.TEST ? '<div class="note" role="region" aria-label="Test site">Test site. Changes show here first. Orders and reviews are not saved. <a href="https://aylinlights.pk/">Open the real website</a></div>' : ''}${api.preview ? '<div class="note" role="region" aria-label="Preview">Private preview. Sample lights, pictures and prices. <a href="#admin">Open admin</a></div>' : ''}${s.building !== false ? build : ''}${a.length > 1 ? `<div class="announce" role="region" aria-label="Shop news"><div class="tick${ticking ? '' : ' stop'}">${run(0) + run(1) + run(2) + run(3)}</div><button data-a="tick" aria-label="${ticking ? 'Pause' : 'Play'} messages">${ic(ticking ? 'pause' : 'play')}</button></div>` : a.length ? `<div class="announce one" role="region" aria-label="Shop news">${h(a[0])}</div>` : ''}
  <a class="skip" href="#main" data-a="skip">Skip to the lights</a><header class="top"><button class="ib only-s" data-a="menu" aria-label="Menu">${ic('menu')}</button>
  <a class="brand" href="#home"><img src="static/logo-192.webp" width="56" height="56" alt=""><span>Aylin Lights<small>and Power Supply</small></span></a>
  <nav class="only-l" aria-label="Main"><a href="#shop">All lights</a>${cats().slice(0, 3).map(c => `<a href="#c-${h(c.id)}">${h(c.name)}</a>`).join('')}<a class="tr" href="#room">Try your room</a><a href="#catalog">Catalogs</a><a href="#help">Help</a></nav>
  <form class="find" data-f="find" role="search">${ic('search')}<input id="q" type="search" placeholder="Search lights" aria-label="Search lights" value="${h(f.q)}" autocomplete="off"><div id="sug" hidden></div></form><a class="tryb only-s" href="#room">Try your room</a>
  <a class="ib hh" href="#saved" aria-label="Saved lights">${ic('heart')}</a><button class="ib${me ? ' in' : ''}" data-a="account" aria-label="${me ? `Your account, ${h(first())}` : 'Sign in'}">${ic('person')}</button><button class="ib" data-a="cart" aria-label="Cart, ${n} items">${ic('cart')}<b id="cn"${n ? '' : ' hidden'}>${n}</b></button></header>`;
}
const flow = (l, x) => l.length < 5 ? '' : `<section class="stage" aria-label="Lights in the spotlight"><h2>${h(x.title)}</h2>${words(x)}<div class="flow" id="flow" tabindex="0" role="region" aria-label="Spotlight, scroll sideways">${l.map(p => `<a href="#p-${h(p.id)}"><div class="pic">${photo(p) ? `<img src="${src(small(photo(p)))}" alt="" width="440" height="520" loading="lazy" decoding="async">` : ic('photo')}</div><b>${h(p.name)}</b><span>${price(p)}</span></a>`).join('')}</div><div class="arrows"><button class="ib" data-a="flow" data-by="-1" aria-label="Previous light">${ic('left')}</button><button class="ib" data-a="flow" data-by="1" aria-label="Next light">${ic('right')}</button><button class="ib" data-a="flowauto" aria-label="${flowAuto ? 'Pause' : 'Play'} spotlight">${ic(flowAuto ? 'pause' : 'play')}</button></div></section>`;
const voice = () => `<section class="wrap"><div class="voice"><div><h2>Bought a light from us?</h2><p>Tell others how it looks in your home.</p>${api.still ? `<a class="btn" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, here is my review: '))}">Write a review</a>` : '<button class="btn" data-a="revopen" data-shop="1">Write a review</button>'}</div><div><h2>Have a suggestion?</h2><p>A light we should stock, or something we can do better. The owner reads every one.</p>${api.still ? `<a class="btn line" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, I have a suggestion: '))}">Send a suggestion</a>` : '<button class="btn line" data-a="sugopen">Send a suggestion</button>'}</div></div></section>`;
const compare = x => { const l = pairOf(x), pic = i => l ? `<img class="cph" src="${src(l[i].url)}" alt="" loading="lazy">` : room(); return `<section class="cmp"><div class="hd2"><h2>${h(x.title)}</h2>${x.text ? `<p>${h(x.text)}</p>` : ''}</div><div class="cmpbox" id="cmp" data-tone="warm" style="--x:50%">${pic(0)}<div class="off">${pic(1)}</div><input type="range" id="cmpr" min="4" max="96" value="50" aria-label="Lights off to lights on"><i></i></div></section>`; };
// TikTok (tt) and YouTube (yt) are hidden for now at the owner's wish. Add them here and in seo.py to bring them back.
const NET = [['ig', 'Instagram'], ['fb', 'Facebook'], ['wa', 'WhatsApp channel']];
const nets = () => NET.filter(([k]) => /^https:/.test(S.settings[k] || ''));
const handle = u => /@[\w.-]+/.exec(u)?.[0] || (/instagram\.com\/([\w.]+)/.exec(u) ? '@' + /instagram\.com\/([\w.]+)/.exec(u)[1] : 'Open page');
function films(x) {
  const l = reels(), s = S.settings; let n = 0; if (!l.length) return '';
  return rail(h(x.title), l.map(x => { const pic = `<img src="${src(small(x.img))}" alt="" width="379" height="677" loading="lazy" decoding="async">`; return x.video ? `<button class="reelc" data-a="watch" data-i="${n++}"><i>${pic}<em class="playb">${ic('play')}</em></i><b>${h(x.title)}</b><span>Play video</span></button>` : `<a class="reelc" target="_blank" rel="noopener" href="${link(x.url)}"><i>${pic}</i><b>${h(x.title)}</b><span>Watch on Instagram</span></a>`; }).join(''), s.ig ? `<a target="_blank" rel="noopener" href="${link(s.ig)}">Follow ${h(handle(s.ig))}</a>` : '', '', words(x));
}
const netBox = x => `<div class="wrap nets"><h2>${h(x.title)}</h2>${x.text ? `<p>${h(x.text)}</p>` : ''}<ul>${nets().map(([k, n]) => `<li><a target="_blank" rel="noopener" href="${link(S.settings[k])}"><i class="qr" data-qr="${h(S.settings[k])}"></i><b>${n}</b><span>${h({ fb: 'Aylinlights', wa: 'Aylin lights and power supply' }[k] || handle(S.settings[k]))}</span></a></li>`).join('')}</ul></div>`;
function insta() { const v = films(sec('videos')), n = nets().length ? netBox(sec('social')) : ''; return v || n ? `<div class="social">${v}${n}</div>` : ''; }
function footer(home) {
  const s = S.settings;
  return `${home ? '' : askBox()}
  <footer><div class="fb"><img src="static/logo-512.webp" width="150" height="150" alt="Aylin Lights and Power Supply" loading="lazy"><p>Lighting your home, powering your moments</p></div>
  <div><h3>Shop</h3><a href="#shop">All lights</a>${SRV ? `<a href="${BASE}designs/">Designs</a>` : ''}<a href="#catalog">Catalogs</a>${cats().slice(0, 6).map(c => `<a href="#c-${h(c.id)}">${h(c.name)}</a>`).join('')}</div>
  <div><h3>Help</h3>${api.still ? '' : '<a href="#track">Track your order</a>'}<a href="#help">Delivery and contact</a><a href="#room">Try lights in your room</a><a href="#guide">Lighting guides</a><a href="#tones">Choose a light colour</a><a href="#saved">Saved lights</a><a href="#privacy">Privacy policy</a></div>
  <div><h3>Contact</h3><a href="tel:${h((s.phone || '').replace(/\s/g, ''))}">${h(s.phone)}</a><a href="mailto:${h(s.email)}">${h(s.email)}</a><span>${h(s.address)}</span>
  <p class="soc">${nets().map(([k, n]) => `<a target="_blank" rel="noopener" href="${link(s[k])}">${n}</a>`).join('')}</p></div></footer>
  <button class="totop" data-a="top" aria-label="Back to the top" hidden>${ic('up')}</button><aside aria-label="Chat"><a class="float" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" href="${h(wa('Hello Aylin Lights'))}">${ic('chat')}<span>WhatsApp</span></a></aside>`;
}

/* ---------- the room ---------- */
function room() {
  const cr = (x, y, a, b, w) => {
    let d = ''; for (let i = 0; i < 40; i++) { const t = i / 20 * Math.PI, X = x + a * Math.cos(t), Y = y + b * Math.sin(t); d += `<path d="M${X - 5} ${Y + 9}l5 ${38 + 10 * Math.sin(t)}l5-${38 + 10 * Math.sin(t)}z" fill="#fff4d8" opacity="${(.3 + .25 * Math.sin(t)).toFixed(2)}"/>`; }
    const e = `cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none"`;
    return `<ellipse ${e} stroke="var(--tone)" stroke-width="${w * 3}" filter="url(#hb)" class="lit" opacity=".8"/>${d}<ellipse ${e} stroke="url(#hg)" stroke-width="${w + 8}"/><ellipse cx="${x}" cy="${y + 5}" rx="${a}" ry="${b}" fill="none" stroke="#6d5a35" stroke-width="${w * .5}"/><ellipse cx="${x}" cy="${y + 5}" rx="${a}" ry="${b}" fill="none" stroke="var(--core)" stroke-width="${w * .5}" class="lit"/>`;
  };
  const wall = x => `<g class="lit"><path d="M${x - 16} 330L${x + 16} 330L${x + 110} 90L${x - 110} 90Z" fill="url(#hu)" filter="url(#hb)"/><path d="M${x - 16} 470L${x + 16} 470L${x + 110} 710L${x - 110} 710Z" fill="url(#hd)" filter="url(#hb)"/></g><rect x="${x - 17}" y="330" width="34" height="140" rx="4" fill="url(#hg)"/><rect x="${x - 15}" y="327" width="30" height="5" fill="var(--core)" class="lit"/><rect x="${x - 15}" y="468" width="30" height="5" fill="var(--core)" class="lit"/>`;
  const panel = (x, w) => `<rect x="${x}" y="150" width="${w}" height="480" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="7"/><rect x="${x + 4}" y="154" width="${w}" height="480" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="3"/>`;
  return `<svg class="room" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <linearGradient id="hg" x1="0" x2="1"><stop stop-color="#6b4a16"/><stop offset=".3" stop-color="#f3d990"/><stop offset=".6" stop-color="#a9782a"/><stop offset="1" stop-color="#4d340e"/></linearGradient>
  <radialGradient id="hh"><stop class="t" stop-opacity=".8"/><stop offset=".4" class="t" stop-opacity=".26"/><stop offset="1" class="t" stop-opacity="0"/></radialGradient>
  <linearGradient id="hd" x1="0" x2="0" y1="0" y2="1"><stop class="t" stop-opacity=".85"/><stop offset="1" class="t" stop-opacity="0"/></linearGradient><linearGradient id="hu" x1="0" x2="0" y1="1" y2="0"><stop class="t" stop-opacity=".85"/><stop offset="1" class="t" stop-opacity="0"/></linearGradient>
  <filter id="hb" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16"/></filter></defs>
  <rect width="1600" height="900" fill="#3a2d22"/><rect width="1600" height="60" fill="#241b14"/>
  <g class="lit"><rect y="52" width="1600" height="26" fill="var(--tone)" filter="url(#hb)"/><rect y="60" width="1600" height="230" fill="url(#hd)" opacity=".55"/><rect y="60" width="1600" height="4" fill="var(--core)"/></g>
  ${panel(60, 440)}${panel(620, 170)}${panel(850, 400)}${panel(1310, 170)}<ellipse class="lit" cx="1050" cy="330" rx="620" ry="480" fill="url(#hh)"/>
  ${wall(705)}${wall(1395)}
  <path d="M0 690H1600V900H0Z" fill="#1d140d"/><path d="M0 690H1600" stroke="#0c0805" stroke-width="10"/><ellipse class="lit" cx="1050" cy="850" rx="560" ry="80" fill="var(--tone)" opacity=".3" filter="url(#hb)"/>
  <g><path d="M790 570Q790 540 822 540H1278Q1310 540 1310 570V700H790Z" fill="#1d160c"/><path d="M750 625Q750 595 786 595Q822 595 822 628V690H1278V628Q1278 595 1314 595Q1350 595 1350 625V775H750Z" fill="#2e2413"/><path d="M822 680H1278V730H822Z" fill="#3a2e19"/><path d="M1050 680V730" stroke="#1d160c" stroke-width="4"/><path d="M850 590h92v88h-92z" fill="#c8903f" transform="rotate(-9 896 634)"/><path d="M1160 592h88v86h-88z" fill="#e9dcc0" transform="rotate(8 1204 634)"/><path d="M790 775v34M1310 775v34" stroke="#a9782a" stroke-width="10"/></g>
  <path d="M1050 0V210M1010 0L880 212M1090 0L1220 212" stroke="#a9782a" stroke-width="3" fill="none"/><path d="M1050 210V390" stroke="#a9782a" stroke-width="3"/><rect x="980" width="140" height="18" rx="4" fill="#a9782a"/>
  ${cr(1050, 235, 225, 52, 17)}${cr(1050, 400, 132, 32, 14)}</svg>`;
}
const toneBtns = () => Object.entries(TONES).map(([k, [n, t]]) => `<button data-a="tone" data-t="${k}" aria-pressed="${tone === k}">${n}<small>${t}</small></button>`).join('');

/* The home page is a list of sections. The owner renames, hides and moves them in admin (Front page), adds
   photos and videos to any of them, and makes new ones. What he has not touched keeps the words below. */
const HOME = [['hero', 'Top of the page', ''], ['cats', 'Shop by category', ''], ['try', 'Try lights in your room', 'Type the size of your room or use its photo. Put our lights on the ceiling and walls, and see how many fit.'], ['spot', 'In the spotlight', ''], ['picks', 'Our best lights', ''], ['sale', 'On sale now', ''], ['insta', 'New on our Instagram', 'Our latest posts. Tap one to watch it.'], ['tones', 'Warm, natural or white light?', ''], ['new', 'New lights', ''], ['compare', 'See what the right light does', 'Drag the handle across the room.'], ['designs', 'Find a design', ''], ['catalogs', 'Our 2027 catalogs', ''], ['reviews', 'What customers say', 'Bought a light from us? Tell others how it looks in your home.'], ['idea', 'Have a suggestion?', 'A light we should stock, or something we can do better. The owner reads every one.'], ['videos', 'Watch our lights', ''], ['social', 'Find us everywhere', 'Scan a code with your phone camera, or tap it.'], ['ask', 'Not sure which light fits your room?', 'Send us a photo of the room on WhatsApp. We will tell you which lights suit it and what they cost.']];
function sections(s = S.settings) {
  const l = (s.home || []).filter(x => x.k.startsWith('x-') || HOME.some(d => d[0] === x.k)).map(x => ({ ...x }));
  HOME.forEach(([k], i) => { if (!l.some(x => x.k === k)) { const at = i ? l.findIndex(x => x.k === HOME[i - 1][0]) + 1 : 0; l.splice(at, 0, { k, on: true }); } });
  const first = l.findIndex(x => x.k === 'hero'); l.unshift(...l.splice(first, 1));
  return l.map(x => { const d = HOME.find(d => d[0] === x.k) || ['', '', '']; return { media: [], ...x, title: x.k === 'hero' ? s.heroTitle : x.title || d[1], text: x.k === 'hero' ? s.heroText : x.text ?? d[2] }; });
}
const sec = k => sections().find(x => x.k === k);
// The owner's photos and videos in a section: one is wide, more than one can be scrolled.
const shots = (m, t) => m?.length ? `<div class="shots2${m.length > 1 ? ' many' : ''}"${m.length > 1 ? ` tabindex="0" role="region" aria-label="Pictures, ${h(t)}"` : ''}>${m.map(x => `<figure>${x.type === 'video' ? `<video src="${src(x.url)}"${x.img ? ` poster="${src(x.img)}"` : ''} data-idle controls playsinline preload="${x.img ? 'none' : 'metadata'}" aria-label="Video, ${h(t)}"></video><button class="playb" data-a="playhere" aria-label="Play the video">${ic('play')}</button>` : `<img src="${src(x.url)}" alt="${h(t)}" loading="lazy" decoding="async">`}</figure>`).join('')}</div>` : '';
const words = x => x.text ? `<p class="sub">${h(x.text)}</p>` : '';
const goTo = x => x.link ? `<a class="btn" href="#${h(x.link)}">${h(x.label || 'See more')}</a>` : '';
const askBox = (x = sec('ask')) => `<section class="ask" aria-label="Get advice"><div><h2>${h(x.title)}</h2>${x.text ? `<p>${h(x.text)}</p>` : ''}</div><a class="btn" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, I need help choosing a light. I am sending a photo of my room.'))}">${ic('chat')}Send a photo</a></section>`;
const igName = () => (/instagram\.com\/([\w.]+)/.exec(S.settings.ig || '') || [])[1];
const part = {
  cats: x => rail(h(x.title), cats().map(c => `<a class="cat" href="#c-${h(c.id)}"><div class="pic">${cpic(c) ? `<img src="${src(small(cpic(c)))}" alt="" width="180" height="180" loading="lazy" decoding="async">` : ic('photo')}</div><span>${h(c.name)}</span></a>`).join(''), '', 'catrail', words(x)),
  spot: (x, c) => flow((c.pick.length > 4 ? c.pick : c.rest).slice(0, 9), x),
  picks: (x, c) => !S.products.length ? `<section class="wrap empty"><h2>New lights are on their way</h2><p>Message us on WhatsApp to see what is in stock today.</p></section>` : c.pick.length ? rail(h(x.title), c.pick.slice(0, 12).map(p => card(p)).join(''), `<a href="#shop">See all ${S.products.length}</a>`, 'three', words(x)) : '',
  sale: (x, c) => c.sale.length > 1 ? rail(h(x.title), c.sale.slice(0, 12).map(p => card(p)).join(''), '<a href="#sale">See all</a>', '', words(x)) : '',
  // Instagram's own profile frame: it always holds the newest posts, so nothing has to be added here. We show its first row of three.
  insta: x => !igName() ? '' : `<section class="wrap igs"><div class="hd"><h2>${h(x.title)}</h2><a target="_blank" rel="noopener" href="${link(S.settings.ig)}">Follow @${h(igName())}</a></div>${words(x)}<div class="igbox"><iframe src="https://www.instagram.com/${h(igName())}/embed/" title="Our three newest Instagram posts" loading="lazy" scrolling="no"></iframe></div></section>`,
  try: x => `<section class="wrap"><div class="voice one tryit"><div><h2>${h(x.title)}</h2>${words(x)}<a class="btn" href="#room">Start with my room</a></div><a href="#room" tabindex="-1" aria-hidden="true"><img src="static/room-cover.webp" alt="" width="900" height="605" loading="lazy" decoding="async"></a></div></section>`,
  tones: x => tones(x),
  new: (x, c) => c.rest.length && (!c.pick.length || c.rest.length > 4) ? rail(h(x.title), c.rest.slice(0, 12).map(p => card(p)).join(''), '<a href="#shop">See all</a>', c.pick.length ? '' : 'three', words(x)) : '',
  compare: x => compare(x),
  designs: x => SRV ? `<section class="wrap"><div class="hd"><h2>${h(x.title)}</h2><a href="${BASE}designs/">See all designs</a></div>${words(x)}${looks()}</section>` : '',
  catalogs: x => `<section class="wrap home3"><div class="hd"><h2>${h(x.title)}</h2><a href="#catalog">See all three</a></div>${words(x)}${books()}</section>`,
  reviews: x => { const b = api.still ? `<a class="btn" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, here is my review: '))}">Write a review</a>` : '<button class="btn" data-a="revopen" data-shop="1">Write a review</button>', l = [...S.reviews].sort((a, b) => b.at - a.at).slice(0, 12);
    return `${l.length ? rail(h(x.title), l.map(rev(true)).join(''), '', '', words(x)) : `<section class="wrap"><h2 class="lone">${h(x.title)}</h2>${words(x)}</section>`}<div class="wrap under">${b}</div>`; },
  idea: x => `<section class="wrap"><div class="voice one"><div><h2>${h(x.title)}</h2>${x.text ? `<p>${h(x.text)}</p>` : ''}${api.still ? `<a class="btn line" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights, I have a suggestion: '))}">Send a suggestion</a>` : '<button class="btn line" data-a="sugopen">Send a suggestion</button>'}</div></div></section>`,
  videos: x => { const v = films(x); return v && `<div class="social">${v}</div>`; },
  social: x => nets().length ? `<div class="social">${netBox(x)}</div>` : '',
  ask: x => askBox(x)
};
const block = (x, c) => {
  if (x.on === false || x.k === 'hero') return '';
  if (x.k.startsWith('x-')) return x.media.length === 1 ? `<section class="wrap own"><div class="beside">${shots(x.media, x.title)}<div><h2>${h(x.title)}</h2>${words(x)}${goTo(x)}</div></div></section>` : `<section class="wrap own"><h2>${h(x.title)}</h2>${words(x)}${shots(x.media, x.title)}${goTo(x)}</section>`;
  const body = part[x.k](x, c); // the compare section uses two photos in its own way
  return body && x.media.length && !(x.k === 'compare' && pairOf(x)) ? `${body}<div class="wrap under">${shots(x.media, x.title)}</div>` : body;
};
const pairOf = x => { const l = (x.media || []).filter(m => m.type !== 'video'); return l.length > 1 ? l : null; };

/* ---------- search ---------- */
// Finds a light by its whole name, part of it, a small spelling mistake or the Urdu word, in the shop and in the catalogs.
const split = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean), stem = w => w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
const SAME = Object.fromEntries(Object.entries({ chandelier: 'fanoos fanous fanus fanooz phanoos jhoomar jhumar jhoomer jhumer jhomar shandelier chandler chandlier chandelure فانوس جھومر', wall: 'deewar dewar diwar deewaar دیوار', hanging: 'latkan latkne latakne latkany', glass: 'sheesha shisha sheeshay شیشہ', crystal: 'kristal cristal krystal کرسٹل', round: 'gol goal', gold: 'golden sunehri sunheri sona', black: 'kala kali kaala siyah', white: 'safaid safed sufaid', outdoor: 'bahar gate garden', staircase: 'stairs stair seerhi sirhi seedhi', bedroom: 'bedside bed', dining: 'dinning', vanity: 'mirror washroom bathroom', globe: 'ball' }).flatMap(([k, v]) => v.split(' ').map(x => [stem(x), k])));
const SKIP = new Set('light lights lite lamp lamps batti batiyan the a an and for with of in ka ki ke wali wala wale mein me se aur pictures price rate'.split(' '));
const far = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const near = (w, x) => { if (w === x) return 10; if (w.length > 1 && x.startsWith(w)) return 8; if (w.length > 4 && x.includes(w)) return 6; const m = w.length > 7 ? 2 : w.length > 3 ? 1 : 0; return m && w[0] === x[0] && (far(w, x, m) <= m || (x.length > w.length && far(w, x.slice(0, w.length), m) <= m)) ? 5 : 0; };
const rank = (q, l, words) => {
  let w = split(q).map(stem); const key = w.filter(x => !SKIP.has(x)); if (key.length) w = key; if (!w.length) return { all: [], some: [] };
  const all = [], some = [], phrase = split(q).join(' ');
  for (const x of l) {
    const [a, b] = words(x).map(s => split(s).map(stem)); let n = 0, got = 0;
    for (const t of w) { const best = y => Math.max(0, ...a.map(k => near(y, k)), ...b.map(k => near(y, k) * .4)), m = Math.max(best(t), SAME[t] ? best(SAME[t]) * .9 : 0); if (m) { got++; n += m; } }
    if (!got) continue; const name = split(words(x)[0]).join(' '); if (name === phrase) n += 50; else if (name.includes(phrase)) n += 15;
    (got === w.length ? all : some).push([n - a.length * .1, x]);
  }
  const by = l => l.sort((a, b) => b[0] - a[0]).map(x => x[1]); return { all: by(all), some: by(some).slice(0, 12), top: Math.max(0, ...(all.length ? all : some).map(x => x[0])) };
};
const wordsOf = p => [p.name, [p.desc, S.categories.find(c => c.id === p.cat)?.name, ...(p.variants || []).map(v => v.n), ...(p.glasses || []).map(g => g.n)].join(' ')];
let BOOK = null; // the lights of the catalogs, fetched when someone starts to search
const book = () => SRV && !BOOK && (BOOK = [], fetch('static/designs/designs.json').then(r => r.json()).then(l => { BOOK = l.flatMap(g => g.lights.map(x => ({ ...x, g: g.id, kind: g.name }))); if (f.q && route() === 'shop') keep(draw); suggest(); }).catch(() => { BOOK = null; }));
const inBook = q => { const r = rank(q, BOOK || [], x => [x.name, `${x.code} ${x.kind} ${x.text} ${x.img.slice(0, -5).split('-').slice(-2).join(' ')}`]), one = l => l.filter((x, i) => l.findIndex(y => y.img === x.img) === i); return { all: one(r.all), some: one(r.some), top: r.top }; };
const toBook = x => `${BASE}designs/${x.g}/#${x.img.slice(0, -5)}`;
const bookCard = x => `<article class="card fb2"><a href="${toBook(x)}"><div class="pic"><img src="static/designs/${h(x.img)}" alt="${h(x.name)}" width="${x.w}" height="${x.h}" loading="lazy" decoding="async"></div><h2 class="cn">${h(x.name)}</h2><p class="mut">${h(x.code)}</p></a><a class="lk" target="_blank" rel="noopener" href="${h(wa(`Hello Aylin Lights, please tell me the price of ${x.name}, ${x.code}.`))}">Ask the price</a></article>`, foundBook = l => `<div class="grid">${l.map(bookCard).join('')}</div>`;
function suggest() {
  const i = $('#q'), b = $('#sug'); if (!i || !b) return; const q = i.value.trim(); if (q.length < 2 || document.activeElement !== i) { b.hidden = true; return; }
  const p = rank(q, S.products, wordsOf), d = inBook(q), n = p.all.length + d.all.length, k = n ? 'all' : 'some', own = p[k].map(x => [x]), cat = d[k].map(x => [null, x]), l = d.top > p.top ? [...cat.slice(0, 4), ...own, ...cat.slice(4)] : [...own, ...cat];
  if (n && n < 4) l.push(...p.some.slice(0, 2).map(x => [x]), ...d.some.slice(0, 4).map(x => [null, x]));
  b.hidden = !l.length && !BOOK?.length; b.innerHTML = `${l.length ? `${n ? '' : '<p>Names close to this</p>'}${l.slice(0, 6).map(([x, y]) => x ? `<a href="#p-${h(x.id)}"><img src="${src(small(photo(x)))}" alt="" width="44" height="52"><span>${h(x.name)}<small>${price(x)}</small></span></a>` : `<a href="${toBook(y)}"><img src="static/designs/${h(y.img)}" alt="" width="44" height="52"><span>${h(y.name)}<small>${h(y.code)}</small></span></a>`).join('')}${n > 6 ? `<button class="lk">See all ${n} results</button>` : ''}` : '<p>No light has this name. Press Enter to ask us.</p>'}`; wire(b);
}

/* ---------- views ---------- */
const PRIVACY = [["What we keep", "When you order: your name, mobile number, email if you give it, city, address and what you ordered. When you sign in: your name and your mobile number or email. When you write a review or a suggestion: your name, mobile number and your words."], ["Continue with Google", "If you sign in with Google, we receive only your name and email address. We never see your Google password, your mails, your contacts or anything else in your account."], ["What we use it for", "To confirm and deliver your order, to answer you, and to show your review with your first name only. We send offers only if you said yes to them. To stop them, reply STOP."], ["Who can see it", "Only the shop. We keep it in the shop's own private Google Sheet. We do not sell it or give it to anyone, except your name, number and address to the courier who brings your order."], ["On your device", "Your cart, your saved lights and your sign in stay in your own browser. Clearing your browser removes them. Our home page shows our Instagram posts, and Instagram may use its own cookies there."], ["See or delete your details", "Message us on WhatsApp or write to our email, and we will show you what we have or delete it."]]; // the same words are in seo.py
const V = {
  room: () => '<div id="planner"><section class="wrap empty"><h1>Try lights in your room</h1><p role="status">Opening the room</p></section></div>',
  privacy: () => `<section class="wrap guide"><article><h1>Privacy policy</h1>${PRIVACY.map(([a, b]) => `<h2>${h(a)}</h2><p>${h(b)}</p>`).join('')}<p><a href="tel:${h((S.settings.phone || '').replace(/\s/g, ''))}">${h(S.settings.phone)}</a>, <a href="mailto:${h(S.settings.email)}">${h(S.settings.email)}</a></p></article></section>`,
  home() {
    const s = S.settings, top = sec('hero'), m = top.media[0], sl = [...S.slides].sort((a, b) => a.sort - b.sort), c = { pick: S.products.filter(p => p.featured), rest: [...S.products].sort((a, b) => b.at - a.at), sale: S.products.filter(p => p.disc && from(p)[0] != null && !sold(p)) };
    const drawn = top.on !== false || !sl.length, pic = m || { url: innerWidth > 760 ? 'static/slides/royal.webp' : 'static/slides/royal-600.webp' }, still = pic.type === 'video' ? pic.img : pic.url;
    const n = sl.length + drawn;
    return `<section class="show" aria-roledescription="carousel" aria-label="Featured"><div class="track" id="track" tabindex="0">
    ${drawn ? `<div class="hero real${lit ? '' : ' off'}" data-tone="${tone}" role="group" aria-label="1 of ${n}">${still ? `<img class="amb" src="${src(still)}" alt="" aria-hidden="true">` : ''}${pic.type === 'video' ? `<video class="sv ph" src="${src(pic.url)}"${still ? ` poster="${src(still)}"` : ''} muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : `<img class="ph" src="${src(pic.url)}" alt="${m ? '' : 'Royal Pyramid Crystal Chandelier, lights on'}" fetchpriority="high">`}<div class="say"><h1>${h(s.heroTitle)}</h1><p>${h(s.heroText)}</p><a class="btn" href="#shop">Shop all lights</a></div>
    <div class="plate" role="group" aria-label="Room lights"><button class="sw" data-a="sw" aria-pressed="${lit}">${ic('power')}<span>${lit ? 'Switch off' : 'Switch on'}</span></button>${toneBtns()}</div></div>` : ''}
    ${sl.map((x, i) => { const H = !drawn && !i ? 'h1' : 'h2'; return `<div class="hero slide" role="group" aria-label="${i + 1 + drawn} of ${n}"><div class="say"><${H}>${h(x.title)}</${H}>${x.text ? `<p>${h(x.text)}</p>` : ''}${goTo(x)}</div>${x.video ? `<video class="sv" src="${src(x.video)}" poster="${src(x.img)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : `<img src="${src(x.img)}" alt="" ${i || drawn ? 'loading="lazy" ' : ''}decoding="async">`}<button class="lamp2" data-a="ssw" aria-pressed="true">${ic('power')}<span>Lights off</span></button></div>`; }).join('')}</div>
    ${n > 1 ? `<div class="dots${auto ? ' run' : ''}"><button class="ib" data-a="turn" data-by="-1" aria-label="Previous slide">${ic('left')}</button>${Array.from({ length: n }, (_, i) => `<button class="dot" data-a="slideto" data-i="${i}" aria-label="Slide ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('')}<button class="ib" data-a="turn" data-by="1" aria-label="Next slide">${ic('right')}</button><button class="ib" data-a="auto" aria-label="${auto ? 'Pause' : 'Play'} slides">${ic(auto ? 'pause' : 'play')}</button></div>` : ''}</section>
    ${sections().map(x => block(x, c)).join('\n')}`;
  },
  shop(cat, sale) {
    const c = S.categories.find(c => c.id === cat), hit = f.q.trim() && rank(f.q, S.products, wordsOf), bk = hit && !cat && !sale && !f.tone ? inBook(f.q) : null, close = hit && !hit.all.length && !bk?.all.length, got = hit && (close ? hit.some : hit.all); if (hit) book();
    let l = S.products.filter(p => (!c || p.cat === cat) && (!sale || (p.disc && from(p)[0] != null)) && (!f.tone || p.tones?.includes(f.tone)) && (!hit || got.includes(p)));
    const n = p => from(p)[0] ?? Infinity, bd = bk ? close ? bk.some : bk.all : [], like = bk && !close && l.length + bd.length < 4 ? [...hit.some.slice(0, 4).map(p => card(p)), ...bk.some.slice(0, 8).map(bookCard)] : [];
    if (hit && f.sort === 'new') l.sort((a, b) => got.indexOf(a) - got.indexOf(b)); else l.sort({ new: (a, b) => b.at - a.at, low: (a, b) => n(a) - n(b), high: (a, b) => (from(b)[0] ?? -1) - (from(a)[0] ?? -1) }[f.sort]);
    return `<section class="wrap list"><h1>${h(c?.name || (sale ? 'On sale' : '') || (f.q ? `Results for ${f.q}` : 'All lights'))}</h1>
    <div class="chips"><a href="#shop"${c || sale ? '' : ' aria-current="page"'}>All</a><a href="#sale"${sale ? ' aria-current="page"' : ''}>On sale</a>${cats().map(x => `<a href="#c-${h(x.id)}"${x.id === cat ? ' aria-current="page"' : ''}>${h(x.name)}</a>`).join('')}</div>
    <div class="bar"><span>${l.length + bd.length} ${l.length + bd.length === 1 ? 'light' : 'lights'}${f.q ? ` <button class="lk" data-a="clearq">Clear search</button>` : ''}</span><label>Light colour <select id="ftone"><option value="">Any</option>${Object.entries(TONES).map(([k, [n]]) => `<option value="${k}"${f.tone === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Sort <select id="fsort">${[['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map(([k, n]) => `<option value="${k}"${f.sort === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
    ${close && (l.length || bd.length) ? '<p class="sub near">No light has exactly this name. These are the closest ones.</p>' : ''}${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : bd.length ? '' : bk && BOOK && !BOOK.length ? '<p class="empty" role="status">Looking in our catalogs</p>' : c && !f.q && !f.tone ? `<div class="empty"><h2>Ask us for ${h(c.name.toLowerCase())}</h2><p>We are still adding these to the website. Message us and we will send you pictures and prices.</p><a class="btn" target="_blank" rel="noopener" href="${h(wa(`Hello Aylin Lights, please send me pictures and prices of ${c.name.toLowerCase()}.`))}">${ic('chat')}Ask on WhatsApp</a></div>` : `<div class="empty"><h2>No lights match</h2><p>Try another category or light colour, or ask us on WhatsApp. We may have it in the shop.</p><button class="btn" data-a="reset">Show all lights</button></div>`}${bd.length ? `<div class="hd lk2"><h2>From our 2027 catalogs</h2><span class="mut">${bd.length} ${bd.length === 1 ? 'design' : 'designs'}</span></div>${foundBook(bd)}` : ''}${like.length ? `<div class="hd lk2"><h2>Similar lights</h2></div><div class="grid">${like.join('')}</div>` : ''}${c && CAT_TEXT[cat] && !f.q ? `<div class="cattext"><h2>Choosing ${h(c.name.toLowerCase().replace(/^(cob|led)/, x => x.toUpperCase()).replace('smd', 'SMD'))}</h2><p>${h(CAT_TEXT[cat].text)}</p><p><a href="#guide">Read our lighting guides</a></p></div>` : ''}${c && !f.q && SRV && looks(cat) ? `<div class="hd lk2"><h2>More designs from our 2027 catalogs</h2><a href="${BASE}designs/">See all designs</a></div>${looks(cat)}` : ''}</section>`;
  },
  catalog: () => `<section class="wrap books"><h1>Catalogs</h1><p class="mut">Open one like a notebook and turn the pages. Every light has a number: send it to us on WhatsApp and we tell you the price.</p>${books(true)}</section>`,
  guide(id) {
    const g = GUIDES.find(g => g.id === id), rest = GUIDES.filter(x => x !== g), list = l => `<ul class="gds">${l.map(x => `<li><a href="#guide-${x.id}"><b>${h(x.name)}</b><span>${h(x.desc)}</span></a></li>`).join('')}</ul>`;
    if (!g) return id ? V.lost() : `<section class="wrap guide"><h1>Lighting guides</h1>${list(GUIDES)}</section>`;
    const l = S.products.filter(p => !g.cat || p.cat === g.cat).slice(0, 4);
    return `<section class="wrap guide"><nav class="crumb" aria-label="Where you are"><a href="#guide">Lighting guides</a></nav><article><h1>${h(g.name)}</h1>${g.body.map(([a, b]) => `<h2>${h(a)}</h2><p>${h(b)}</p>`).join('')}<a class="btn" target="_blank" rel="noopener" href="${h(wa(`Hello Aylin Lights, I read your guide "${g.name}" and need help choosing.`))}">${ic('chat')}Ask us on WhatsApp</a></article>${l.length ? `<h2>Lights to look at</h2><div class="grid">${l.map(p => card(p)).join('')}</div>` : ''}<h2>More guides</h2>${list(rest)}</section>`;
  },
  product(id) {
    const p = P(id);
    if (!p && waiting()) return hold;
    if (!p) return `<section class="wrap empty"><h1>This light is no longer here</h1><p>It may be sold out or renamed.</p><a class="btn" href="#shop">Shop all lights</a></section>`;
    if (cur.id !== id) { tell('ViewContent', { content_ids: [id], content_type: 'product', value: from(p)[0], currency: 'PKR' }); seen = [id, ...seen.filter(x => x !== id)].slice(0, 13); store.set('seen', seen); }
    if (cur.id !== id) Object.assign(cur, { id, variant: p.variants?.[0]?.n || '', tone: p.tones?.[0] || '', qty: 1, parts: calc.firstParts(p) });
    if (p.glasses?.length && !cur.parts) cur.parts = calc.firstParts(p); if (p.variants?.length && !p.variants.some(v => v.n === cur.variant)) cur.variant = p.variants[0].n; // the live list can arrive after the page
    const old = seen.filter(x => x !== id).map(P).filter(Boolean).slice(0, 12), st = starsOf(id), rv = S.reviews.filter(r => r.product === id), url = SRV ? location.origin + path('p-' + id) : '';
    const c = S.categories.find(c => c.id === p.cat), now = calc.build(p, cur), pr = now.price, more = S.products.filter(x => x.cat === p.cat && x.id !== id).concat(S.products.filter(x => x.cat !== p.cat && x.featured)).slice(0, 4);
    const ask = wa(`Hello Aylin Lights, I want to ask about ${p.name}${p.sku ? ` (${p.sku})` : ''}${now.label ? `, ${now.label}` : ''}.`);
    return `<section class="wrap pd"><nav class="crumb" aria-label="Where you are"><a href="#shop">All lights</a>${c ? `<a href="#c-${h(c.id)}">${h(c.name)}</a>` : ''}</nav><div class="two">
    <div class="gal"><div class="reel" id="reel" tabindex="0" aria-label="Photos and videos">${(p.media || []).map((m, i) => `<figure>${m.type === 'video' ? `<video src="${src(m.url)}"${m.img ? ` poster="${src(small(m.img))}"` : ''} data-idle controls playsinline preload="${m.img ? 'none' : 'metadata'}" aria-label="Video of ${h(p.name)}"></video><button class="playb" data-a="playhere" aria-label="Play the video">${ic('play')}</button>` : `<img src="${src(m.url)}" width="700" height="700" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} alt="${h(p.name)}${i ? `, view ${i + 1}` : ''}">`}</figure>`).join('') || `<figure>${ic('photo')}</figure>`}</div>
    ${p.media?.length > 1 ? `<div class="thumbs">${p.media.map((m, i) => `<button data-a="thumb" data-i="${i}" aria-label="${m.type === 'video' ? 'Video' : 'Photo'} ${i + 1}">${m.type === 'video' ? `${m.img ? `<img src="${src(small(m.img))}" alt="">` : ''}${ic('play')}` : `<img src="${src(small(m.url))}" alt="">`}</button>`).join('')}</div>` : ''}</div>
    <div class="buy"><div class="nm"><h1>${h(p.name)}</h1>${heart(p)}</div>${st ? `<p class="rate">${stars(st[0])} ${st[1]} ${st[1] === 1 ? 'review' : 'reviews'}</p>` : ''}<p class="big">${pr == null ? '<span class="price">Ask for price</span>' : `<span class="price${now.list > pr ? ' cut' : ''}">${rs(pr)}</span>${now.list > pr ? ` <s>${rs(now.list)}</s> <b class="flag sale in">${offText(p)}</b>` : ''}`}</p>${now.list > pr ? `<p class="ok" id="save">You save ${rs((now.list - pr) * cur.qty)}</p>` : ''}
    ${p.variants?.length ? `<fieldset><legend>${h(p.optName || 'Size')}</legend><div class="opts">${p.variants.map(x => `<button data-a="var" data-v="${h(x.n)}" aria-pressed="${x.n === cur.variant}">${h(x.n)}</button>`).join('')}</div></fieldset>` : ''}
    ${p.glasses?.length ? glassBox(p, now) : ''}
    ${p.tones?.length ? `<fieldset><legend>Light colour</legend><div class="opts">${p.tones.filter(t => TONES[t]).map(t => `<button data-a="ptone" data-t="${t}" aria-pressed="${t === cur.tone}"><i style="background:${TONES[t][2]}"></i>${TONES[t][0]} ${TONES[t][1]}</button>`).join('')}</div></fieldset>` : ''}
    ${sold(p) ? '<p class="stock no">Sold out right now. Ask us when it is back.</p>' : p.stock != null && p.stock <= 5 ? `<p class="stock">Only ${p.stock} left</p>` : ''}
    ${pr != null && !sold(p) ? `<div class="act"><div class="qty"><button data-a="q-" aria-label="One less">${ic('minus')}</button><output id="qty">${cur.qty}</output><button data-a="q+" aria-label="One more">${ic('plus')}</button></div><button class="btn" data-a="add">Add to cart</button></div><button class="btn ghost" data-a="now">Buy now</button>` : ''}
    <a class="btn ${pr == null ? '' : 'line'}" target="_blank" rel="noopener" href="${h(ask)}">${ic('chat')}Ask on WhatsApp</a>
    ${clipOf(p) ? `<button class="btn line" data-a="watch" data-p="${h(p.id)}">${ic('play')}Watch the video</button>` : reelOf(p)?.url ? `<a class="btn line" target="_blank" rel="noopener" href="${link(reelOf(p).url)}">${ic('play')}Watch on Instagram</a>` : ''}
    ${p.desc ? `<p class="desc">${h(p.desc)}</p>` : ''}
    ${p.more ? `<div class="more" id="more">${me && cur.open === id ? '<p class="mut">Loading details</p>' : `<button class="btn line" data-a="more">${ic(me ? 'plus' : 'lock')}See full details</button>${me ? '' : '<p class="mut">Please sign in to see them. It takes a few seconds.</p>'}`}</div>` : ''}
    ${SRV ? `<div class="share"><span>Share</span><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p.name + ' ' + url)}">WhatsApp</a><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">Facebook</a><button class="lk" data-a="share">Copy link</button></div>` : ''}</div></div>
    <div class="revs"><div class="hd"><h2>Reviews</h2>${api.still ? '' : '<button class="btn line" data-a="revopen">Write a review</button>'}</div>${rv.length ? `<div class="revl">${rv.sort((a, b) => b.at - a.at).map(rev()).join('')}</div>` : '<p class="mut">No reviews yet. If you bought this light, tell others how it looks at home.</p>'}</div>
    ${more.length ? `<h2>You may also like</h2><div class="grid">${more.map(p => card(p)).join('')}</div>` : ''}</section>${old.length > 1 ? rail('Seen recently', old.map(p => card(p)).join('')) : ''}`;
  },
  checkout() {
    const l = lines(), s = S.settings, d = { ...(me && { name: me.name, phone: me.phone, email: me.email, city: me.city, address: me.address }), ...Object.fromEntries(Object.entries(store.get('draft', {})).filter(([, v]) => v)) };
    if (waiting()) return hold;
    if (!l.length) return `<section class="wrap empty"><h1>Your cart is empty</h1><p>Add a light and come back here to order it.</p><a class="btn" href="#shop">Shop all lights</a></section>`;
    const towns = 'Lahore,Karachi,Islamabad,Rawalpindi,Faisalabad,Multan,Gujranwala,Sialkot,Peshawar,Quetta,Hyderabad,Bahawalpur,Sargodha,Gujrat,Sahiwal,Sheikhupura,Jhelum,Abbottabad,Rahim Yar Khan,Sukkur'.split(',');
    const fld = (k, n, a = '') => `<label for="o-${k}">${n}<input id="o-${k}" name="${k}" value="${h(d[k])}" ${a}></label>`;
    return `<section class="wrap co"><h1>Checkout</h1><form data-f="order" class="two" novalidate><div class="form">
    <h2>Where should we deliver?</h2>${fld('name', 'Full name', 'autocomplete="name" required maxlength="80"')}${fld('phone', 'Mobile number', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="0300 1234567" required')}${fld('email', 'Email, if you have one', 'type="email" autocomplete="email" maxlength="120"')}${fld('city', 'City', 'autocomplete="address-level2" list="towns" required maxlength="60"')}<datalist id="towns">${towns.map(t => `<option value="${t}">`).join('')}</datalist>
    <label for="o-address">Full address<textarea id="o-address" name="address" rows="3" autocomplete="street-address" required maxlength="300">${h(d.address)}</textarea></label>
    <label for="o-note">Note for us, if any<textarea id="o-note" name="note" rows="2" maxlength="500">${h(d.note)}</textarea></label>
    <h2>How will you pay?</h2><div class="pays">${(s.pays || []).map((p, i) => `<label><input type="radio" name="pay" value="${h(p.id)}"${((s.pays.some(x => x.id === d.pay) ? d.pay === p.id : !i)) ? ' checked' : ''}><span><b>${h(p.name)}</b>${p.id === 'cod' ? 'Pay when your lights arrive.' : 'We show the account and QR code after you order.'}</span></label>`).join('')}</div>
    ${api.still ? '' : `<label class="tick"><input type="checkbox" name="offers"${d.offers ? ' checked' : ''}>Send me offers and new lights by WhatsApp, SMS or email</label>`}</div>
    <aside class="sum" id="sum">${summary()}</aside></form></section>`;
  },
  done() {
    const o = cur.order;
    if (!o) return V.track();
    const t = `Hello Aylin Lights, I placed order ${o.id}.\n${o.items.map(i => `${i.qty} x ${i.name}${i.variant ? `, ${i.variant}` : ''}`).join('\n')}\nTotal ${rs(o.total)}${o.fee == null ? ' plus delivery' : ''}\n${o.name}, ${o.city}`;
    return `<section class="wrap done"><h1>Thank you, ${h(o.name.split(' ')[0])}. We have your order.</h1><p class="no">Order number <b>${h(o.id)}</b></p><p>We will call ${h(o.phone)} to confirm it before we send anything.</p>
    ${o.pay !== 'cod' ? payBox(o, o.phone) : ''}${orderBox(o)}
    <div class="row"><a class="btn" target="_blank" rel="noopener" href="${h(wa(t))}">${ic('chat')}Send order on WhatsApp</a><a class="btn line" href="#shop">Keep shopping</a></div></section>`;
  },
  saved() {
    if (!me) return `<section class="wrap empty"><h1>Your saved lights</h1><p>Please sign in to see the lights you saved.</p><button class="btn" data-a="account">Sign in</button></section>`;
    const l = saved.map(P).filter(Boolean); return `<section class="wrap list"><h1>Saved lights</h1>${l.length ? `<div class="grid" style="margin-top:26px">${l.map(card).join('')}</div>` : `<div class="empty"><p>You have not saved any lights yet. Tap the heart on a light to keep it here.</p><a class="btn" href="#shop">Shop all lights</a></div>`}</section>`;
  },
  account() {
    if (!me) return `<section class="wrap empty"><h1>Your account</h1><p>Please sign in to see your details${api.device ? '' : ', orders'} and saved lights.</p><button class="btn" data-a="account">Sign in</button></section>`;
    const f = (k, n, a = '') => `<label for="me-${k}">${n}<input id="me-${k}" name="${k}" value="${h(me[k])}" ${a}></label>`;
    return `<section class="wrap co"><div class="hd"><h1>Hello, ${h(first())}</h1><button class="btn line" data-a="leave">Sign out</button></div><div class="two"><form data-f="me" class="form" novalidate><h2>Your details</h2><p class="mut">We fill these in for you at checkout.</p>${f('name', 'Full name', 'autocomplete="name" maxlength="80"')}${me.login?.includes('@') ? `<label for="me-in">Email you sign in with<input id="me-in" value="${h(me.login)}" readonly></label>${f('phone', 'Mobile number, if you like', 'type="tel" autocomplete="tel" placeholder="0300 1234567"')}` : `<label for="me-in">Mobile number you sign in with<input id="me-in" value="${h(me.phone)}" readonly></label>${f('email', 'Email, if you have one', 'type="email" autocomplete="email" maxlength="120"')}`}${f('city', 'City', 'autocomplete="address-level2" maxlength="60"')}${f('address', 'Address', 'autocomplete="street-address" maxlength="300"')}${api.still ? '' : `<label class="tick"><input type="checkbox" name="offers"${me.offers ? ' checked' : ''}>Send me offers and new lights</label>`}<button class="btn">Save my details</button></form>
    <div class="form">${api.device ? '' : `<h2>Your orders</h2>${me.orders?.length ? `<ul class="myo">${me.orders.map(o => `<li><details><summary><b>${h(o.id)}</b><span>${STEP[o.status]}</span><span>${rs(o.total)}</span></summary>${orderBox(o)}</details></li>`).join('')}</ul>` : '<p class="mut">Orders you place while signed in show up here.</p>'}`}<h2>Saved lights</h2><p>${saved.length ? `You have ${saved.length} saved ${saved.length === 1 ? 'light' : 'lights'}.` : 'You have not saved any lights yet.'}</p><a class="btn line" href="#${saved.length ? 'saved' : 'shop'}">${saved.length ? 'See saved lights' : 'Shop all lights'}</a></div></div></section>`;
  },
  help() {
    const s = S.settings, pay = (s.pays || []).map(p => p.id === 'cod' ? 'cash on delivery' : p.name).join(', ').replace(/, ([^,]*)$/, ' or $1'), fee = s.deliveryFee == null ? 'We tell you the delivery charge by phone before we send your order.' : `Delivery is ${s.deliveryFee ? rs(s.deliveryFee) : 'free'}.${s.freeOver != null ? ` Orders of ${rs(s.freeOver)} or more go free.` : ''}`;
    const q = [['How do I order?', 'Add lights to your cart, open Checkout and fill in your address. We call you to confirm before we send anything. For a light without a price, ask us on WhatsApp.'], ['How can I pay?', `You can pay by ${pay}.`], ['What does delivery cost?', fee], ...(api.still ? [] : [['How do I check my order?', 'Open Track your order and enter your order number and mobile number.']]), ...(s.policy ? [['Returns and exchange', s.policy]] : [])];
    return `<section class="wrap help"><h1>Help and contact</h1>${s.about ? `<p class="desc">${h(s.about)}</p>` : ''}<div class="two"><div class="faq">${q.map(([a, b], i) => `<details${i ? '' : ' open'}><summary>${a}</summary><p>${h(b)}</p></details>`).join('')}</div><div class="obox"><h2>Talk to us</h2><p><a href="tel:${h((s.phone || '').replace(/\s/g, ''))}">${h(s.phone)}</a></p><p><a href="mailto:${h(s.email)}">${h(s.email)}</a></p><p>${h(s.address)}</p><a class="btn" target="_blank" rel="noopener" href="${h(wa('Hello Aylin Lights'))}">${ic('chat')}Message on WhatsApp</a></div></div></section>${voice()}${insta()}`;
  },
  lost: () => `<section class="wrap empty"><h1>We could not find that page</h1><p>The link may be old. The lights are all still here.</p><a class="btn" href="#shop">Shop all lights</a></section>`,
  track: () => api.still ? V.help() : `<section class="wrap co"><h1>Track your order</h1><form data-f="track" class="form slim" novalidate><label for="t-no">Order number<input id="t-no" name="no" placeholder="AL-1001" required></label><label for="t-phone">Mobile number used for the order<input id="t-phone" name="phone" type="tel" placeholder="0300 1234567" required></label><button class="btn">Find my order</button></form><div id="found"></div></section>`
};
const looks = cat => { const l = cat ? LOOKS.filter(x => x.cat === cat) : LOOKS; return l.length ? `<ul class="looks">${l.map(x => `<li><a href="${BASE}designs/${x.id}/"><img src="static/designs/${x.img}" alt="" width="200" height="200" loading="lazy"><b>${h(x.name)}</b><span>${x.n} designs</span></a></li>`).join('')}</ul>` : ''; };
const books = full => `<div class="shelf">${CATALOGS.map(b => { const to = `${BASE}catalog/${b.id}/`; return `<article class="book"><a href="${to}" aria-label="Open the ${h(b.name)} catalog"><img src="static/catalog/${b.id}/cover.webp" width="480" height="679" alt="Cover of the ${h(b.name)} catalog" loading="lazy"></a><h${full ? 2 : 3}>${h(b.name)}</h${full ? 2 : 3}><p>${b.lights} designs, ${b.pages} pages</p><a class="btn${full ? '' : ' line'}" href="${to}">Open the catalog</a>${full ? `<a class="lk" download href="static/catalog/${b.id}/Aylin-Lights-${b.id.replace(/\b\w/g, x => x.toUpperCase())}-2027.pdf">Download the PDF</a>` : ''}${full ? `<ul>${b.parts.slice(2, -1).map(([i, n]) => `<li><a href="${to}#${i + 1}">${h(n)}<span>${i + 1}</span></a></li>`).join('')}</ul>` : ''}</article>`; }).join('')}</div>`;
const rev = (withLight) => r => `<article class="rev">${stars(r.stars)}<p>${h(r.text)}</p><small>${h(r.name)}${r.buyer ? ', bought from us' : ''}, ${new Date(r.at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}${withLight && P(r.product) ? `<br><a href="#p-${h(r.product)}">${h(P(r.product).name)}</a>` : ''}</small></article>`;
const payBox = (o, ph) => { const p = o.payInfo; return !p || o.pay === 'cod' ? '' : `<div class="bank"><div><h2>Pay ${rs(o.due ?? o.total)} by ${h(p.name)}</h2>${o.fee == null ? '<p>Wait for our call first: we add the delivery charge and tell you the final amount.</p>' : ''}<dl>${p.title ? `<div><dt>Account name</dt><dd>${h(p.title)}</dd></div>` : ''}${p.no ? `<div><dt>Account number</dt><dd>${h(p.no)} <button class="lk" data-a="copy" data-t="${h(p.no)}">Copy</button></dd></div>` : ''}</dl>${p.note ? `<p>${h(p.note)}</p>` : ''}<p>Write ${h(o.id)} in the payment note.</p>
  ${api.sheet ? '' : `<label class="btn up">Send payment screenshot<input type="file" id="rc-file" accept="image/*" data-no="${h(o.id)}" data-ph="${h(ph)}"></label>`}</div>${p.qr ? `<img class="payqr" src="${src(p.qr)}" alt="QR code to pay by ${h(p.name)}">` : ''}</div>`; };
const STEP = { new: 'Order received', confirmed: 'Confirmed', shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' };
const feeText = n => n == null ? 'We confirm it by phone' : n ? rs(n) : 'Free';
const totals = o => `<dl class="tot">${o.saved ? `<div><dt>Lights at full price</dt><dd>${rs(o.sub + o.saved)}</dd></div><div class="minus"><dt>Discount on lights</dt><dd>-${rs(o.saved)}</dd></div>` : `<div><dt>Lights</dt><dd>${rs(o.sub)}</dd></div>`}${o.disc ? `<div class="minus"><dt>Code ${h(o.coupon || '')}</dt><dd>-${rs(o.disc)}</dd></div>` : ''}${o.extra ? `<div class="minus"><dt>Special discount</dt><dd>-${rs(o.extra)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${feeText(o.fee)}</dd></div><div class="t"><dt>Total</dt><dd>${rs(o.total)}</dd></div>${o.paid ? `<div><dt>Paid</dt><dd>${rs(o.paid)}</dd></div><div class="t"><dt>Left to pay</dt><dd>${rs(o.due)}</dd></div>` : ''}</dl>`;
const glassBox = (p, now) => { const [a, b] = calc.limits(p), lim = p.glassMin > 1 && p.glassMax ? a === b ? `${a} glasses` : `${a} to ${b} glasses` : p.glassMin > 1 ? `${a} glasses or more` : p.glassMax ? `Up to ${b} glasses` : 'Take one shape or mix them';
  return `<fieldset class="gls"><legend>Choose your glasses <small>${lim}</small></legend>${p.glasses.map((g, i) => `<div class="gl${g.img ? '' : ' np'}">${g.img ? `<img src="${src(small(g.img))}" alt="${h(g.n)} glass" width="64" height="64">` : ''}<span><b>${h(g.n)}</b>${g.price ? `<small>${rs(g.price)} each</small>` : ''}</span><div class="qty"><button data-a="g-" data-i="${i}" aria-label="One less ${h(g.n)}"${cur.parts?.[g.n] ? '' : ' disabled'}>${ic('minus')}</button><output>${cur.parts?.[g.n] || 0}</output><button data-a="g+" data-i="${i}" aria-label="One more ${h(g.n)}"${now.n < b ? '' : ' disabled'}>${ic('plus')}</button></div></div>`).join('')}<p class="${now.bad ? 'stock no' : 'mut'}" role="status">${now.bad ? h(now.bad) : `${now.n} ${now.n === 1 ? 'glass' : 'glasses'} in your light`}</p></fieldset>`; };
const row = (i, x = '') => `<li><div class="pic">${i.img ? `<img src="${src(small(i.img))}" alt="">` : ic('photo')}</div><div><b>${h(i.name)}</b><small>${h([i.label ?? i.variant, TONES[i.tone]?.[0], x ? '' : `Qty ${i.qty}`].filter(Boolean).join(', '))}</small>${x}</div><span>${rs(i.price * i.qty)}${i.list > i.price ? `<br><s>${rs(i.list * i.qty)}</s>` : ''}</span></li>`;
const orderBox = o => `<div class="obox"><ul class="lines">${o.items.map(i => row(i)).join('')}</ul>${totals(calc.total({ payments: [], ...o }))}</div>`;
function cartSum() {
  const items = lines(), s = S.settings, sub = items.reduce((a, i) => a + i.price * i.qty, 0), disc = Math.min(coupon?.disc || 0, sub);
  return calc.total({ items, disc, coupon: coupon?.code, fee: s.freeOver != null && sub - disc >= s.freeOver ? 0 : s.deliveryFee ?? null });
}
function summary() {
  const o = cartSum(), s = S.settings, more = s.freeOver != null && s.deliveryFee ? s.freeOver - (o.sub - o.disc) : 0;
  return `<h2>Your order</h2><ul class="lines">${o.items.map(i => row({ ...i, name: i.p.name, img: photo(i.p) })).join('')}</ul>
  <div class="code"><input id="o-code" placeholder="Discount code" aria-label="Discount code" value="${h(coupon?.code || '')}"><button type="button" class="btn line" data-a="code">Apply</button></div>${coupon?.code ? `<p class="ok">Code ${h(coupon.code)} applied</p>` : ''}${more > 0 ? `<p class="ok">Add ${rs(more)} more for free delivery</p>` : ''}
  ${totals(o)}${o.saved + o.disc ? `<p class="yay">You save ${rs(o.saved + o.disc)} on this order</p>` : ''}<button class="btn" id="place">${api.still ? 'Send order on WhatsApp' : 'Place order'}</button>`;
}
function tones(x) {
  const T = [['warm', 'Soft and golden, like a bulb at home.', 'Bedrooms, drawing rooms, dining'], ['natural', 'Clean, with colours close to daylight.', 'Kitchens, lounges, shops'], ['white', 'Bright and cool, good for detail.', 'Offices, study tables, garages']];
  return `<section class="tones" id="tones"><h2>${h(x.title)}</h2>${words(x)}<div>${T.map(([k, a, b]) => `<button data-a="bytone" data-t="${k}" style="--c:${TONES[k][2]}"><b>${TONES[k][0]} <small>${TONES[k][1]}</small></b><span>${a}</span><span>${b}</span><u>Shop ${TONES[k][0].toLowerCase()} lights</u></button>`).join('')}</div></section>`;
}

/* ---------- cart ---------- */
const saveCart = () => { store.set('cart', cart); coupon = null; const n = cart.reduce((a, i) => a + i.qty, 0), b = $('#cn'); if (b) { b.textContent = n; b.hidden = !n; b.parentElement.setAttribute('aria-label', `Cart, ${n} items`); } };
function add(i) {
  const p = P(i.id), had = cart.filter(x => x.id === i.id).reduce((a, x) => a + x.qty, 0);
  if (p.stock != null && had + i.qty > p.stock) return toast(had ? `You already have ${had} in your cart, and we have ${p.stock} in stock.` : `We have only ${p.stock} of these in stock.`, true), false;
  const e = cart.find(x => P(x.id) && same(x, i));
  e ? e.qty += i.qty : cart.push(i); saveCart(); tell('AddToCart', { content_ids: [i.id], content_type: 'product', value: lineOf(i).price * i.qty, currency: 'PKR' }); return true;
}
let back, revFor;
function openLayer(html, cls = '') { back = document.activeElement; $('#layer').innerHTML = `<div class="shade" data-a="shut"></div><div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; document.body.classList.add('lock'); wire($('#layer')); $('.sheet').focus(); }
function shut() { if (!$('#layer').innerHTML) return; $('#layer').innerHTML = ''; document.body.classList.remove('lock'); back?.isConnected && back.focus(); }
function drawCart() {
  const l = cart.map((i, n) => [lineOf(i), n]).filter(([i]) => i && i.price != null), sub = l.reduce((a, [i]) => a + i.price * i.qty, 0), off = l.reduce((a, [i]) => a + (i.list - i.price) * i.qty, 0);
  const body = `<div class="sh"><h2>Your cart</h2><button class="ib" data-a="shut" aria-label="Close cart">${ic('x')}</button></div>${l.length ? `<ul class="lines">${l.map(([i, n]) => row({ ...i, name: i.p.name, img: photo(i.p) }, `<div class="qty s"><button data-a="c-" data-i="${n}" aria-label="One less">${ic('minus')}</button><output>${i.qty}</output><button data-a="c+" data-i="${n}" aria-label="One more">${ic('plus')}</button><button class="lk" data-a="crm" data-i="${n}">Remove</button></div>`)).join('')}</ul><div class="sf">${off ? `<p class="ok"><span>You save</span><b>${rs(off)}</b></p>` : ''}<p><span>Total</span><b>${rs(sub)}</b></p><a class="btn" href="#checkout">Checkout</a></div>` : `<div class="empty"><p>Nothing here yet. Find a light you like and tap Add to cart.</p><a class="btn" href="#shop">Shop all lights</a></div>`}`;
  $('.sheet.cart') ? ($('.sheet.cart').innerHTML = body, wire($('.sheet.cart'))) : openLayer(body, 'cart');
}

/* ---------- moving parts ---------- */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let flowAuto = !calm, flowTimer, auto = !calm, ticking = !calm, timer;
const slideNow = t => Math.round(t.scrollLeft / t.clientWidth);
function turn(i) { const t = $('#track'); if (!t) return; const n = t.children.length; t.scrollTo({ left: ((i + n) % n) * t.clientWidth, behavior: calm ? 'auto' : 'smooth' }); }
let since = Date.now();
// Only the slide in view plays its video, without sound, and only while the top of the page is on screen.
function slideVideo() {
  const on = !calm && !document.hidden && scrollY < innerHeight * .7 && !$('.sheet') && !$$('video:not(.sv)').some(v => !v.paused);
  $$('.sv').forEach(v => { const c = v.parentNode; if (on && c.classList.contains('live') && !c.classList.contains('dark')) { if (v.paused) { v.muted = true; v.play().catch(() => {}); } } else { if (!v.paused) v.pause(); if (!c.classList.contains('live') && v.currentTime) v.currentTime = 0; } });
}
function show() {
  since = Date.now(); clearInterval(timer); const t = $('#track'); if (!t || t.children.length < 2) return;
  t.children[slideNow(t)]?.classList.add('live'); slideVideo();
  let w; t.addEventListener('scroll', () => { clearTimeout(w); w = setTimeout(() => { $$('.dot').forEach((d, i) => i === slideNow(t) ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); [...t.children].forEach((c, i) => c.classList.toggle('live', i === slideNow(t))); since = Date.now(); slideVideo(); }, 80); }, { passive: true });
  // never move a slide away from someone who is reading or using it
  timer = setInterval(() => { slideVideo(); const v = $('.slide.live video', t); if (Date.now() - since < (v && v.duration && !v.paused ? v.duration * 1000 : 6500)) return; since = Date.now(); if (auto && !document.hidden && !$('.sheet') && scrollY < innerHeight * .6 && !t.closest('.show').matches(':hover,:focus-within')) turn(slideNow(t) + 1); }, 500);
  for (const ev of ['touchstart', 'pointerdown']) t.addEventListener(ev, () => { if (auto) A.auto(); }, { passive: true, once: true });
}

// Spotlight: the light in the middle is on, the ones beside it turn away and dim.
const flowNow = f => { const mid = f.scrollLeft + f.clientWidth / 2; let b = 0, d = 1e9; [...f.children].forEach((c, i) => { const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (x < d) { d = x; b = i; } }); return b; };
const flowTo = (f, i, now) => { const c = f.children[i]; f.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - f.clientWidth / 2, behavior: calm || now ? 'auto' : 'smooth' }); };
function spotlight() {
  const f = $('#flow'); if (!f) return;
  let q; const paint = () => { q = 0; const mid = f.scrollLeft + f.clientWidth / 2, C = [...f.children].map(c => [c, (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth]); C.forEach(([c, d]) => { d = Math.max(-2.5, Math.min(2.5, d)); c.style.setProperty('--d', d.toFixed(3)); c.style.setProperty('--a', Math.min(1, Math.abs(d)).toFixed(3)); c.style.zIndex = 20 - Math.round(Math.abs(d) * 4); }); };
  f.addEventListener('scroll', () => q ||= requestAnimationFrame(paint), { passive: true });
  flowTo(f, Math.min(2, f.children.length - 1), true); paint();
  // Moves by itself, there and back. Waits while someone hovers, uses the keyboard or has just swiped.
  let way = 1, rest = 0; const mouse = matchMedia('(hover:hover)').matches; const n = f.children.length, hold = () => rest = Date.now() + 7000;
  for (const ev of ['pointerdown', 'touchstart', 'wheel']) f.addEventListener(ev, hold, { passive: true });
  $('.stage .arrows').addEventListener('click', e => { if (e.isTrusted) hold(); });
  clearInterval(flowTimer); flowTimer = setInterval(() => {
    const b = f.getBoundingClientRect();
    if (!flowAuto || document.hidden || Date.now() < rest || $('.sheet') || b.bottom < 80 || b.top > innerHeight - 80 || f.matches(mouse ? ':hover,:focus-within' : ':focus-visible')) return; // on phones a tap leaves :hover stuck
    const i = flowNow(f); if (i >= n - 1) way = -1; else if (i <= 0) way = 1; flowTo(f, i + way);
  }, 2800);
}
// QR codes are drawn only when someone scrolls near them.
let qrLib;
function codes() {
  const l = $$('[data-qr]'); if (!l.length) return;
  const lib = () => qrLib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'static/qr.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); lib().then(() => l.forEach(el => { const q = qrcode(0, 'M'); q.addData(el.dataset.qr); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); })).catch(() => {}); }, { rootMargin: '400px' });
  l.forEach(x => io.observe(x));
}

/* ---------- router ---------- */
let last;
const HOMES = /^(home|tones)?$/;
function draw() {
  const r = route();
  if (r === 'admin' || r.startsWith('admin-') || (r === 'bill' && api.billLogin)) return openAdmin();
  document.body.className = '';
  const view = r.startsWith('p-') ? V.product(r.slice(2)) : r.startsWith('c-') ? V.shop(r.slice(2)) : r === 'shop' ? V.shop() : r === 'sale' ? V.shop(null, true) : r === 'catalog' ? V.catalog() : r.startsWith('guide') ? V.guide(r.slice(6)) : r === 'tones' ? V.home() : (['checkout', 'done', 'track', 'saved', 'account', 'help', 'privacy', 'room', 'lost'].includes(r) ? V[r]() : V.home());
  $('#app').innerHTML = `${header()}<main id="main" tabindex="-1">${view}</main>${footer(HOMES.test(r))}`;
  wire($('#app')); upBtn(); frame(); show(); spotlight(); codes(); if (r === 'room') openPlanner(); if (cur.open && r === 'p-' + cur.open) fullDetails();
  if (last !== r) { shut(); if (r === 'tones') $('#tones').scrollIntoView(); else if (last !== undefined) { scrollTo(0, stepped ? 0 : spots[r] || 0); if (stepped) $('#main').focus({ preventScroll: true }); } stepped = false; }
  const p = r.startsWith('p-') && P(r.slice(2)), c = r.startsWith('c-') && S.categories.find(c => c.id === r.slice(2)), gd = r.startsWith('guide') && (GUIDES.find(g => g.id === r.slice(6)) || { title: 'Lighting guides' });
  document.title = p ? `${p.name} price in Pakistan | Aylin Lights` : c ? `${CAT_TEXT[c.id]?.title || c.name + ' price in Pakistan'} | Aylin Lights` : r === 'shop' ? 'All lights with prices in Pakistan | Aylin Lights' : r === 'sale' ? 'Lights on sale in Pakistan | Aylin Lights' : r === 'help' ? 'Help, delivery and contact | Aylin Lights' : r === 'room' ? 'Try lights in your room: how many lights fit? | Aylin Lights' : r === 'privacy' ? 'Privacy policy | Aylin Lights' : r === 'catalog' ? 'Light catalogs 2027: fanoos, wall and vanity | Aylin Lights' : gd ? `${gd.title} | Aylin Lights` : S.settings.seoTitle || 'Aylin Lights & Power Supply';
  last = r;
}
const frame = () => { for (const s of $$('.room')) s.setAttribute('viewBox', innerWidth < 760 ? '690 0 720 900' : '0 0 1600 900'); for (const b of $$('.igbox')) b.style.setProperty('--k', b.clientWidth / 1000); };
const upBtn = () => { const b = $('.totop'); if (b) b.hidden = scrollY < 700; };
addEventListener('scroll', upBtn, { passive: true });
addEventListener('resize', () => { frame(); const t = $('#track'); if (t) t.scrollTo({ left: slideNow(t) * t.clientWidth }); });
function openPlanner() { if (window.Planner) return Planner.open($('#planner')); if ($('#pljs')) return; const s = document.createElement('script'); s.id = 'pljs'; s.src = 'static/room.js' + (window.ROOMV ? '?v=' + ROOMV : ''); s.onload = () => $('#planner') && Planner.open($('#planner')); s.onerror = () => { s.remove(); toast('This page did not load. Please refresh it.', true); }; document.body.append(s); }
function openAdmin() { if (top !== self && !api.preview) return $('#app').innerHTML = '<p class="wrap">Please open admin in its own window.</p>'; /* no other website may show our admin inside its page */ clearInterval(timer); clearInterval(flowTimer); if (window.Admin) return Admin.open(); const s = document.createElement('script'); s.src = 'static/admin.js' + (window.ADMINV ? '?v=' + ADMINV : ''); s.onload = () => Admin.open(); s.onerror = () => toast('The admin did not load. Please refresh the page.', true); document.body.append(s); }
// Redraw without losing anyone's place, down the page or along a slider.
const keep = fn => { const v = $$('#reel video').find(x => !x.paused), y = scrollY, side = () => $$('.rail,.track,.flow,.chips,.reel'), x = side().map(e => e.scrollLeft); fn(); scrollTo(0, y); const now = side(); if (now.length === x.length) now.forEach((e, i) => { e.scrollLeft = x[i]; });
  const n = v && $$('#reel video').find(e => e.getAttribute('src') === v.getAttribute('src')); if (n) { n.replaceWith(v); v.play().catch(() => {}); } };

const A = {
  top() { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); $('#main').focus({ preventScroll: true }); },
  menu: () => openLayer(`<div class="sh"><h2>Menu</h2><button class="ib" data-a="shut" aria-label="Close menu">${ic('x')}</button></div><nav class="mn"><a href="#shop">All lights</a>${cats().map(c => `<a href="#c-${h(c.id)}">${h(c.name)}</a>`).join('')}<a href="#catalog">Catalogs</a><a href="#room">Try lights in your room</a><a href="#saved">Saved lights</a>${api.still ? '' : '<a href="#track">Track order</a>'}<a href="#help">Help</a></nav>`, 'left'),
  cart: drawCart, shut,
  sw() { lit = !lit; $('.hero').classList.toggle('off', !lit); $('.sw').setAttribute('aria-pressed', lit); $('.sw span').textContent = lit ? 'Switch off' : 'Switch on'; },
  tone(e) { tone = e.dataset.t; $('.hero').dataset.tone = tone; if (!lit) A.sw(); $$('.plate [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tone)); },
  bytone(e) { go('shop'); f = { q: '', tone: e.dataset.t, sort: 'new' }; if (SRV) draw(); },
  skip() { $('#main').focus(); }, slide(b) { const r = $('.rail', b.closest('.railbox')); r.scrollBy({ left: b.dataset.by * (r.closest('.three') ? r.clientWidth - 24 : r.clientWidth * .8), behavior: calm ? 'auto' : 'smooth' }); },
  ssw(b) { const c = b.closest('.slide'), off = c.classList.toggle('dark'); b.setAttribute('aria-pressed', !off); $('span', b).textContent = off ? 'Lights on' : 'Lights off'; if (auto) A.auto(); slideVideo(); },
  turn(b) { if (auto) A.auto(); turn(slideNow($('#track')) + +b.dataset.by); }, slideto(b) { if (auto) A.auto(); turn(+b.dataset.i); },
  auto() { auto = !auto; $('.dots')?.classList.toggle('run', auto); const b = $('[data-a=auto]'); if (b) { b.innerHTML = ic(auto ? 'pause' : 'play'); b.setAttribute('aria-label', `${auto ? 'Pause' : 'Play'} slides`); } },
  tick(b) { ticking = !ticking; $$('.tick,.build').forEach(x => x.classList.toggle('stop', !ticking)); b.innerHTML = ic(ticking ? 'pause' : 'play'); b.setAttribute('aria-label', `${ticking ? 'Pause' : 'Play'} messages`); },
  save(b) {
    const id = b.dataset.id;
    need('save', async () => {
      const was = saved, on = !saved.includes(id), show = () => { store.set('saved', saved); $$(`.heart[data-id="${CSS.escape(id)}"]`).forEach(x => { const y = saved.includes(id); x.setAttribute('aria-pressed', y); x.setAttribute('aria-label', `${y ? 'Remove' : 'Save'} ${P(id).name}`); }); if (route() === 'saved') keep(draw); };
      if (!on && b.dataset.fresh) return; saved = on ? [id, ...saved] : saved.filter(x => x !== id); show();
      try { await api.editMe({ saved }); toast(on ? `${P(id).name} is saved to your list.` : 'Removed from your saved lights.', false, on ? ['View list', () => go('saved')] : ['Undo', () => A.save({ dataset: { id } })]); }
      catch (e) { saved = was; show(); if (e.status === 401) { gone(); then = () => A.save(b); gate('save', 'signin'); } else oops(e); }
    });
  },
  more() { need('more', () => { cur.open = cur.id; keep(draw); fullDetails(); }); },
  gate(b) { gate(gate.why, b.dataset.m, $('#j-login')?.value || ''); }, account: () => me ? (go('account'), fresh()) : (then = () => go('account'), gate('')),
  eye(b) { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show'; b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); },
  async leave() { if (!await ask('Sign out?', api.device ? 'Your name and saved lights will be removed from this device.' : 'Your saved lights stay in your account.', 'Sign out', 'Stay signed in')) return; await api.signout(); gone(); go('home'); toast('You are signed out. See you soon.'); },
  revopen(b) { revFor = b.dataset.shop ? 'shop' : cur.id; openLayer(`<div class="sh"><h2>Write a review</h2><button class="ib" data-a="shut" aria-label="Close">${ic('x')}</button></div><form data-f="review" class="form" style="padding:20px" novalidate><fieldset><legend>Your stars</legend><div class="pick">${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="stars" value="${i}" aria-label="${i} ${i === 1 ? 'star' : 'stars'}">${ic('star')}</label>`).join('')}</div></fieldset><label for="v-text">Your review<textarea id="v-text" name="text" rows="4" maxlength="800"></textarea></label><label for="v-name">Your name<input id="v-name" name="name" maxlength="80" autocomplete="name" value="${h(me?.name)}"></label><label for="v-phone">Mobile number<small class="tip">Only the shop sees it</small><input id="v-phone" name="phone" type="tel" autocomplete="tel" placeholder="0300 1234567" value="${h(me?.phone)}"></label><label for="v-no">Order number, if you have one<input id="v-no" name="no" placeholder="AL-1001"></label><p class="mut">We show only your first name with your review.</p><button class="btn">Send review</button></form>`); },
  reset() { f = { q: '', tone: '', sort: 'new' }; go('shop'); },
  clearq() { f.q = ''; draw(); },
  quick(e) { if (add({ id: e.dataset.id, variant: '', tone: P(e.dataset.id).tones?.[0] || '', qty: 1 })) drawCart(); },
  var(e) { cur.variant = e.dataset.v; keep(draw); }, ptone(e) { cur.tone = e.dataset.t; keep(draw); },
  'q-'() { cur.qty = Math.max(1, cur.qty - 1); $('#qty').textContent = cur.qty; saveLine(); }, 'q+'() { const p = P(cur.id); if (p.stock != null && cur.qty >= p.stock) return toast(`We have only ${p.stock} of these in stock.`, true); cur.qty++; $('#qty').textContent = cur.qty; saveLine(); },
  'g-'(e) { glass(e, -1); }, 'g+'(e) { glass(e, 1); },
  add() { if (built() && add(pick())) drawCart(); },
  now() { if (built() && (cart.some(x => P(x.id) && same(x, pick())) || add(pick()))) go('checkout'); },
  thumb(e) { const r = $('#reel'); r.scrollTo({ left: r.clientWidth * e.dataset.i, behavior: 'smooth' }); const v = $('video', r.children[e.dataset.i]); if (v) { v.hold = Date.now() + 1500; startVideo(v); } },
  playhere(b) { startVideo($('video', b.parentNode)); },
  watch(b) { const p = b.dataset.p && P(b.dataset.p); p ? player([clipOf(p)], 0) : player(clips(), +b.dataset.i); },
  clip(b) { player(player.l, (player.i + +b.dataset.by + player.l.length) % player.l.length, true); },
  visit(b) { const id = b.dataset.p; shut(); go('p-' + id); },
  'c-'(e) { const i = cart[e.dataset.i]; if (--i.qty < 1) cart.splice(e.dataset.i, 1); saveCart(); drawCart(); recheck(); },
  'c+'(e) { const i = cart[e.dataset.i]; add({ ...i, qty: 1 }); drawCart(); recheck(); },
  crm(e) { const [x] = cart.splice(e.dataset.i, 1), redo = () => { saveCart(); if ($('.sheet.cart')) drawCart(); recheck(); }; redo(); toast(`${P(x.id).name} is removed from your cart.`, false, ['Undo', () => { cart.push(x); redo(); }]); },
  async share() { try { await navigator.clipboard.writeText(location.origin + path('p-' + cur.id)); toast('The link is copied.'); } catch { toast('We could not copy the link. Please copy it from the address bar.', true); } },
  sugopen() { openLayer(`<div class="sh"><h2>Send a suggestion</h2><button class="ib" data-a="shut" aria-label="Close">${ic('x')}</button></div><form data-f="suggest" class="form" style="padding:20px" novalidate><label for="g-text">Your suggestion<textarea id="g-text" name="text" rows="5" maxlength="1000"></textarea></label><label for="g-name">Your name, if you like<input id="g-name" name="name" maxlength="80" autocomplete="name"></label><label for="g-phone">Mobile number, if you want an answer<input id="g-phone" name="phone" type="tel" autocomplete="tel" placeholder="0300 1234567"></label><button class="btn">Send suggestion</button></form>`); },
  async copy(b) { try { await navigator.clipboard.writeText(b.dataset.t); toast('The number is copied.'); } catch { toast('We could not copy the number. Please hold it to select it.', true); } },
  flowauto(b) { flowAuto = !flowAuto; b.innerHTML = ic(flowAuto ? 'pause' : 'play'); b.setAttribute('aria-label', `${flowAuto ? 'Pause' : 'Play'} spotlight`); },
  flow(b) { const f = $('#flow'), n = f.children.length, i = flowNow(f) + +b.dataset.by; flowTo(f, Math.max(0, Math.min(n - 1, i))); },
  async code(e) { const c = $('#o-code').value.trim(); if (!c) { coupon = null; return $('#sum').innerHTML = summary(); } e.disabled = true; try { coupon = await api.coupon(c, plain()); $('#sum').innerHTML = summary(); } catch (x) { e.disabled = false; coupon = null; oops(x); } }
};
/* Videos play here on the site, one at a time, and stop when nobody is looking. */
function startVideo(v) { v.play().catch(e => { if (e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } }); }
function player(l, i, stay) {
  const c = l[i]; if (!c) return; Object.assign(player, { l, i });
  const body = `<div class="vtop"><h2>${h(c.title)}</h2><button class="ib" data-a="shut" aria-label="Close video">${ic('x')}</button></div>
  <div class="screen"><video src="${src(c.url)}"${c.img ? ` poster="${src(small(c.img))}"` : ''} controls playsinline preload="auto" aria-label="Video of ${h(c.title)}"></video>${l.length > 1 ? `<button class="ib" data-a="clip" data-by="-1" aria-label="Previous video">${ic('left')}</button><button class="ib" data-a="clip" data-by="1" aria-label="Next video">${ic('right')}</button>` : ''}</div>
  <div class="vfoot">${c.p && route() !== 'p-' + c.p ? `<button class="btn" data-a="visit" data-p="${h(c.p)}">See this light</button>` : ''}${c.ig ? `<a target="_blank" rel="noopener" href="${link(c.ig)}">Open on Instagram</a>` : ''}</div>`;
  if (stay && $('.player')) { const by = document.activeElement?.dataset?.by; $('.player').innerHTML = body; (by && $(`.player [data-by="${by}"]`) || $('.player')).focus(); } else openLayer(body, 'player');
  startVideo($('.player video'));
}
document.addEventListener('play', e => { if (e.target.classList.contains('sv')) return; delete e.target.dataset.idle; $$('video').forEach(v => v !== e.target && v.pause()); }, true);
document.addEventListener('error', e => { const v = e.target; if (v.tagName !== 'VIDEO' || !v.closest('.player,#reel,.shots2')) return; const p = v.parentNode; v.remove(); $('.playb', p)?.remove(); p.insertAdjacentHTML('afterbegin', `<p class="novid">${/media\/[\w-]{20,60}\.mp4/.test(v.getAttribute('src')) ? 'This video is new and is still getting ready. Please come back in a few minutes.' : 'This video could not be played on your device.' + (player.l?.[player.i]?.ig && p.closest('.player') ? ' You can watch it on Instagram instead.' : ' Please message us and we will send it to you.')}</p>`); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) $$('video').forEach(v => v.pause()); });
document.addEventListener('scroll', e => { if (e.target.id === 'reel') { const r = e.target; $$('video', r).forEach(v => { if (!v.paused && Math.abs(v.parentNode.offsetLeft - r.children[0].offsetLeft - r.scrollLeft) > r.clientWidth * .6 && !(v.hold > Date.now())) v.pause(); }); } }, true);
async function fullDetails() {
  const id = cur.id, box = () => cur.id === id && $('#more'); if (!box()) return;
  try { const d = await api.details(id); if (box()) $('#more').innerHTML = `<h2>Full details</h2><dl>${[...d.specs, ...(d.sku ? [['Code', d.sku]] : [])].map(([a, b]) => `<div><dt>${h(a)}</dt><dd>${h(b)}</dd></div>`).join('')}</dl>`; }
  catch (e) { cur.open = ''; if (e.status === 401) { gone(); keep(draw); then = () => A.more(); gate('more', 'signin'); } else { keep(draw); oops(e); } }
}
const saveLine = () => { const p = P(cur.id), x = calc.build(p, cur); if ($('#save')) $('#save').textContent = `You save ${rs((x.list - x.price) * cur.qty)}`; };
const glass = (e, by) => { const n = P(cur.id).glasses[e.dataset.i].n; cur.parts = { ...cur.parts, [n]: Math.max(0, (cur.parts?.[n] || 0) + by) }; keep(draw); };
const built = () => { const b = calc.build(P(cur.id), cur); if (b.bad) toast(b.bad, true); return !b.bad; };
const recheck = () => { if (route() === 'checkout') $('.co') && keep(draw); };
async function entry(fm, call, words) { const b = $('.btn:not(.line)', fm); b.disabled = true; try { const m = await call(); entered(m, words(m)); fresh(); } catch (e) { b.disabled = false; oops(e); } }
const F = {
  find(d, fm) { f.q = $('input', fm).value; f.tone = ''; if (!f.q.trim()) return $('input', fm).focus(); go('shop'); },
  async order(d, fm) {
    if (api.still) { const o = cartSum(); const t = `Hello Aylin Lights, I want to order:\n${o.items.map(i => `${i.qty} x ${i.p.name}${i.label ? `, ${i.label}` : ''}${i.tone ? `, ${TONES[i.tone][0]}` : ''}: ${rs(i.price * i.qty)}`).join('\n')}\nTotal ${rs(o.total)}${o.fee == null ? ' plus delivery' : ''}\nPayment: ${PAYS[d.pay]}\n\n${d.name}\n${d.phone}\n${d.address}, ${d.city}${d.note ? `\nNote: ${d.note}` : ''}`; const a = document.createElement('a'); a.href = wa(t); a.target = '_blank'; a.rel = 'noopener'; a.click(); return toast('WhatsApp is open with your order. Please press send to finish.'); }
    const b = $('#place'); b.disabled = true; b.textContent = 'Placing your order';
    let key = store.get('key'); if (!key) store.set('key', key = Math.random().toString(36).slice(2) + Date.now().toString(36));
    try { cur.order = await api.order({ ...d, coupon: coupon?.code, items: plain(), key }); cart = []; saveCart(); store.set('key', null); store.set('draft', { ...d, note: '' }); tell('Purchase', { value: cur.order.total, currency: 'PKR', order: cur.order.id, content_ids: cur.order.items.map(i => i.id), content_type: 'product' }); go('done'); fresh(); api.shop().then(x => S = x).catch(() => {}); }
    catch (e) { b.disabled = false; b.textContent = 'Place order'; oops(e); }
  },
  gmail: (d, fm) => entry(fm, () => api.google({ pass: gmail.pass, phone: d.phone, offers: !!d.offers }), m => `Welcome, ${m.name.split(' ')[0]}. You are all set.`),
  join: (d, fm) => entry(fm, () => api.join(d), m => `Welcome, ${m.name.split(' ')[0]}. ${api.device ? 'You are all set.' : 'Your account is ready.'}`),
  signin: (d, fm) => entry(fm, () => api.signin(d), m => `Welcome back, ${m.name.split(' ')[0]}.`),
  reset: (d, fm) => entry(fm, () => api.reset(d), () => 'Your password is changed and you are signed in.'),
  async me(d, fm) { const b = $('.btn', fm); b.disabled = true; try { Object.assign(me, await api.editMe({ ...d, offers: !!d.offers })); toast('Your details are saved.'); } catch (e) { oops(e); } b.disabled = false; },
  async review(d, fm) { if (!d.stars) { $('.pick').focus?.(); throw Bad('Please choose 1 to 5 stars.'); } const b = $('.btn', fm); b.disabled = true; try { await api.review({ ...d, stars: +d.stars, product: revFor }); shut(); toast('Thank you for your review! We are happy you took the time to write to us.'); } catch (e) { b.disabled = false; oops(e); } },
  async suggest(d, fm) { const b = $('.btn', fm); b.disabled = true; try { await api.suggest(d); shut(); toast('Thank you. We have received your suggestion.'); } catch (e) { b.disabled = false; oops(e); } },
  async track(d, fm) { const b = $('button', fm); b.disabled = true; try { const o = await api.track(d); const steps = o.status === 'cancelled' ? ['new', 'cancelled'] : ['new', 'confirmed', 'shipped', 'delivered'], at = steps.indexOf(o.status); $('#found').innerHTML = `<h2>${h(o.id)}: ${STEP[o.status]}</h2><ol class="steps">${steps.map((s, i) => { const t = o.log.filter(l => l[0] === s).pop(); return `<li class="${i <= at ? 'on' : ''}">${STEP[s]}<small>${i <= at && t ? new Date(t[1]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</small></li>`; }).join('')}</ol>${o.due > 0 && o.status !== 'cancelled' ? payBox(o, d.phone) : ''}${orderBox(o)}`; } catch (e) { $('#found').innerHTML = ''; oops(e); } b.disabled = false; }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b) { const fn = A[b.dataset.a] || window.Admin?.act[b.dataset.a]; if (fn) { if (b.tagName !== 'INPUT') e.preventDefault(); Promise.resolve(fn(b)).catch(oops); } return; }
  const a = e.target.closest('a[data-r]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // let people open a light in a new tab
  e.preventDefault(); if (a.dataset.r === 'shop' && !a.closest('.chips')) f = { q: '', tone: '', sort: 'new' }; go(a.dataset.r);
});
document.addEventListener('submit', e => { e.preventDefault(); const fm = e.target; if (!check(fm)) return; const fn = F[fm.dataset.f] || window.Admin?.forms[fm.dataset.f]; if (fn) Promise.resolve(fn(Object.fromEntries(new FormData(fm)), fm)).catch(oops); });
document.addEventListener('focusin', e => { if (e.target.id === 'q') { book(); suggest(); } else if (!e.target.closest?.('#sug') && $('#sug')) $('#sug').hidden = true; });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find') && $('#sug')) $('#sug').hidden = true; });
document.addEventListener('input', e => { if (e.target.id === 'q') suggest(); if (e.target.id === 'cmpr') $('#cmp').style.setProperty('--x', e.target.value + '%'); });
document.addEventListener('change', async e => {
  if (e.target.id === 'rc-file') { const t = e.target, file = t.files[0]; if (!file) return; const n = t.previousSibling; t.disabled = true; n.textContent = 'Sending'; try { await api.receipt({ no: t.dataset.no, phone: t.dataset.ph }, file); n.textContent = 'Screenshot sent'; toast('Thank you. We have received your screenshot and will confirm your payment soon.'); } catch (x) { t.disabled = false; n.textContent = 'Send payment screenshot'; oops(x); } }
  if (e.target.id === 'fsort') { f.sort = e.target.value; keep(draw); } if (e.target.id === 'ftone') { f.tone = e.target.value; keep(draw); } });
document.addEventListener('input', e => { const fm = e.target.closest('[data-f=order]'); if (fm) store.set('draft', Object.fromEntries(new FormData(fm))); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { shut(); if ($('#sug')) $('#sug').hidden = true; }
  if (e.key === 'Tab' && $('.sheet')) { const l = $$('.sheet a,.sheet button,.sheet input,.sheet select,.sheet textarea').filter(x => x.offsetParent), a = document.activeElement; if (e.shiftKey ? a === l[0] || a === $('.sheet') : a === l.at(-1)) { e.preventDefault(); l.at(e.shiftKey ? -1 : 0)?.focus(); } }
  if (document.activeElement?.id === 'track' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); if (auto) A.auto(); turn(slideNow($('#track')) + (e.key === 'ArrowRight' ? 1 : -1)); }
  if (document.activeElement?.id === 'flow' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); A.flow({ dataset: { by: e.key === 'ArrowRight' ? 1 : -1 } }); }
  if (document.activeElement?.id === 'reel' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); $('#reel').scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * $('#reel').clientWidth, behavior: 'smooth' }); }
});
addEventListener(SRV ? 'popstate' : 'hashchange', () => { window.START = null; draw(); });
try { history.scrollRestoration = 'manual'; } catch {}
function pixels() {
  const { gaId, pixelId } = S.settings; if (!SRV || window.TEST || /^(admin|bill)/.test(route())) return;
  const load = u => { const s = document.createElement('script'); s.async = true; s.src = u; document.head.append(s); };
  if (gaId) { window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', gaId); load('https://www.googletagmanager.com/gtag/js?id=' + gaId); }
  if (pixelId) { const q = window.fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); }; q.push = q; q.loaded = true; q.version = '2.0'; q.queue = []; load('https://connect.facebook.net/en_US/fbevents.js'); fbq('init', pixelId); fbq('track', 'PageView'); }
}
// The page arrives with the shop built in, so it opens at once. The newest lights and prices follow from the Sheet.
async function latest() {
  const had = waiting(); fresher = false;
  try {
    const n = await api.shop(); if (/^(admin|bill)/.test(route()) || (!had && JSON.stringify(n) === JSON.stringify(S))) return;
    const put = () => { S = n; cart = cart.filter(i => P(i.id)); if (!/^(admin|bill)/.test(route())) keep(draw); };
    if ($('.sheet') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || $$('video:not(.sv)').some(v => !v.paused)) { const t = setInterval(() => { if ($('.sheet') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || $$('video:not(.sv)').some(v => !v.paused)) return; clearInterval(t); put(); }, 1500); } else put();
  } catch (e) { if (!e.user) console.error(e); if (had && !/^(admin|bill)/.test(route())) keep(draw); }
}
async function boot() {
  try { S = window.DATA || await api.shop(); window.DATA = null; fresher = !!api.sheet; pixels(); if (!fresher) cart = cart.filter(i => P(i.id)); draw(); await loadMe(); if (me && !/^(admin|bill)/.test(route()) && !$('.sheet')) keep(draw); if (api.sheet) latest(); }
  catch (e) { $('#app').innerHTML = `<div class="boot"><img src="static/logo-192.png" width="96" height="96" alt="Aylin Lights"><p>${h(e.user ? e.message : 'We could not load the shop. Please check your internet and try again.')}</p><button class="btn" data-a="again">Try again</button></div>`; }
}
A.again = boot; boot();
// A soft light follows the mouse. It rests when the mouse does, and stays off for people who asked for less motion.
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const l = document.createElement('div'); l.id = 'lamp'; l.setAttribute('aria-hidden', 'true'); document.body.append(l); let x = 0, y = 0, a = null, b = 0, on = 0;
  const step = () => { a += (x - a) * .18; b += (y - b) * .18; l.style.transform = `translate3d(${a}px,${b}px,0)`; on = Math.abs(x - a) + Math.abs(y - b) > .3 ? requestAnimationFrame(step) : 0; };
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (a === null) { a = x; b = y; } l.className = 'on'; on ||= requestAnimationFrame(step); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { l.className = ''; });
}
