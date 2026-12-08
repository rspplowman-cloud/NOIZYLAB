# GoDaddy, the Microsoft 365 trial, and one home at Infomaniak

**For:** Robert Stephen Plowman (RSP_001). **Checked:** 2026-12-08, from public registry (RDAP) and DNS records, plus sender and subject lines in rspplowman@gmail.com.
**Rule:** nothing here is done for you. Every step that moves, cancels or pays is RSP_001's, by hand (lightning before rain).

---

## 1. What is happening

- **The trial is not in DNS. It lives in the GoDaddy account.**
  - GoDaddy sells "Microsoft 365 from GoDaddy". When it is set up for a domain, GoDaddy creates a **Microsoft tenant that GoDaddy runs**, and adds the domain to it.
  - That product and that tenant stay until they are cancelled **inside the GoDaddy account**.
  - Changing name servers, or unlocking the domain, does not touch either one. That is why it keeps coming back.
- **Evidence for noizylab.ca:** its DNS still holds the record `MS=ms86233933`.
  - Microsoft asks for this record to prove a domain belongs to a tenant.
  - So noizylab.ca was added to a Microsoft tenant at some point. The record is left over, and the tenant still claims the domain.
  - noizylab.ca is **not registered at GoDaddy** (its registrar is CentralNic Canada). GoDaddy can still sell Microsoft 365 for it.
- **noizyfish.com:** DNS is at Netlify and holds no Microsoft records. So the push there comes only from the GoDaddy account product.
- **The loop that keeps it stuck:**
  - The GoDaddy account's contact email is `rsp@noizyfish.com` (`docs/identity/NOIZY-AI-SUPERADMIN-AND-COMMS-REBUILD.md`).
  - **noizyfish.com has no mail records, so that address accepts no mail.** Every GoDaddy notice, ticket reply and transfer code bounces.
  - Your exit letter to support@godaddy.com (30 May 2026) has **no reply** in this mailbox.
  - That email address does not start a transfer. A transfer is pulled by the **new** registrar, with an authorization code taken from the GoDaddy dashboard.

| Domain | Registrar | DNS | Microsoft trace | Mail today |
|---|---|---|---|---|
| fishmusicinc.com (2003) | GoDaddy | Netlify (NS1) | **Live Microsoft 365 in your own account** (`fishmusicinc.onmicrosoft.com`, made 30 Oct 2026), **not GoDaddy's**. See `FISHMUSICINC-MAIL-FIX.md` | Real mail may be there |
| noizyfish.com (2025) | GoDaddy | Netlify (NS1) | None in DNS. Product in GoDaddy account | **None: all mail bounces** |
| noizylab.ca (2025) | CentralNic Canada | Cloudflare | `MS=ms86233933` left in DNS | ImprovMX |
| noizy.ai | GoDaddy | Cloudflare | None | Cloudflare Email Routing |

## 2. Stop it, in this order

Do these on M2Ultra, signed in yourself. **Step 1 first:** without it, every later message bounces again.

1. **Give GoDaddy a working address.**
   - GoDaddy → **Account Settings → Login & PIN / Contact Info**: change `rsp@noizyfish.com` to `rsp@noizy.ai`.
   - Turn on two-step sign-in. Save the login in **Proton Pass (VAULT-OPS)**.
2. **Back up fishmusicinc.com mail before anything is cancelled.**
   - Sign in to Outlook on the web for each fishmusicinc.com mailbox. Export to a .pst file, or let Thunderbird download it all over IMAP.
   - Cancelling Microsoft 365 deletes that mail after a short grace period.
3. **Cancel the Microsoft products in GoDaddy.**
   - GoDaddy → **My Products → Email & Office**. List every Microsoft 365 plan and trial, with its domain and mailbox.
   - For noizylab.ca and noizyfish.com: **Cancel**. Also turn off **auto-renew**.
   - fishmusicinc.com is **not** in GoDaddy: its Microsoft 365 is your own account. Handle it with `FISHMUSICINC-MAIL-FIX.md`.
4. **Take the domains out of GoDaddy's Microsoft tenant.**
   - GoDaddy help: "Remove my email's domain from Microsoft". GoDaddy's support must do this when the tenant is theirs.
   - If they cannot: open a case with Microsoft 365 support. Ask them to release the domain, and prove you own it with a new TXT record.
5. **Remove the leftover record.** In Cloudflare, delete `MS=ms86233933` from noizylab.ca, **after step 4**.
6. **Lock noizyfish.com against spoofing** while it receives no mail:
   - SPF: `v=spf1 -all`.
   - DMARC: `v=DMARC1; p=reject`.
   - Or, if rsp@noizyfish.com is still wanted: forward it to rsp@noizy.ai.
7. **Check it worked:** run `python3 scripts/domain-audit/audit.py`. The `ms` column must show `-` for noizylab.ca and noizyfish.com.

## 3. APIs, MCPs and SDKs

| Service | API | MCP | SDK | Can it stop the trial? |
|---|---|---|---|---|
| **GoDaddy** | Domains API (developer.godaddy.com). Rules differ between GoDaddy's own pages: at least 1 domain for basic access, **50 domains for availability checks**, 20,000 calls a month | **Official, but search only**: availability and name ideas. No account, DNS or email tools | None official | **No.** No public API covers "Microsoft 365 from GoDaddy" |
| **Microsoft** | Graph API: list and delete a tenant's domains | Microsoft Learn MCP (docs only) | Graph SDKs | **Only with admin rights in that tenant.** GoDaddy runs it, so you have none until GoDaddy hands it over |
| **Infomaniak** | Official REST API, `api.infomaniak.com`, with tokens. Covers domains, DNS, mail, kDrive | **Unofficial only** (community projects). Some read browser cookies: **never with NOIZY accounts** | Unofficial Python CLI | Not applicable |
| **Cloudflare** | Full API | Official MCP servers | Official SDKs | Not applicable |

**So:** the GoDaddy trial is stopped by hand, once, in the dashboard (section 2). After that, leaving GoDaddy removes the problem for good.

## 4. One home at Infomaniak

### What Infomaniak can hold

- **Registration:** .com, .ca and .ai are all offered.
  - Transfer price for .ai is high: about **US$187** on a third-party price list, against about **US$16 for .ca**. Check Infomaniak's own price page.
  - noizy.ai renews at GoDaddy for now. Moving it is a cost decision, not a fix.
- **Mail:** Swiss-hosted mailboxes. They can replace Microsoft 365 for fishmusicinc.com.
- **DNS:** yes.
- **Accounts:** one login, one bill, two-step sign-in.

### What must stay at Cloudflare

- **The Tunnel needs Cloudflare DNS.** These public names reach M2Ultra through the Cloudflare Tunnel: `trace.noizylab.ca` and `social.noizy.ai` (`infra/m2ultra/ENTERPRISE-STACK.md`).
  - If noizy.ai or noizylab.ca DNS moves to Infomaniak, those names stop working.
  - Cloudflare's other method for outside DNS needs a paid Business plan.
- **HEAVEN, HALT and the other Workers** also run on Cloudflare.

### Recommendation

- **Infomaniak:** registrar for the GoDaddy domains (fishmusicinc.com, noizyfish.com), plus noizylab.ca when you choose. Mailboxes for fishmusicinc.com.
- **Cloudflare:** DNS for every domain, plus the Tunnel and Workers.
- **Result:** one place you pay for names and mailboxes, one place you run them. GoDaddy is gone completely.

### Order of moves

1. Section 2, steps 1 to 6.
2. Open the Infomaniak account (login `rsp@noizy.ai`; save it in VAULT-OPS).
3. Choose the fishmusicinc.com mail home (`FISHMUSICINC-MAIL-FIX.md`: iCloud, Microsoft 365 or Infomaniak). Import the backup from section 2, step 2.
4. Point fishmusicinc.com mail at that home (MX, SPF, DKIM, DMARC). Send test mail both ways.
5. If it left Microsoft: cancel Microsoft 365 at admin.microsoft.com and remove the domain there.
6. In GoDaddy, for fishmusicinc.com and noizyfish.com:
   1. Turn off the domain lock.
   2. Copy the authorization code.
7. Start each transfer **at Infomaniak** with that code. Approve the email that arrives at rsp@noizy.ai.
8. Close the GoDaddy account once both transfers show complete.

## 5. Decisions only RSP_001 can make

1. **Registrar:** Infomaniak, as asked. This **replaces** the earlier plan of Cloudflare Registrar (`docs/SOVEREIGN-STACK.md`). Cloudflare Registrar does not offer .ca.
2. **fishmusicinc.com mail:** iCloud+ (recommended), Microsoft 365, or Infomaniak. See `FISHMUSICINC-MAIL-FIX.md`.
3. **noizy.ai:** move it to Infomaniak (about US$187), or leave it at GoDaddy until its renewal date.
4. **noizyfish.com mail:** locked (no mail), or forwarded to rsp@noizy.ai.

## Sources

- GoDaddy, domain API access: https://www.godaddy.com/help/how-do-i-access-domain-related-apis-42424
- GoDaddy, remove a domain from Microsoft: https://www.godaddy.com/fr-ca/help/remove-my-emails-domain-from-microsoft-41363?lc=en-US
- Microsoft Q&A, releasing a domain from a GoDaddy tenant: https://learn.microsoft.com/en-us/answers/questions/5816054/need-help-to-release-domain-from-tenant
- Infomaniak .ca and .ai: https://www.infomaniak.com/en/domains/prices/ca, https://www.infomaniak.com/en/domains/prices/ai
- Third-party price list (not Infomaniak's): https://domainoffer.net/tld/ai/infomaniak
- Unofficial Infomaniak MCPs: https://github.com/daniviber/infomaniak_mcp, https://github.com/Mogacode-ma/infomaniak-mcp-agent

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
