"""All price maths in one place. static/calc.js holds the same rules for the browser."""


def final(p, base):
    """What the customer pays for one piece after this light's own discount."""
    if base is None or not p.get("disc"):
        return base
    if p.get("discType") == "fixed":
        return max(1, base - p["disc"])
    return (base * (100 - p["disc"]) + 50) // 100


def base_price(p, option=None):
    return option["price"] if option and option["price"] is not None else p["price"]


def build(p, variant=None, parts=None):
    """One piece as the customer built it: (full price, what the customer pays, text for the order, problem).
    parts says how many of each glass, such as {"Round ball": 2}."""
    options, glasses, parts = p.get("variants") or [], p.get("glasses") or [], parts if isinstance(parts, dict) else {}
    v = next((v for v in options if v["n"] == variant), None)
    if options and not v:
        return None, None, "", f"Please choose a {(p.get('optName') or 'Size').lower()} for {p['name']}."
    words, full, n = [v["n"]] if v else [], base_price(p, v), 0
    if glasses:
        known = {g["n"] for g in glasses}
        if any(type(c) is not int or c < 0 or k not in known for k, c in parts.items()) or not any(parts.values()):
            return None, None, "", f"Please choose the glasses for {p['name']}."
        for g in glasses:
            c = parts.get(g["n"], 0)
            if c:
                n += c
                words.append(f"{c} x {g['n']}")
                full = None if full is None or g["price"] is None else full + g["price"] * c
        low, high = p.get("glassMin") or 1, p.get("glassMax") or 99
        if n < low:
            return None, None, "", f"{p['name']} needs at least {low} glasses."
        if n > high:
            return None, None, "", f"{p['name']} can have {high} glasses at most."
    return full, final(p, full), ", ".join(words), ""


def lowest(p):
    """The full price of every size with the fewest glasses, all of the cheapest kind. None where a price is missing."""
    glasses = p.get("glasses") or []
    priced = [g["price"] for g in glasses if g["price"] is not None]
    out = []
    for v in p["variants"] or [None]:
        b = base_price(p, v)
        out.append(None if b is None or (glasses and not priced) else b + (min(priced) * (p.get("glassMin") or 1) if priced else 0))
    return out


def total(o):
    """Fill in every sum on an order from its lines."""
    o["sub"] = sum(i["price"] * i["qty"] for i in o["items"])
    o["saved"] = sum((i.get("list", i["price"]) - i["price"]) * i["qty"] for i in o["items"])
    o["total"] = max(0, o["sub"] - o["disc"] - o.get("extra", 0)) + (o["fee"] or 0)
    o["paid"] = sum(p["amount"] for p in o.get("payments", []))
    o["due"] = o["total"] - o["paid"]
    return o


def from_old(p):
    """Older records kept the sale price and an old price. Turn that into price plus discount, same result."""
    was = p.pop("was", None)
    p.setdefault("disc", 0)
    p.setdefault("discType", "percent")
    p.setdefault("cost", None)
    if was and p["price"] is not None and was > p["price"]:
        gap = was - p["price"]
        p.update(price=was, disc=gap, discType="fixed")
        for v in p["variants"]:
            if v["price"] is not None:
                v["price"] += gap
    return p
