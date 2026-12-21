# Security Audit Report — MSS (Mozambique Support Services)

**Audit Date:** 2026-12-21  
**Target Workspace:** `c:\Users\Dell\Documents\DEVPROJECTS\MSS`  
**Production URL Checked:** `https://www.msservices.co.mz/` (Vercel)  
**Production Readiness Status:** **READY FOR PRODUCTION (Pending Deployment of `vercel.json`, `app.js`, and `index.html`)**

---

## 1. Scope & Architecture Assessment

| Area | Status in Project | Assessment |
| :--- | :--- | :--- |
| **Frontend** | Present (`index.html`, `app.js`) | Audited & hardened |
| **Backend / APIs** | Not present (static site) | N/A — no server-side endpoints |
| **Authentication / Sessions** | Not present (public brochure site) | N/A — no login, cookies, or tokens |
| **Database** | Not present | N/A — no DB connections or queries |
| **File Uploads** | Not present | N/A — no upload handlers |
| **Dependencies (`package.json`, etc.)** | Not present (zero third-party JS packages) | Audited — only external dependency is Google Fonts CSS (`fonts.googleapis.com` / `fonts.gstatic.com`) |
| **Infrastructure (Live HTTP Headers)** | Vercel static hosting (`https://www.msservices.co.mz/`) | Audited via `curl.exe -I` & hardened via `vercel.json` |

---

## 2. Vulnerabilities Identified & Remediated

### Summary by Severity
- **Critical:** 0
- **High:** 0
- **Medium:** 1 (Fixed)
- **Low:** 3 (Fixed)
- **Informational:** 1 (Documented)

---

### [MEDIUM] M-01: Missing HTTP Security Headers on Production (Vercel)
- **Evidence (Before Fix):** `curl.exe -I https://www.msservices.co.mz/` returned only `Strict-Transport-Security: max-age=63072000`. The site lacked `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`, leaving it exposed to clickjacking, MIME-sniffing, and lacking defense-in-depth against XSS.
- **Remediation Applied:**
  1. Extracted the inline `<script>` from `index.html` into an external `app.js` file loaded with `<script src="app.js" defer></script>`, eliminating the need for `'unsafe-inline'` in `script-src`.
  2. Created `vercel.json` applying 6 security headers to `/(.*)`:
     - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' mailto:; frame-ancestors 'none'; upgrade-insecure-requests`
     - `X-Frame-Options`: `DENY`
     - `X-Content-Type-Options`: `nosniff`
     - `Referrer-Policy`: `strict-origin-when-cross-origin`
     - `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=(), usb=()`
     - `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
  3. Added `<meta name="referrer" content="strict-origin-when-cross-origin" />` to `index.html`.
- **Status:** Fixed locally; takes effect in production upon `git push` to Vercel.

---

### [LOW] L-01: External `target="_blank"` Links Missing `noreferrer`
- **Evidence (Before Fix):** 4 external anchor tags in `index.html` (navbar LinkedIn link and 3 footer social links) used `target="_blank" rel="noopener"` without `noreferrer`.
- **Remediation Applied:** Updated all 4 `target="_blank"` links in `index.html` to `rel="noopener noreferrer"`.
- **Status:** Fixed & verified.

---

### [LOW] L-02: Unbounded Form Inputs & Unsanitized Control Characters in `mailto:` Builder
- **Evidence (Before Fix):** The appointment form inputs (`#appName`, `#appEmail`, `#appPhone`) had no `maxlength` or `autocomplete` attributes, and `app.js` / inline JS passed raw trimmed values into `mailto:` without stripping control/newline characters (`\r`, `\n`, ASCII control chars).
- **Remediation Applied:**
  - Added `maxlength="100"`, `maxlength="150"`, `maxlength="30"` and `autocomplete` attributes to `#appName`, `#appEmail`, and `#appPhone` in `index.html`.
  - Added `sanitizeField(value, maxLen)` in `app.js` to strip `[\r\n\x00-\x1F\x7F]` and enforce length limits before `encodeURIComponent(...)`.
- **Status:** Fixed & verified.

---

### [LOW] L-03: Scrollspy Selector Included External Social Link
- **Evidence (Before Fix):** `document.querySelectorAll(".nav-links a")` included the external LinkedIn link in the scroll-spy loop.
- **Remediation Applied:** Restricted selector in `app.js` to `.nav-links a[href^="#"]`.
- **Status:** Fixed & verified.

---

### [INFO] I-01: Secret Scan & Unused Legacy Media Files
- **Secret Scan:** Scanned `index.html` and recent `git log` for credentials/keys (`api_key`, `secret`, `password`, `token`, `bearer`, `private_key`, `aws_`, `sk_live`, `ghp_`). **Result:** 0 findings.
- **Unused Legacy Media Files:** `banner-containers.jpg`, `banner-plane.jpg`, `banner-ship.jpg`, and `service-trucks.jpg` remain in the repository root unreferenced by `index.html`. They pose no security risk, though they can be removed if repository cleanup is desired.

---

## 3. Verification Evidence (Post-Edit)

All checks were executed after the final edits to `index.html`, `app.js`, and `vercel.json`:

1. **JavaScript Syntax Check (`node --check app.js`):**
   - Result: Exit code `0` (no syntax errors).
2. **Static Security & Asset Audit (`verify_audit.py`):**
   - `vercel.json valid: 6 security headers`
   - `Inline script tags: 0`
   - `target=_blank links: 4 missing noopener noreferrer: 0`
   - `Dangerous JS DOM sinks in app.js: 0`
   - `Local asset refs: 14 missing: []`
3. **Local HTTP Server Probe (`127.0.0.1` via Python `ThreadingHTTPServer`):**
   - `HTTP HEAD /: 200`
   - `HTTP HEAD /app.js: 200`
   - `HTTP HEAD /spotbanner.mp4: 200`
   - `HTTP HEAD /vercel.json: 200`

---

## 4. Production Readiness Conclusion

- **Zero Critical or High vulnerabilities** exist in the codebase.
- All identified **Medium** and **Low** issues have been remediated and verified locally.
- **Next Step:** Commit and `git push` `index.html`, `app.js`, `vercel.json`, and `SECURITY_AUDIT_REPORT.md` to deploy the new security headers (`vercel.json`) and hardened frontend (`app.js`, `index.html`) to Vercel, then re-verify live headers with `curl -I https://www.msservices.co.mz/`.
