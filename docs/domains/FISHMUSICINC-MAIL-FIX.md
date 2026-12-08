# fishmusicinc.com mail: why Apple rejects it, and the fix

**For:** Robert Stephen Plowman (RSP_001). **Checked:** 2026-12-08.
**Addresses:** rp@, info@, gofish@, rsp@ fishmusicinc.com.
**Evidence:** public DNS, Microsoft's public sign-in lookup, and bounce notices in rspplowman@gmail.com.

---

## 1. What went wrong, in order

1. **Until at least 13 Oct 2026, fishmusicinc.com had no mail server listed (no MX record).**
   - Senders then try the website's servers instead (18.208.88.157 and 98.84.224.111, the Netlify site). Those servers do not take mail.
   - Gmail's bounces to rp@fishmusicinc.com show exactly that: "timed out" on those two addresses (30 Sep to 13 Oct 2026).
   - **Anything Apple sent then (verification codes, the Family Sharing invite) never arrived.** Apple treats an address it cannot reach as unverified.
2. **On 30 Oct 2026 a Microsoft 365 account was made for the domain.**
   - Name: `fishmusicinc.onmicrosoft.com`. Admin sign-in: `rsp320521@fishmusicinc.onmicrosoft.com` (the code went to rsplowman@icloud.com).
   - **It is your own Microsoft account, not GoDaddy's.** Microsoft's public lookup confirms the domain belongs to it.
   - The domain's mail now goes to Microsoft: MX `fishmusicinc-com.mail.protection.outlook.com`.
3. **What is still wrong today:**

| Check | Now | Problem |
|---|---|---|
| Mailboxes | Unknown | Microsoft rejects mail for an address with **no licensed mailbox**. If rp@, info@, gofish@ or rsp@ is missing, Apple's mail to it bounces |
| Subscription | Probably a trial from 30 Oct | A one-month trial ends about 29 Nov. **After that, mailboxes stop working in stages** |
| SPF | `include:spf.protection.outlook.com -all` | Mail sent from these addresses **through iCloud** (Apple Mail's default) is **hard-failed**: only Microsoft may send |
| DKIM | **None** | No signature for fishmusicinc.com. Receivers trust the mail less |
| DMARC | `p=none` | No protection against spoofing |

- **Registry note:** the current registration of fishmusicinc.com starts 27 Jan 2003. If you have had the name since 1996, an earlier registration lapsed or was held another way. Worth checking your 1996 paperwork for the record.

## 2. First: what exactly does Apple say?

The fix depends on where Apple refuses. Look at the exact message:

| Where | Likely message | Cause |
|---|---|---|
| Apple Account (sign-in email or Contact info) | "Not available" / "already in use" | The address already belongs to another Apple Account. Sign in to that one, or remove the address from it |
| Apple Account | Code never arrives | Mail to the address is not delivered (section 1) |
| iCloud Mail → Custom Email Domain | "Domain cannot be verified" / "in use" | The domain's mail points at Microsoft, not iCloud |
| iCloud Mail → Custom Email Domain | Cannot add the 4th address | **The old limit was 3 addresses per domain.** Apple raised it to about 10 in October 2026. Update the device and try again |
| Sending from Apple Mail | Messages bounce or go to spam | SPF `-all` blocks iCloud as a sender |

## 3. The fix: pick one home for the four addresses

### Option A (recommended): iCloud+ Custom Email Domain

- **Why:** you live on Apple devices. Mail, codes and invites land where you already are, at no extra bill (you have iCloud+). Apple now allows enough addresses for all four.
- **Steps (on M2Ultra, in Safari):**
  1. In Microsoft 365, **export each mailbox first** (Outlook on the web, or Thunderbird over IMAP).
  2. Go to icloud.com/mail → **Settings → Custom Email Domain → Add a domain you own** → `fishmusicinc.com`.
  3. Add all four addresses: rp, info, gofish, rsp.
  4. Apple shows **its exact records**. Enter them where the DNS lives (Netlify DNS today):
     - **MX:** `mx01.mail.icloud.com` and `mx02.mail.icloud.com`, priority 10. **Delete** the Outlook MX.
     - **TXT:** the `apple-domain=` value Apple gives.
     - **SPF (replace the old one):** `v=spf1 include:icloud.com ~all`.
     - **DKIM (CNAME):** `sig1._domainkey` → the value Apple gives.
     - **DMARC:** start with `v=DMARC1; p=quarantine; rua=mailto:rsp@noizy.ai`.
     - **Delete** `autodiscover` → `autodiscover.outlook.com`.
  5. Back in iCloud: **Finish setup**. Send a test to each address from Gmail.
  6. Then cancel Microsoft 365 in admin.microsoft.com and remove fishmusicinc.com from that account (**Settings → Domains → Remove**).

### Option B: keep Microsoft 365

- **Steps:**
  1. Sign in at admin.microsoft.com as `rsp320521@fishmusicinc.onmicrosoft.com`.
  2. **Billing → Your products:** check the plan is paid, not an expired trial.
  3. **Users → Active users:** make sure each of the four addresses has a licensed mailbox. One mailbox can hold the others as aliases.
  4. **Turn on DKIM:** Microsoft Defender → Email authentication → DKIM → fishmusicinc.com. Add the two CNAMEs it shows, then **Enable**.
  5. In Apple Mail, send from these addresses **through Microsoft's server** (smtp.office365.com), not iCloud.
- **Cost:** a monthly Microsoft bill, and a third mail system beside iCloud and Proton.

### Option C: Infomaniak (the "one home" plan)

- Possible: create the four mailboxes at Infomaniak and point MX, SPF and DKIM there (`GODADDY-M365-AND-INFOMANIAK-MOVE.md`).
- **Apple still works** with any working mailbox. Codes and invites arrive; you read them in Apple Mail over IMAP.

## 4. Done when

- [ ] A test from Gmail to each of the four addresses arrives.
- [ ] A reply from each address reaches Gmail, and the headers show `spf=pass`, `dkim=pass`, `dmarc=pass`.
- [ ] Apple accepts the address and its code arrives.
- [ ] `python3 scripts/domain-audit/audit.py` shows the new mail home for fishmusicinc.com.

## Sources

- Apple, Custom Email Domain: https://support.apple.com/en-gb/102540
- Reports of the raised address limit (Oct 2026): https://9to5mac.com/2026/10/05/icloud-just-rolled-out-an-improved-perk-for-subscribers/, https://macrumors.com/2026/10/06/apple-quietly-icloud-plus-email-feature

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
