#!/usr/bin/env python3
"""Domain audit: who holds each NOIZY domain, when it expires, and where its DNS and mail point. Read only.

    python3 scripts/domain-audit/audit.py                 # table to the screen
    python3 scripts/domain-audit/audit.py --json out.json # full results for the ledger

Public lookups only: RDAP (the registry's own record) and DNS over HTTPS (Cloudflare 1.1.1.1).
No login, no API key, nothing changed anywhere. Standard library only.
killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai
"""
import json, sys, urllib.request, urllib.parse, datetime as dt

DOMAINS = [  # every NOIZY domain named in the repo or the Notion domain portfolio
    "noizy.ai", "noisy.ai", "fishmusicinc.com", "noizyfish.com", "noizyfish.io", "noizfish.com",
    "noizylab.ca", "noizylab.com", "noizylab.io", "noizyvox.com", "noizyvox.ai",
    "noizykidz.com", "noizykids.com", "noizyworld.com", "wisdomproject.com",
    "noizyfish.ca", "fishmusicinc.ca", "noizy.ca", "noizyworld.ai", "noizymobile.com",
]
UA = {"User-Agent": "noizy-domain-audit/1.0", "Accept": "application/dns-json, application/rdap+json, application/json"}

def get(url, timeout=20, accept="application/rdap+json, application/json"):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"], "Accept": accept})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception as e:
        return None, str(e)

def dns(name, rtype):
    st, j = get("https://cloudflare-dns.com/dns-query?" + urllib.parse.urlencode({"name": name, "type": rtype}), accept="application/dns-json")
    if st != 200 or not isinstance(j, dict): return {"error": st}
    return {"rcode": j.get("Status"), "answers": [a["data"] for a in j.get("Answer", []) if a.get("name", "").rstrip(".").lower() in (name.lower(),) or rtype in ("CNAME",)]}

def rdap(domain):
    st, j = get("https://rdap.org/domain/" + domain)
    if st == 404: return {"registered": False}
    if st != 200 or not isinstance(j, dict): return {"registered": None, "error": st}
    ev = {e.get("eventAction"): e.get("eventDate", "")[:10] for e in j.get("events", [])}
    reg = ""
    for ent in j.get("entities", []):
        if "registrar" in ent.get("roles", []):
            for item in (ent.get("vcardArray") or [None, []])[1]:
                if item[0] == "fn": reg = item[3]
    return {"registered": True, "registrar": reg, "created": ev.get("registration", ""),
            "expires": ev.get("expiration", ""), "updated": ev.get("last changed", ""),
            "status": j.get("status", []),
            "nameservers": sorted(n.get("ldhName", "").lower() for n in j.get("nameservers", []))}

def audit(d):
    r = {"domain": d, "rdap": rdap(d)}
    for t in ("NS", "A", "AAAA", "MX", "TXT", "CAA"):
        r[t] = dns(d, t)
    r["DMARC"] = dns("_dmarc." + d, "TXT")
    r["www"] = dns("www." + d, "CNAME")
    r["autodiscover"] = dns("autodiscover." + d, "CNAME")
    txt = r["TXT"].get("answers", [])
    r["spf"] = next((t.strip('"') for t in txt if "v=spf1" in t), "")
    r["dmarc"] = next((t.strip('"') for t in r["DMARC"].get("answers", []) if "v=DMARC1" in t), "")
    mx = " ".join(r["MX"].get("answers", [])).lower()
    r["mail_to"] = ("Cloudflare Email Routing" if "mx.cloudflare.net" in mx else "Proton" if "protonmail" in mx
                    else "Google" if "google" in mx else "Microsoft 365" if "outlook" in mx else "GoDaddy" if "secureserver" in mx
                    else "Null MX (no mail)" if mx.strip() in ("0 .", "0 ") else ("other: " + mx[:60]) if mx else "none")
    ns = " ".join(r["NS"].get("answers", [])).lower()
    r["dns_at"] = ("Cloudflare" if "cloudflare" in ns else "GoDaddy" if "domaincontrol" in ns else "Namecheap" if "registrar-servers" in ns
                   else "Google/Squarespace" if "googledomains" in ns else "Netlify (NS1)" if "nsone.net" in ns
                   else "NameBright parking" if "namebright" in ns else "Bluehost parking (expired)" if "domainparkingserver" in ns
                   else ("other: " + ns[:60]) if ns else "none")
    # Microsoft 365 traces: a tenant ownership record (MS=ms...) or Outlook autodiscover.
    ms = [t.strip('"') for t in txt if t.strip('"').startswith("MS=")]
    if "outlook" in " ".join(r["autodiscover"].get("answers", [])).lower():
        ms.append("autodiscover->outlook")
    r["ms_tenant"] = ms
    exp = r["rdap"].get("expires")
    if exp:
        days = (dt.date.fromisoformat(exp) - dt.date.today()).days
        r["days_left"] = days
    return r

if __name__ == "__main__":
    rows = [audit(d) for d in DOMAINS]
    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        json.dump({"checked": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "domains": rows}, open(out, "w"), indent=1)
    for r in rows:
        a = r["rdap"]
        print(f'{r["domain"]:20} {"REG" if a.get("registered") else "FREE" if a.get("registered") is False else "?":4} '
              f'{a.get("registrar","")[:22]:22} exp {a.get("expires",""):10} ({r.get("days_left","")}) '
              f'DNS {r["dns_at"][:14]:14} mail {r["mail_to"][:26]:26} spf {"y" if r["spf"] else "-"} dmarc {"y" if r["dmarc"] else "-"} '
              f'ms {",".join(r["ms_tenant"]) or "-"}')
