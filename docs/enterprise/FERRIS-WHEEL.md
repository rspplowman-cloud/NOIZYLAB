# THE FERRIS WHEEL: every NOIZYWORLD seat as a business division

**For:** Robert Stephen Plowman (RSP_001). **Written:** 2026-12-08, by Claude.
**What this is:** one page that puts every brand in its own seat, shows how each seat earns, and shows the one hub that turns the wheel.
**Rule:** the creative work only creates. The wheel does the rest: consent, catalog, licensing, payment, books.

---

## 1. The short answer

- **13 seats, one hub.** Each brand is a division with one job and one way to earn.
- **The hub is shared:** Forgejo (code), n8n (operations), Langfuse (AI quality and cost), Mastodon (public voice), HEAVEN (consent), the ledger and NOIZYBKZ (money and books), HALT (stop).
- **Most of the hub already exists** in this repo. This page adds Langfuse, Mastodon and PyRIT (`infra/m2ultra/ENTERPRISE-STACK.md`).
- **Honest limit:** no system earns by itself. Money comes from **customers paying for something**. The wheel removes every manual step **after** a sale. It cannot make the first sale.
- **The fastest money is in seats that already have product:** FISHMUSICINC and NOIZYFISH (sync and catalog licensing). Start there.

---

## 2. The seats

Status comes from `governance/BRAND_MAP.md`. "First dollar" is the one thing missing before that seat can take money.

| Seat | Division job | Who pays, for what | Money path | Status | First dollar needs |
|---|---|---|---|---|---|
| **FISHMUSICINC** | Legal entity, original catalog, contracts | Film, TV, game and ad buyers: **sync licences** | Licence fee → ledger → **75% to creator automatically** → NOIZYBKZ | 🟡 Legacy/Active | Licence price list and a checkout page on fishmusicinc.com |
| **NOIZYFISH** | Production company, living catalog, LIFELUV | Labels, artists, brands: **production, catalog licensing**; listeners: downloads | Same path as FISHMUSICINC | 🟢 Live | Catalog listed with prices (THE-AQUARIUM index feeds it) |
| **THE-AQUARIUM** | Audio vault: 34TB, 888 titles (CLIENT#1 RSP001) | Nobody directly. It **feeds** FISHMUSICINC and NOIZYFISH | Internal: every licensed title traces back here | 🔴 Repo missing | Catalog index (n8n `noizy-catalog-index` already exists) |
| **NOIZYVOX** | Sovereign voice consent platform | Voice artists and studios: **consent-safe voice licensing**, subscription | Licence → consent check in HEAVEN → 75/25 | 🔴 Repo missing | Consent record format live in HEAVEN; first voice in the voicebank (`sites/noizyvox-voicebank`) |
| **NOIZYKIDZ** | Haptic music education, Deaf-first | Schools, boards, grants, families: **licences and programs** | Grant or school contract → NOIZYBKZ | 🟡 In development | A pilot school and a grant application. **Never-to-AI**: children's data stays off every AI service |
| **NOIZYLAB** | Research and shared tooling | Other studios: **tools, consulting, open-core** | Contract or sponsorship → NOIZYBKZ | 🟢 Live | One packaged tool with a price |
| **NOIZY.AI** | Intelligence layer, A.I.V.A., GABRIEL and LUCY | Creators: **AI assistant subscription** | Subscription → NOIZYBKZ | 🟢 Live | Billing (decision §6) and a red-team pass (`redteam/`) |
| **DREAMCHAMBER** | 500-year creative sanctuary | Creators: **studio sessions, memberships** | Membership → NOIZYBKZ | 🟢 Live | Membership offer and billing |
| **NOIZYWORLD** | 10-year sovereign commerce system | Everyone, through the other seats: **the storefront** | The checkout every seat uses | 🟡 In development | One shared checkout (decision §6) |
| **2NDACT** | Universal bridge app | Users: **app subscription** | Subscription → NOIZYBKZ | 🟡 In development | A working build |
| **THE-OLD-GUARD** | ResurrectionOS, charitable refurbishment | Donors, sponsors, grants: **charitable program** | Donation → separate charity books | 🟢 Live | Charity or non-profit structure, **kept apart** from company money |
| **THE-GATHERED** | Community gathering point | Members: **community membership**; also the WhatsApp channel | Membership → NOIZYBKZ | 🟢 Live | Membership offer. The **one public door**: everything else stays private |
| **NOIZYANTHROPIC** | AI governance and doctrine | Organisations: **AI ethics and consent audits** | Contract → NOIZYBKZ | 🔴 Repo missing | One written audit offer |

---

## 3. The hub: what turns the wheel

| Part | Its one job | Where it lives | Status |
|---|---|---|---|
| **Forgejo** | Private home of every repo; CI with Forgejo Actions | `infra/m2ultra/docker-compose.yml`, `scripts/sovereign-git/` | Built. Mirror names fixed today (two repos with one name no longer collide) |
| **n8n** | Runs the operations: catalog, briefs, payouts, posts | `infra/n8n/workflows/` | Built. 3 workflows today |
| **Langfuse** | Watches every AI call: quality, cost, errors, prompts | `infra/m2ultra/compose.langfuse.yml` | **New today**, not started yet |
| **Mastodon** | One public voice, single-user, on NOIZY's own server | `infra/m2ultra/compose.mastodon.yml` | **New today**, not started yet |
| **PyRIT** | Automated attacks on GABRIEL, LUCY and every agent | `redteam/pyrit/` | **New today**, plan only |
| **HEAVEN** | Consent kernel: no consent, no use | Cloudflare Worker | Live |
| **Ledger** | Who earned what, chained and provable | `services/ledger/` | Built, anchoring switched off |
| **covenant-math** | Proves 75/25 holds for each product | `services/covenant-math/` | Built and tested |
| **NOIZYBKZ** | The books: bank imports, staging, reports | `docs/finance/` | Imports built |
| **HALT** | Stops every automated job | `workers/halt/` | Live |

---

## 4. How one sale moves (the self-running part)

1. A buyer picks a track on fishmusicinc.com and pays.
2. **HEAVEN** checks consent for that track. No consent: the sale stops and the money is refunded.
3. The **ledger** records the sale: track, buyer, amount, creator.
4. **covenant-math** splits it: hard costs at invoice, then **75% creator, 25% NOIZY**.
5. **n8n** sends the creator's share. **No invoice, no threshold, no net-90.**
6. **NOIZYBKZ** books both sides.
7. **Mastodon** posts the release or placement, if RSP_001 approved that kind of post.
8. **Langfuse** shows any AI step in that chain, with its cost.

Steps 2 to 8 need nobody. Step 1 needs a buyer. Step 5 needs a payment rail (decision §6).

---

## 5. What must never ride the wheel

- **Consent records, NOIZYKIDZ, family, the vault:** never to any AI service, never on Mastodon, never in Langfuse traces (`docs/SOVEREIGN-STACK.md`).
- **LLTs are access only, never cash.**
- **Charity money (THE-OLD-GUARD) stays in its own books.**
- **No public repos.** THE-GATHERED is a public *community*, not a public *repo*.

---

## 6. Decisions only RSP_001 can make

1. **Payment rail.** Card payments need a licensed processor; none is FOSS. Options to research: Stripe, Square, or a Canadian processor. Payouts to creators need the same rail. TODAQ payments were already ruled out (`docs/SOVEREIGN-STACK.md`).
2. **Billing software.** Lago (open source billing) is a candidate for subscriptions. **Not researched yet**: needs a licence check and a red-team pass first.
3. **Which account runs the stack.** The request named `rspnoisy@gmail.com`. The identity doctrine names `rsp@noizy.ai` (super admin) and `noizyworld@proton.me` (break-glass). A Gmail address would add a third root. Recommendation: use `rsp@noizy.ai` for Forgejo, Langfuse and Mastodon.
4. **Mastodon's name.** `LOCAL_DOMAIN` can never change later. Proposed: `social.noizy.ai`.
5. **First seat to switch on.** Recommendation: **FISHMUSICINC sync licensing**. Catalog, contracts, covenant math and ledger already exist.
6. **The physical-goods rule.** 75/25 of gross loses money on vinyl and merch (`docs/economics/75-25-SURVEY-AND-MODEL.md`). The hard-cost rule needs RSP_001's yes.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
