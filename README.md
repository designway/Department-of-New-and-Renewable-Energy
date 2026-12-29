# DNRE Goa — Integrated Web Portal (Prototype)

Next.js prototype for the **Department of New and Renewable Energy, Government of Goa** —
covering both the public-facing **website** and an authenticated **citizen portal** for
scheme management and subsidy processing.

This is a UI prototype with **mock data** and a **stubbed auth** (role switcher),
based on section 7 of the Department's RFP (9 December 2026).

---

## Stack

- **Next.js 16** (App Router, React 19, Turbopack)
- **TypeScript**, **Tailwind CSS**, shadcn-style components (Radix primitives)
- **lucide-react** for icons
- **fflate** (zip) for the Excel export
- Mock data in `src/lib/mock-data.ts`; auth stub via one cookie in `src/lib/auth.ts`
- Demo changes (applications, schemes, clearances, inspections, installers, grievances, drafts) stay in the browser storage:
  `src/lib/stores.ts`. Uploaded files stay in IndexedDB: `src/lib/files.ts`. They do not go to a server.
  To go back to the sample data and delete the files, use **Clearance Types → Reset** as admin.

---

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run start        # serve production build
npm test             # workflow, access, report, file, PDF, search and translation checks
```

---

## Deploy (Heroku) and the password lock

The app is `dnre-goa` (team `designway`). The site is not live, so `src/proxy.ts` asks for a password for each page and file.
The user name can be any text. The password is in the `SITE_PASSWORD` setting of the app, not in this repository.

```bash
heroku config:get SITE_PASSWORD -a dnre-goa            # read the password
heroku config:set SITE_PASSWORD='new password' -a dnre-goa   # change it
git push https://git.heroku.com/dnre-goa.git HEAD:main # deploy the current commit
```

On Heroku, the site stays closed if `SITE_PASSWORD` is missing. On your computer it is open, unless you set `SITE_PASSWORD`.
To go live, remove the lock from `src/proxy.ts`.

---

## Sitemap

### Public website (route group `(site)`)
| Route | Description |
|---|---|
| `/` | Home — hero, stats, flagship schemes, notifications, how-to-apply, CTA |
| `/about` | Department mandate, functions, mission / vision |
| `/schemes` | Catalog of all subsidy schemes (search, category and status filters) |
| `/schemes/[slug]` | Scheme detail — eligibility, documents, process, apply CTA |
| `/clearances` | Single Window Clearance: how it works, clearances covered, apply and track links |
| `/notifications` | Circulars, tenders, press releases, notifications (search, type and year filters) |
| `/notifications/[id]/pdf` | The PDF of one notification (sample text) |
| `/faqs` | FAQ by category (search and category filter) |
| `/search` | Search in schemes, clearances, notifications, FAQs and pages |
| `/contact` | Grievance form, grievance status and office details |

The public website is in English, Konkani and Marathi (buttons in the top bar). The portal is in English.
The top bar also has text size (90, 100, 115 and 130 %) and high contrast, for the website and the portal.

### Portal (`/portal`)
| Route | Role | Description |
|---|---|---|
| `/portal` | — | Login page + demo role switcher (applicant / officer / admin / installer) |
| `/portal/dashboard` | all | Role-aware dashboard (stats, queues, scheme performance). An installer goes to the inspections |
| `/portal/applications` | applicant / officer / admin | Applications list (scoped to user for applicant) |
| `/portal/applications/new` | applicant | 5-step application wizard with uploads and saved drafts (`?scheme=`, `?draft=`) |
| `/portal/applications/[id]` | applicant / officer / admin | Application detail, workflow, documents, clarification; the Director issues the sanction order here |
| `/portal/review` | officer | Review queue with tabs (to-verify / scrutiny / decided) |
| `/portal/review/[id]` | officer | View and verify each document, then record the decision |
| `/portal/sanctions` | applicant / admin | Sanction orders (view and download) and disbursement status |
| `/portal/clearances` | applicant / officer / admin | Single Window Clearance: own requests (applicant) or queue (officer / admin) |
| `/portal/clearances/new` | applicant | 4-step wizard with uploads and saved drafts |
| `/portal/clearances/[id]` | applicant / officer / admin | Status of each clearance, referrals, decisions, audit trail |
| `/portal/clearances/[id]/certificate` | applicant / officer / admin | Consolidated certificate (specimen, print to PDF) |
| `/portal/inspections` | installer / officer / admin | Site inspections: own list (installer) or all (officer / admin) |
| `/portal/inspections/[id]` | installer / officer / admin | Assign, report with photographs and location, accept or send back |
| `/portal/installers` | installer / officer / admin | Own empanelment (installer) or the register of firms (officer / admin) |
| `/portal/installers/[id]` | officer / admin | Firm profile, documents with expiry, rating, empanel or suspend |
| `/portal/grievances` | officer / admin | Grievances from the website, with a reply |
| `/portal/admin/schemes` | admin | List of schemes |
| `/portal/admin/schemes/[id]` | admin | Scheme editor (`new` adds a scheme), with history; the website shows the change |
| `/portal/admin/clearances` | admin | Clearance type master: documents, fee, time limit, route |
| `/portal/admin/users` | admin | User management (applicants / officers / admins) |
| `/portal/admin/reports` | admin | MIS dashboards and the list of reports |
| `/portal/admin/reports/[id]` | admin | Report with filters, and Excel, CSV and print / PDF output. `beneficiary-map` has the map of Goa |
| `/portal/admin/settings` | admin | Integrations (PFMS, SMS, eSign…), security, dept details |

---

## Demo flow

1. Open **/** — browse the website, view a notification PDF, open a scheme, click **Apply Now**.
2. On `/portal`, pick a role in **Demo quick role switcher** (right column).
3. **Applicant** — `New application`: upload a PDF or a photograph (or select **Use sample files**), save it as a draft,
   continue it from `My Applications`, and submit it.
4. **Officer** — `Review queue` → open the application → **View** each document → tick it → accept each stage.
5. **Admin** — open the same application → **Issue sanction order**. The applicant can view and download the order.
   Then change a scheme in `Schemes` → **Edit** and see it on the website.
6. **Inspection** — as officer, open `Inspections` → `INS-…-0016` and assign the inspector. As **installer**, open
   `INS-…-0015`, add a photograph and send the report. As officer, accept it: the rating of the firm changes.
7. **Grievance** — send one on `/contact`, reply as officer in `Grievances`, then see the status on `/contact`.
8. **Reports** — as admin, open `MIS & Reports` → **Clearance pendency and turnaround** and save it as Excel.
   **Beneficiaries on the map of Goa** shows each taluka.

The demo user is in the `dnre_user_id` cookie, and the role comes from the user record. `src/proxy.ts` checks each portal
page against the table in `src/lib/access.ts`; a page that is not in the table is closed. This is not a real sign-in.

---

## Documents

- `src/components/doc-actions.tsx` gives **View** and **Download** in each place that shows a document.
- An upload must be a PDF, JPG or PNG of 5 MB or less. The content of the file decides, not its name. There is no virus scan.
- The sample data has no files. The viewer makes a sample PDF (`src/lib/pdf.ts`) with a "SAMPLE" mark for these documents,
  for the notifications and for the sanction orders.
- `src/lib/pdf.ts` writes Latin text only. Use a PDF library with embedded fonts for Konkani and Marathi orders.

## Map of Goa

- `src/lib/goa.ts` has the 12 talukas in 3 districts (Kushavati is a district since 31 December 2025).
- The borders are a simplified drawing, and the division of the beneficiaries between the talukas is sample data.
  Replace both with official boundary data and real records before publication.

---

## Languages

- The English text is the key. The translations are in `src/locales/kok.json` and `src/locales/mr.json`.
- `node src/lib/locale-keys.mjs` lists the texts that have no translation. `npm test` fails if one is missing.
- **The Konkani and Marathi texts are drafts. A native translator must check them before publication.**

---

## Scope coverage (RFP section 7)

Everything here is a screen with mock data. No external system is connected.

| RFP module | Where it lives |
|---|---|
| A. Departmental website | `src/app/(site)/**`: home, about, schemes, notifications with PDFs, FAQs, search, contact and grievances; three languages, text size and high contrast |
| B. Single Window Clearance | `src/app/portal/(authed)/clearances/**` + `admin/clearances` + `src/app/(site)/clearances`; rules in `src/lib/clearance.ts` (`npm test`), browser storage in `src/lib/stores.ts` |
| C. Subsidy scheme management | `src/app/portal/(authed)/applications/**` + `review/**` + `sanctions/**`; scheme editor in `admin/schemes/**`; site inspections and installer empanelment in `inspections/**` + `installers/**`, rules in `src/lib/field-work.ts` |
| D. User management | `src/app/portal/(authed)/admin/users` + access rules in `src/lib/access.ts` + navigation in `src/lib/portal-navs.tsx` |
| E. Integrations | Planned connections only, in `src/app/portal/(authed)/admin/settings` |
| F. MIS and reporting | `src/app/portal/(authed)/admin/reports/**` + dashboards; reports and files in `src/lib/reports.ts`, map in `src/components/goa-map.tsx` |
| G. Security and compliance | Display only: session timeout, audit retention and CERT-In status in settings |

---

## Next steps to productionize

The stack follows the technical proposal and is subject to design approval by the Department.

- Replace cookie auth with **Keycloak (OpenID Connect)**, two-factor sign-in for administrators and approvers, and Aadhaar eKYC / DigiLocker where approved
- Move the business rules to containerised **ASP.NET Core** services with versioned REST APIs and OpenAPI contracts
- Store case records in **PostgreSQL**, documents in **encrypted object storage** with virus scanning, and send referrals and notifications through a **message queue**
- Connect **PFMS / DBT**, payment gateway, **SMS / email** and the State Single Window, each with a sandbox mode
- Add **eSign / DSC** for sanction orders and clearance certificates, and an append-only audit trail
- **GIGW 3.0 and WCAG 2.1 AA**: accessibility audit and bilingual content (English and Konkani / Marathi)
- **Security audit** by a CERT-In empanelled agency before go-live
