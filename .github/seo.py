"""What search engines read on every page: titles, descriptions, first text and structured data.

Used in two places, so both always say the same: app.py (server and export), and the "Pages" job of the live
repository, which makes a page for every light the owner adds in /admin. Needs nothing but Python.
"""
import json
import re
from datetime import datetime, timezone
from html import escape
from pathlib import Path
from urllib.parse import quote

from money import final, lowest

HOSTS = ("ig", "fb", "wa")  # tt and yt hidden for now, see NET in static/shop.js


def load(static):
    t = (Path(static) / "guides.js").read_text(encoding="utf-8")
    return tuple(json.loads(re.search(rf"^const {n} = (.*?);$", t, re.S | re.M)[1]) for n in ("CAT_TEXT", "GUIDES", "CATALOGS")) \
        + (json.loads((Path(static) / "designs/designs.json").read_text(encoding="utf-8")),)


def js(v):
    """JSON that is safe inside a <script>."""
    return json.dumps(v, ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def rupees(p):
    prices = [final(p, x) for x in lowest(p) if x is not None]
    return min(prices) if prices else None


def pic(p):
    return next((m["url"] for m in p["media"] if m["type"] == "image"), None) or next((m["img"] for m in p["media"] if m.get("img")), None)


# The privacy page. The same words are in static/shop.js (PRIVACY), for people who open it inside the shop.
PRIVACY = [
    ("What we keep", "When you order: your name, mobile number, email if you give it, city, address and what you ordered. When you sign in: your name and your mobile number or email. When you write a review or a suggestion: your name, mobile number and your words."),
    ("Continue with Google", "If you sign in with Google, we receive only your name and email address. We never see your Google password, your mails, your contacts or anything else in your account."),
    ("What we use it for", "To confirm and deliver your order, to answer you, and to show your review with your first name only. We send offers only if you said yes to them. To stop them, reply STOP."),
    ("Who can see it", "Only the shop. We keep it in the shop's own private Google Sheet. We do not sell it or give it to anyone, except your name, number and address to the courier who brings your order."),
    ("On your device", "Your cart, your saved lights and your sign in stay in your own browser. Clearing your browser removes them. Our home page shows our Instagram posts, and Instagram may use its own cookies there."),
    ("See or delete your details", "Message us on WhatsApp or write to our email, and we will show you what we have or delete it."),
]


class Site:
    """slash: static hosts serve folders, so there every address ends in a slash."""

    def __init__(self, d, base, texts, slash=False):
        self.d, self.base, self.slash = d, base, slash
        self.cats, self.guides, self.books, self.looks = texts

    def at(self, path):
        return path + ("/" if self.slash and path else "")

    def full(self, u):
        return u if u.startswith("https://") else self.base + u

    def lights(self, items):
        out = []
        for p in items:
            n, img = rupees(p), pic(p)
            src = img if img and img.startswith("https://") else "/" + (img or "")
            out.append(f'<li><a href="/{self.at("p/" + p["id"])}">' + (f'<img src="{escape(src)}" alt="{escape(p["name"])}" width="240" height="284" loading="lazy">' if img else "")
                       + f'{escape(p["name"])}</a> {"Rs " + format(n, ",") if n is not None else "Ask for price"}</li>')
        return "<ul>" + "".join(out) + "</ul>"

    def crumbs(self, *items):
        return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": self.base + self.at(p)} for i, (n, p) in enumerate(items)]}

    def guide_links(self):
        return "<h2>Guides</h2><ul>" + "".join(f'<li><a href="/{self.at("guide/" + g["id"])}">{escape(g["name"])}</a></li>' for g in self.guides) + "</ul>"

    def look_links(self, cat=None):
        l = [x for x in self.looks if cat in (None, x["cat"])]
        return "<h2>Designs</h2><ul>" + "".join(f'<li><a href="/{self.at("designs/" + x["id"])}">{escape(x["name"])}, {len(x["lights"])} designs</a></li>' for x in l) + "</ul>" if l else ""

    def home(self):
        d, base, s = self.d, self.base, self.d["settings"]
        ld = [{"@context": "https://schema.org", "@type": "Store", "@id": base + "#store", "name": "Aylin Lights and Power Supply", "alternateName": "Aylin Lights", "url": base, "image": base + "static/logo-512.png",
               "logo": base + "static/logo-512.png", "telephone": s["phone"], "email": s["email"], "address": {"@type": "PostalAddress", "streetAddress": s["address"], "addressLocality": "Lahore", "addressRegion": "Punjab", "addressCountry": "PK"},
               "areaServed": "PK", "currenciesAccepted": "PKR", "sameAs": [s[k] for k in HOSTS if s.get(k)]},
              {"@context": "https://schema.org", "@type": "WebSite", "name": "Aylin Lights", "url": base}]
        cats = "".join(f'<li><a href="/{self.at("c/" + c["id"])}">{escape(c["name"])}</a></li>' for c in d["categories"])
        return dict(path="", img="static/slides/royal.webp", body=f"<h1>{escape(s['heroTitle'])}</h1><p>{escape(s['heroText'])}</p><ul>{cats}</ul>" + self.lights(d["products"][:12]) + self.look_links() + self.guide_links(), ld=ld)

    def shop(self):
        return dict(path="shop", title="All lights with prices in Pakistan | Aylin Lights", desc="See every chandelier, wall light, hanging light and outdoor light from Aylin Lights, Lahore, with videos and prices. Delivery all over Pakistan.",
                    body="<h1>All lights</h1>" + self.lights(self.d["products"]))

    def sale(self):
        return dict(path="sale", title="Lights on sale in Pakistan | Aylin Lights", desc="Lights on sale at Aylin Lights, Lahore: chandeliers, wall lights and more at a lower price while the sale lasts. Delivery all over Pakistan.", body="<h1>On sale</h1>" + self.lights([p for p in self.d["products"] if p["disc"]]))

    def category(self, c):
        x = self.cats.get(c["id"], {})
        items = [p for p in self.d["products"] if p["cat"] == c["id"]]
        text = x.get("text", "")
        return dict(path="c/" + c["id"], title=f"{x.get('title') or c['name'] + ' price in Pakistan'} | Aylin Lights",
                    desc=f"{c['name']} from Aylin Lights, Lahore. See designs, sizes and prices, and order online with delivery all over Pakistan.", img=c.get("img"),
                    body=f"<h1>{escape(c['name'])}</h1>" + self.lights(items) + (f"<p>{escape(text)}</p>" if text else "") + self.look_links(c["id"]),
                    ld=[self.crumbs(("All lights", "shop"), (c["name"], "c/" + c["id"]))])

    def product(self, p):
        base, c, n, img = self.base, next(c for c in self.d["categories"] if c["id"] == p["cat"]), rupees(p), pic(p)
        path, stars = "p/" + p["id"], [r["stars"] for r in self.d["reviews"] if r["product"] == p["id"] and r.get("buyer")]
        ld = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "description": p["desc"] or p["name"], "category": c["name"],
              "image": [self.full(u) for m in p["media"] for u in [m["url"] if m["type"] == "image" else m.get("img")] if u], "brand": {"@type": "Brand", "name": "Aylin Lights"}}
        if n is not None:
            ld["offers"] = {"@type": "Offer", "price": n, "priceCurrency": "PKR", "url": base + self.at(path),
                            "availability": "https://schema.org/" + ("OutOfStock" if p.get("stock") == 0 else "InStock")}
        if stars:
            ld["aggregateRating"] = {"@type": "AggregateRating", "ratingValue": round(sum(stars) / len(stars), 1), "reviewCount": len(stars)}
        cost = f"Rs {n:,}" if n is not None else "Ask for price"
        sizes = ", ".join([v["n"] for v in p.get("variants") or []] + [g["n"] for g in p.get("glasses") or []])
        src = img if img and img.startswith("https://") else "/" + (img or "")
        body = (f"<h1>{escape(p['name'])}</h1>" + (f'<img src="{escape(src)}" alt="{escape(p["name"])}" width="480" height="480">' if img else "")
                + f"<p>{cost}</p><p>{escape(p['desc'])}</p>" + (f"<p>{escape(sizes)}</p>" if sizes else ""))
        return dict(path=path, title=f"{p['name']} price in Pakistan | Aylin Lights", desc=f"{p['name']}, {cost}. " + (p["desc"] or f"{c['name']} from Aylin Lights with delivery all over Pakistan."),
                    img=img, body=body, ld=([ld] if n is not None or stars else []) + [self.crumbs(("All lights", "shop"), (c["name"], "c/" + c["id"]), (p["name"], path))])

    def help(self):
        s = self.d["settings"]
        return dict(path="help", title="Help, delivery and contact | Aylin Lights", desc="How to order lights from Aylin Lights, Lahore: payment, delivery all over Pakistan, phone, WhatsApp and email.",
                    body=f"<h1>Help and contact</h1><p>{escape(s['about'])}</p><p>{escape(s['policy'])}</p><p>{escape(s['phone'])} {escape(s['email'])} {escape(s['address'])}</p>" + self.guide_links())

    def room(self):
        return dict(path="room", title="Try lights in your room: how many lights fit? | Aylin Lights", desc="Type your room size or use a photo, put chandeliers and wall lights in it, and see how many lights, COB spots and strip lights your room needs.", img="static/room-cover.webp",
                    body="<h1>Try lights in your room</h1><p>Type the width, length and ceiling height of your room in feet. See which chandelier size suits it, how many COB spots fit on the ceiling, how many wall lights fit on each wall, and how long a strip light you need. You can also use a photo of your room and place our lights in it.</p>" + self.guide_links(),
                    ld=[self.crumbs(("Home", ""), ("Try lights in your room", "room"))])

    def privacy(self):
        s = self.d["settings"]
        return dict(path="privacy", title="Privacy policy | Aylin Lights", desc="What Aylin Lights keeps about you when you order or sign in, why, and how to have it deleted.",
                    body="<h1>Privacy policy</h1>" + "".join(f"<h2>{escape(a)}</h2><p>{escape(b)}</p>" for a, b in PRIVACY) + f"<p>{escape(s['phone'])} {escape(s['email'])}</p>")

    def guide_list(self):
        return dict(path="guide", title="Lighting guides for your home | Aylin Lights", desc="Easy guides for choosing lights: chandelier size, light colour and a room by room plan for a new house.", body="<h1>Lighting guides</h1>" + self.guide_links())

    def guide(self, g):
        path = "guide/" + g["id"]
        body = f"<h1>{escape(g['name'])}</h1>" + "".join(f"<h2>{escape(a)}</h2><p>{escape(b)}</p>" for a, b in g["body"]) + (f'<p><a href="/{self.at("c/" + g["cat"])}">See our lights</a></p>' if g["cat"] else "")
        who = {"@type": "Organization", "name": "Aylin Lights and Power Supply", "url": self.base}
        return dict(path=path, title=g["title"], desc=g["desc"], body=body, ld=[
            {"@context": "https://schema.org", "@type": "Article", "headline": g["name"], "description": g["desc"], "image": self.base + "static/logo-512.png", "author": who, "publisher": who, "mainEntityOfPage": self.base + self.at(path)},
            self.crumbs(("Guides", "guide"), (g["name"], path))])

    def catalog_list(self):
        rows = "".join(f'<li><a href="/{self.at("catalog/" + b["id"])}"><img src="/static/catalog/{b["id"]}/cover.webp" alt="{escape(b["name"])} catalog" width="480" height="679" loading="lazy">{escape(b["name"])}, {b["lights"]} designs</a></li>' for b in self.books)
        return dict(path="catalog", title="Light catalogs 2027: fanoos, wall and vanity | Aylin Lights", desc="Open the three Aylin Lights catalogs like a notebook: 123 chandeliers, 52 wall lights and 21 vanity lights. Turn the pages or download the PDF.",
                    img="static/catalog/chandeliers/cover.jpg", body=f"<h1>Catalogs</h1><ul>{rows}</ul>", ld=[self.crumbs(("Home", ""), ("Catalogs", "catalog"))])

    def book(self, b):
        """One catalog that opens like a notebook: a page of its own (catalog.html), without the shop around it."""
        return dict(path="catalog/" + b["id"], title=b["title"] + " | Aylin Lights", desc=b["desc"], img=f"static/catalog/{b['id']}/cover.jpg", ld=[self.crumbs(("Catalogs", "catalog"), (b["name"], "catalog/" + b["id"]))])

    def look_list(self):
        """Every kind of light in the 2027 catalogs, as pages with pictures and names (designs.html)."""
        n = sum(len(x["lights"]) for x in self.looks)
        cards = "".join(f'<li><a href="/{self.at("designs/" + x["id"])}"><img src="/static/designs/{x["lights"][0]["img"]}" alt="{escape(x["name"])}: {escape(x["lights"][0]["name"])}" width="{x["lights"][0]["w"]}" height="{x["lights"][0]["h"]}"{"" if i < 4 else ' loading="lazy"'}><h2>{escape(x["name"])}</h2><p>{len(x["lights"])} designs</p></a></li>' for i, x in enumerate(self.looks))
        return dict(path="designs", title="Fanoos, chandelier and wall light designs in Pakistan", desc=f"{n} light designs with pictures: crystal and modern fanoos, ring chandeliers, hanging lights, wall lights and mirror lights. Delivery all over Pakistan.",
                    img="static/designs/" + self.looks[0]["lights"][0]["img"], body=f'<h1>Light designs 2027</h1><p class="lead">{n} designs from our catalogs, sorted by where you will use them.</p><p class="mut">Every light has a number. Send it to us on WhatsApp and we tell you the size, the light colours and the price.</p><ul class="g c">{cards}</ul><p></p>',
                    ld=[self.crumbs(("Home", ""), ("Designs", "designs"))])

    def look(self, x):
        phone = re.sub(r"^0", "92", re.sub(r"\D", "", self.d["settings"]["phone"]))
        wa = lambda t: f"https://wa.me/{phone}?text={quote(t)}"
        path, link = "designs/" + x["id"], lambda p, n: f'<a href="/{self.at(p)}">{escape(n)}</a>'
        cards = "".join(f'<li id="{l["img"][:-5]}"><img{"" if .55 < l["w"] / l["h"] < 1.5 else ' class="f"'} src="/static/designs/{l["img"]}" alt="{escape(l["name"])}, {escape(l["text"].split(". ")[0].rstrip(".").lower())}" width="{l["w"]}" height="{l["h"]}"{"" if i < 4 else ' loading="lazy"'}><h2>{escape(l["name"])}</h2><p class="no">{escape(l["code"])}</p><p>{escape(l["text"])}</p>'
                        f'<a class="ask" target="_blank" rel="noopener" href="{escape(wa(f"Assalam o Alaikum, please tell me the price of {l['name']}, {l['code']}."))}" aria-label="Ask the price of {escape(l["name"])}">Ask the price</a></li>' for i, l in enumerate(x["lights"]))
        tips = "".join(f"<section><h2>{escape(a)}</h2><p>{escape(b)}</p></section>" for a, b in x["body"])
        more = "".join(f"<li>{link('designs/' + y['id'], y['name'])}</li>" for y in self.looks if y is not x)
        body = (f'<nav class="crumb" aria-label="Where you are">{link("", "Home")}<span>/</span>{link("designs", "Designs")}<span>/</span><span>{escape(x["name"])}</span></nav>'
                f'<h1>{escape(x["name"])}</h1><p class="lead">{escape(x["intro"])}</p><p class="mut">{len(x["lights"])} designs. Delivery all over Pakistan. Tap "Ask the price" and we answer on WhatsApp.</p><ul class="g">{cards}</ul>'
                f'<div class="tips">{tips}<section><h2>Read more</h2><p>{link("guide/fanoos-price", "What decides the price of a fanoos?")}</p><p>{link("guide/chandelier-size", "Which size for my room?")}</p></section></div>'
                f'<div class="more"><h2>More designs</h2><ul>{more}</ul></div>'
                f'<div class="end"><p>Saw a design somewhere else? Send us the picture and your room size.</p><a class="btn" target="_blank" rel="noopener" href="{escape(wa("Assalam o Alaikum, I want to ask about " + x["name"].lower() + "."))}">Ask on WhatsApp</a></div>')
        ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": x["name"], "description": x["desc"], "url": self.base + self.at(path), "mainEntity": {"@type": "ItemList", "numberOfItems": len(x["lights"]), "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": l["name"], "url": self.base + self.at(path) + "#" + l["img"][:-5], "image": self.base + "static/designs/" + l["img"]} for i, l in enumerate(x["lights"])]}}
        return dict(path=path, title=x["title"], desc=x["desc"], img="static/designs/" + x["lights"][0]["img"], body=body, ld=[ld, self.crumbs(("Home", ""), ("Designs", "designs"), (x["name"], path))])

    def pages(self):
        """Every page that search engines should know. A category without lights is left out until it has some."""
        used = {p["cat"] for p in self.d["products"]}
        return [self.home(), self.shop(), self.room(), self.help(), self.privacy(), self.catalog_list(), self.guide_list()] + [self.guide(g) for g in self.guides] \
            + [self.category(c) for c in self.d["categories"] if c["id"] in used] + [self.product(p) for p in self.d["products"]]

    def sitemap(self):
        return ('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                + "".join(f"<url><loc>{escape(self.base + self.at(x['path']))}</loc></url>" for x in self.pages() + [self.book(b) for b in self.books] + [self.look_list()] + [self.look(x) for x in self.looks]) + "</urlset>")

    def head(self, x, index=True, nonce=""):
        s, e, base = self.d["settings"], escape, self.base
        title, desc = x.get("title") or s["seoTitle"], (x.get("desc") or s["seoDesc"]).replace("\n", " ")
        if len(desc) > 165:
            desc = desc[:165].rsplit(" ", 1)[0].rstrip(",.") + "."
        # The big first picture of the home page comes right after the scripts (they have high priority, this does not),
        # unless the owner put his own picture there or hid that part.
        top = next((h for h in s.get("home") or [] if h.get("k") == "hero"), {})
        first = not x["path"] and index and not top.get("media") and top.get("on", True) is not False
        url, image = base + self.at(x["path"]), self.full(x.get("img") or "static/logo-512.png")
        tag = lambda k, v: f'<meta property="{k}" content="{e(v)}">'
        n = f' nonce="{nonce}"' if nonce else ""
        return (f'<!--seo--><title>{e(title)}</title><base href="/"><meta name="description" content="{e(desc)}">'
                + ('<link rel="preload" as="image" href="static/slides/royal-600.webp" media="(max-width:760px)"><link rel="preload" as="image" href="static/slides/royal.webp" media="(min-width:761px)">' if first else "")
                + (f'<link rel="canonical" href="{e(url)}">' if index else '<meta name="robots" content="noindex">')
                + tag("og:site_name", "Aylin Lights") + tag("og:locale", "en_PK") + tag("og:type", "product" if x["path"].startswith("p/") else "article" if x["path"].startswith("guide/") else "website") + tag("og:title", title)
                + tag("og:description", desc) + tag("og:url", url) + tag("og:image", image) + '<meta name="twitter:card" content="summary_large_image">'
                + "".join(f'<script type="application/ld+json"{n}>{js(v)}</script>' for v in x.get("ld", ())) + "<!--/seo-->")

    @staticmethod
    def first(x):
        """Plain text that is on the page before the shop itself opens."""
        return f'<!--first--><div class="first"><div class="load" role="status"><img src="/static/logo-192.webp" width="132" height="132" alt=""><p>Where every room tells a story of light</p><small>One moment, we are switching on the lights for you</small></div><a href="/">Aylin Lights and Power Supply</a>{x.get("body", "")}</div><!--/first-->'
