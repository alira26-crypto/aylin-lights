"""What search engines read on every page: titles, descriptions, first text and structured data.

Used in two places, so both always say the same: app.py (server and export), and the "Pages" job of the live
repository, which makes a page for every light the owner adds in /admin. Needs nothing but Python.
"""
import json
import re
from datetime import datetime, timezone
from html import escape
from pathlib import Path

from money import final, lowest

HOSTS = ("ig", "fb", "tt", "yt", "wa")


def load(static):
    t = (Path(static) / "guides.js").read_text(encoding="utf-8")
    return tuple(json.loads(re.search(rf"^const {n} = (.*?);$", t, re.S | re.M)[1]) for n in ("CAT_TEXT", "GUIDES", "CATALOGS"))


def js(v):
    """JSON that is safe inside a <script>."""
    return json.dumps(v, ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def rupees(p):
    prices = [final(p, x) for x in lowest(p) if x is not None]
    return min(prices) if prices else None


def pic(p):
    return next((m["url"] for m in p["media"] if m["type"] == "image"), None) or next((m["img"] for m in p["media"] if m.get("img")), None)


class Site:
    """slash: static hosts serve folders, so there every address ends in a slash."""

    def __init__(self, d, base, texts, slash=False):
        self.d, self.base, self.slash = d, base, slash
        self.cats, self.guides, self.books = texts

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

    def home(self):
        d, base, s = self.d, self.base, self.d["settings"]
        ld = [{"@context": "https://schema.org", "@type": "Store", "@id": base + "#store", "name": "Aylin Lights and Power Supply", "alternateName": "Aylin Lights", "url": base, "image": base + "static/logo-512.png",
               "logo": base + "static/logo-512.png", "telephone": s["phone"], "email": s["email"], "address": {"@type": "PostalAddress", "streetAddress": s["address"], "addressLocality": "Lahore", "addressRegion": "Punjab", "addressCountry": "PK"},
               "areaServed": "PK", "currenciesAccepted": "PKR", "sameAs": [s[k] for k in HOSTS if s.get(k)]},
              {"@context": "https://schema.org", "@type": "WebSite", "name": "Aylin Lights", "url": base}]
        cats = "".join(f'<li><a href="/{self.at("c/" + c["id"])}">{escape(c["name"])}</a></li>' for c in d["categories"])
        return dict(path="", body=f"<h1>{escape(s['heroTitle'])}</h1><p>{escape(s['heroText'])}</p><ul>{cats}</ul>" + self.lights(d["products"][:12]) + self.guide_links(), ld=ld)

    def shop(self):
        return dict(path="shop", title="All lights with prices in Pakistan | Aylin Lights", desc="See every chandelier, wall light, hanging light and outdoor light from Aylin Lights, Lahore, with videos and prices. Delivery all over Pakistan.",
                    body="<h1>All lights</h1>" + self.lights(self.d["products"]))

    def sale(self):
        return dict(path="sale", title="Lights on sale in Pakistan | Aylin Lights", body="<h1>On sale</h1>" + self.lights([p for p in self.d["products"] if p["disc"]]))

    def category(self, c):
        x = self.cats.get(c["id"], {})
        items = [p for p in self.d["products"] if p["cat"] == c["id"]]
        text = x.get("text", "")
        return dict(path="c/" + c["id"], title=f"{x.get('title') or c['name'] + ' price in Pakistan'} | Aylin Lights",
                    desc=f"{c['name']} from Aylin Lights, Lahore. See designs, sizes and prices, and order online with delivery all over Pakistan.", img=c.get("img"),
                    body=f"<h1>{escape(c['name'])}</h1>" + self.lights(items) + (f"<p>{escape(text)}</p>" if text else ""),
                    ld=[self.crumbs(("All lights", "shop"), (c["name"], "c/" + c["id"]))])

    def product(self, p):
        base, c, n, img = self.base, next(c for c in self.d["categories"] if c["id"] == p["cat"]), rupees(p), pic(p)
        path, stars = "p/" + p["id"], [r["stars"] for r in self.d["reviews"] if r["product"] == p["id"]]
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
        return dict(path="catalog", title="Light catalogs 2027: chandeliers, wall and vanity lights | Aylin Lights", desc="Open the three Aylin Lights catalogs like a notebook: 123 chandeliers, 52 wall lights and 21 vanity lights. Turn the pages or download the PDF.",
                    img="static/catalog/chandeliers/cover.jpg", body=f"<h1>Catalogs</h1><ul>{rows}</ul>", ld=[self.crumbs(("Home", ""), ("Catalogs", "catalog"))])

    def book(self, b):
        """One catalog that opens like a notebook: a page of its own (catalog.html), without the shop around it."""
        return dict(path="catalog/" + b["id"], title=b["title"] + " | Aylin Lights", desc=b["desc"], img=f"static/catalog/{b['id']}/cover.jpg", ld=[self.crumbs(("Catalogs", "catalog"), (b["name"], "catalog/" + b["id"]))])

    def pages(self):
        """Every page that search engines should know. A category without lights is left out until it has some."""
        used = {p["cat"] for p in self.d["products"]}
        return [self.home(), self.shop(), self.help(), self.catalog_list(), self.guide_list()] + [self.guide(g) for g in self.guides] \
            + [self.category(c) for c in self.d["categories"] if c["id"] in used] + [self.product(p) for p in self.d["products"]]

    def sitemap(self):
        return ('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                + "".join(f"<url><loc>{escape(self.base + self.at(x['path']))}</loc></url>" for x in self.pages() + [self.book(b) for b in self.books]) + "</urlset>")

    def head(self, x, index=True, nonce=""):
        s, e, base = self.d["settings"], escape, self.base
        title, desc = x.get("title") or s["seoTitle"], (x.get("desc") or s["seoDesc"]).replace("\n", " ")
        if len(desc) > 165:
            desc = desc[:165].rsplit(" ", 1)[0].rstrip(",.") + "."
        url, image = base + self.at(x["path"]), self.full(x.get("img") or "static/logo-512.png")
        tag = lambda k, v: f'<meta property="{k}" content="{e(v)}">'
        n = f' nonce="{nonce}"' if nonce else ""
        return (f'<!--seo--><title>{e(title)}</title><base href="/"><meta name="description" content="{e(desc)}">'
                + (f'<link rel="canonical" href="{e(url)}">' if index else '<meta name="robots" content="noindex">')
                + tag("og:site_name", "Aylin Lights") + tag("og:locale", "en_PK") + tag("og:type", "product" if x["path"].startswith("p/") else "article" if x["path"].startswith("guide/") else "website") + tag("og:title", title)
                + tag("og:description", desc) + tag("og:url", url) + tag("og:image", image) + '<meta name="twitter:card" content="summary_large_image">'
                + "".join(f'<script type="application/ld+json"{n}>{js(v)}</script>' for v in x.get("ld", ())) + "<!--/seo-->")

    @staticmethod
    def first(x):
        """Plain text that is on the page before the shop itself opens."""
        return f'<!--first--><div class="first"><a href="/">Aylin Lights and Power Supply</a>{x.get("body", "")}</div><!--/first-->'
