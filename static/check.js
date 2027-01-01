// Field checks. Every form names its rules here; app.py repeats them, because a browser can be bypassed.
const letters = v => (v.match(/\p{L}/gu) || []).length;
const is = {
  login: v => { const t = v.trim(); return !t ? 'Please enter your mobile number or email.' : t.includes('@') ? (MAIL.test(t) ? '' : 'Please enter an email like name@gmail.com.') : is.phone(t); },
  need: m => v => v.trim() ? '' : m,
  phone: v => /^(0092|92|0)?3\d{9}$/.test(v.replace(/[\s()+-]/g, '')) ? '' : v.trim() ? 'Please enter a mobile number like 0300 1234567.' : 'Please enter your mobile number.',
  whole: (what, need, min = 0, max = 1e8) => v => v === '' ? (need ? `Please enter the ${what}.` : '') : !/^\d+$/.test(v) ? `The ${what} must be a whole number.` : +v < min ? `The ${what} must be ${min} or more.` : +v > max ? `The ${what} is too high.` : '',
  site: (name, host) => v => !v.trim() || new RegExp(`^https://([\\w-]+\\.)*(${host})/\\S*$`).test(v.trim()) ? '' : `Please paste the full ${name} link, starting with https://`,
  order: v => /^\s*(AL[\s-]*)?\d{4,}\s*$/i.test(v) ? '' : 'Please enter the number from your order, such as AL-1001.',
  both: (...f) => (v, fm) => { for (const g of f) { const e = g(v, fm); if (e) return e; } return ''; }
};
const MAIL = /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]{2,}$/;
const val = (fm, k) => fm.elements[k]?.value ?? '';
const RULES = {
  order: {
    email: v => !v.trim() || MAIL.test(v.trim()) ? '' : 'Please enter an email like name@gmail.com.',
    name: v => letters(v) < 3 ? 'Please enter your full name.' : '', phone: is.phone, city: v => letters(v) < 3 ? 'Please enter your city.' : '',
    address: v => !v.trim() ? 'Please enter your full address.' : v.trim().length < 10 ? 'Please enter the full address: house, street and area.' : ''
  },
  track: { no: is.order, phone: is.phone },
  join: { name: v => letters(v) < 3 ? 'Please enter your full name.' : '', login: is.login, password: v => v.length < 8 ? 'Please use at least 8 characters.' : '' },
  signin: { login: is.login, password: is.need('Please enter your password.') },
  reset: { login: is.login, code: v => v.replace(/\D/g, '').length === 8 ? '' : 'Please enter the 8 digit code we sent you.', password: v => v.length < 8 ? 'Please use at least 8 characters.' : '' },
  me: { phone: v => v.trim() ? is.phone(v) : '', name: v => letters(v) < 3 ? 'Please enter your full name.' : '', email: v => !v.trim() || MAIL.test(v.trim()) ? '' : 'Please enter an email like name@gmail.com.' },
  suggest: { text: is.need('Please write your suggestion.'), phone: v => v.trim() ? is.phone(v) : '' },
  gmail: { phone: v => v.trim() ? is.phone(v) : '' },
  review: { name: v => letters(v) < 2 ? 'Please enter your name.' : '', no: v => v.trim() ? is.order(v) : '', phone: is.phone, text: is.need('Please write a few words about the light.') },
  'a-setup': { code: v => /^\d{8}$/.test(v.trim()) ? '' : 'The setup code is 8 digits.', password: v => v.length < 8 ? 'Please use at least 8 characters.' : '' },
  'a-login': { user: is.need('Please enter your username.'), password: is.need('Please enter your password.') },
  'a-pw': { old: is.need('Please enter the admin password.'), user: v => /^[a-z0-9._-]{3,40}$/i.test(v.trim()) ? '' : 'Please use 3 to 40 letters or numbers, without spaces.', password: v => !v || v.length >= 8 ? '' : 'Please use at least 8 characters.', again: (v, fm) => v === val(fm, 'password') ? '' : 'The two new passwords are not the same.' },
  'a-save': {
    name: v => letters(v) < 2 ? "Please enter the light's name." : '', cat: v => v ? '' : 'Please choose a category.', newcat: (v, fm) => val(fm, 'cat') === '+' && letters(v) < 2 ? 'Please enter the new category name.' : '',
    price: is.whole('price', false, 1), stock: is.whole('stock', false),
    cost: is.whole('cost', false),
    disc: is.both(is.whole('discount', false), (v, fm) => !+v ? '' : val(fm, 'discType') === 'percent' ? (+v > 95 ? 'The discount can be 95 percent at most.' : '') : val(fm, 'price') && +v >= +val(fm, 'price') ? 'The discount must be less than the price.' : '')
  },
  'a-csave': { name: v => letters(v) < 2 ? 'Please enter the category name.' : '' },
  'a-ksave': { code: v => /^[A-Za-z0-9]{2,30}$/.test(v.trim()) ? '' : 'Please use 2 or more letters and numbers, without spaces.', value: (v, fm) => is.whole('discount', true, 1, val(fm, 'type') === 'percent' ? 100 : 1e8)(v), min: is.whole('minimum order', false) },
  'a-ssave': { title: is.need('Please enter the heading.'), label: (v, fm) => val(fm, 'link') && !v.trim() ? 'Please enter the words on the button.' : '' },
  'a-cust': { name: is.need("Please enter the customer's name."), phone: is.phone, email: v => !v.trim() || MAIL.test(v.trim()) ? '' : 'Please enter an email like name@gmail.com.' },
  'a-msg': { text: is.need('Please write your message.'), subject: (v, fm) => val(fm, 'way') === 'email' && !v.trim() ? 'Please enter the subject.' : '' },
  'a-sale': { pct: is.whole('discount', true, 0, 95) },
  'a-pay': { amount: is.whole('amount', true, 1) },
  'a-amt': { fee: is.whole('delivery charge', false), extra: is.whole('discount', false) },
  'a-own': { name: is.need("Please enter the customer's name."), phone: is.phone, email: v => !v.trim() || MAIL.test(v.trim()) ? '' : 'Please enter an email like name@gmail.com.', fee: is.whole('delivery charge', false), extra: is.whole('discount', false), paid: is.whole('amount', false) },
  'a-rsave': { title: is.need('Please enter a name for this video.'), url: v => !v.trim() || /^https:\/\/(www\.)?instagram\.com\/([\w.]+\/)?(reel|reels|p|tv)\/[\w-]+\/?(\?\S*)?$/.test(v.trim()) ? '' : 'Please paste the link of one reel or post, such as https://www.instagram.com/reel/ABC123/' },
  'a-sec': { title: is.need('Please enter the heading.'), label: (v, fm) => val(fm, 'link') && !v.trim() ? 'Please enter the words on the button.' : '' },
  'a-lots': { text: is.need('Please paste at least one name and number.') },
  'a-set': {
    deliveryFee: is.whole('delivery charge', false), freeOver: is.whole('amount', false),
    phone: v => /^\+?[\d\s-]{10,17}$/.test(v.trim()) ? '' : 'Please enter a phone number like +92 312 4828573.',
    email: v => !v.trim() || /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? '' : 'Please enter an email like name@gmail.com.',
    ig: is.site('Instagram', 'instagram\\.com'), fb: is.site('Facebook', 'facebook\\.com|fb\\.com'), wa: is.site('WhatsApp', 'whatsapp\\.com|wa\\.me'), yt: is.site('YouTube', 'youtube\\.com|youtu\\.be'), tt: is.site('TikTok', 'tiktok\\.com'),
    googleId: v => !v || /^\d{6,}-\w+\.apps\.googleusercontent\.com$/.test(v.trim()) ? '' : 'The Google sign in ID ends in .apps.googleusercontent.com.',
    gaId: v => !v || /^G-[A-Z0-9]{6,14}$/.test(v.trim()) ? '' : 'The Google Analytics ID looks like G-ABC1234567.', pixelId: v => !v || /^\d{10,18}$/.test(v.trim()) ? '' : 'The Meta Pixel ID is 15 or 16 digits.'
  }
};
function mark(el, msg) {
  if (!el?.id) return;
  let p = document.getElementById(el.id + '-err');
  if (!msg) { p?.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); return; }
  if (!p) { p = document.createElement('span'); p.className = 'err'; p.id = el.id + '-err'; (el.closest('.pwbox') || el).after(p); }
  p.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id);
}
const ruleOf = (fm, el) => RULES[fm?.dataset.f]?.[el.name];
const test1 = (fm, el) => { const m = el.validity?.badInput ? 'Please enter a number.' : ruleOf(fm, el)(el.value, fm); mark(el, m); return m; };
function check(fm) {
  let first;
  for (const k in RULES[fm.dataset.f] || {}) { const el = fm.elements[k]; if (el?.id && test1(fm, el)) first ??= el; }
  if (first) { first.closest('details')?.setAttribute('open', ''); first.focus(); first.scrollIntoView({ block: 'center' }); }
  return !first;
}
// Check a box when the person leaves it, and clear the message as soon as it is right.
document.addEventListener('focusout', e => { const el = e.target, fm = el.form; if (fm && ruleOf(fm, el) && el.value) test1(fm, el); });
document.addEventListener('input', e => { const el = e.target, fm = el.form; if (fm && el.getAttribute('aria-invalid') === 'true') ruleOf(fm, el) ? test1(fm, el) : mark(el); });
