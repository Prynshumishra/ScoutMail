# ScoutMail — Cold-Emailing Workspace for Indian Startups

A zero-API-key, full-stack cold-emailing and founder outreach workspace built for discovering and reaching out to founders at high-conviction startups in India.

> **Safe-Mode Guarantee:** During the assignment, ScoutMail strictly prevents sending emails to any startup domain or subdomain in the database. All test sends route only to your own personal test email address via free **Ethereal Email** live previews, optional **Gmail / Custom SMTP** (`.env.local`), or a simulated outbox.

---

## Core Workflow (5 Synchronized Steps)

1. **Add Your Background (`Background`)**: Drag-and-drop a `.pdf`/`.txt`/`.md` resume (parsed locally via `unpdf` + section-aware extraction for `Education`, `Past Companies`, `Skills`, and `Interests`) or paste profile notes, edit extracted pills, and set your test inbox.
2. **Find the Right People (`People`)**: Multi-signal explainable ranking across **45 Indian startups & 62 founders** (AI/Agents, DevTools/Open Source, Fintech/India Stack, SaaS, Consumer/DeepTech) showing rank, role, company, relevance reason, and match score, with responsive mobile cards and desktop table.
3. **Profile View (`Profile View`)**: Click any founder to inspect their experience timeline, university, startup summary, relevance breakdown, and live `Re-verify MX` status side-by-side (desktop) or in a slide-over drawer (mobile/tablet).
4. **Review & Send Emails (`Messages`)**: Split-pane email editor beside the founder's profile card and experience timeline. Includes verified-facts badges, 3 pitch angles (`Builder Hook`, `Shared Background`, `Direct Pitch`), resume attachment toggle, `Auto (Gmail / Ethereal)` test-send mode, and an `Outbox` tab with Ethereal preview links.
5. **Track Outreach (`Outreach`)**: Track who was contacted and what happened next (`Draft`, `Scheduled`, `Test Sent`, `Replied`, `Meeting Booked`, `Follow-up Due`, `No-show`), log notes and meeting dates in `List` or `Calendar` view, or click **Complete & Start New** to reset the session cleanly.
6. **Email Finder & DNS Lab (`Startups · MX Lab`)**: Interactive modal to inspect candidate email patterns, run live DNS `MX`, `SPF`, and `DMARC` checks, and review the cost-per-1,000-founders breakdown.

---

## Setup & Run Locally (Zero API Keys Required)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Windows / OneDrive note:** `package.json` includes a non-recursive `predev` cleanup for the `.next/dev/node_modules` junction and `next.config.ts` pins `turbopack.root` to prevent Windows `EPERM` lock errors.

### MongoDB Setup (Local or Atlas)

ScoutMail persists `startups`, `founders`, and `workspace_states` in **MongoDB** (`src/lib/mongodb.ts` & `src/lib/database.ts`), auto-seeding from `src/data/indian-startups.json` on first load (with an automatic in-memory fallback if MongoDB is unreachable).

1. By default, it connects to `mongodb://127.0.0.1:27017/scoutmail`.
2. To use **MongoDB Atlas** (free M0) or **Gmail App Password SMTP** for test sends to your real inbox, copy `.env.example` to `.env.local` (never commit `.env.local`):

```bash
cp .env.example .env.local
```

3. Seed MongoDB explicitly anytime:

```bash
npm run db:seed
```

4. Re-run live DNS `MX`/`SPF`/`DMARC` verification across all 45 startup domains:

```bash
node scripts/source_and_verify.mjs
```

---

## Tech Stack & Architecture

- **Frontend & Backend**: Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS, Lucide Icons, custom vector SVGs (`src/components/BrandSvg.tsx`)
- **Database**: MongoDB (`mongodb` driver with pooled singleton client, `startups`, `founders`, and `workspace_states` collections)
- **CV & NLP Parsing**: `unpdf` (10s timeout, 5 MB file cap) + section-aware entity extraction (`src/lib/cv-parser.ts`)
- **Matching & Email Generation**: Multi-signal ranking (`src/lib/matcher.ts`) + grounded template generator (`src/lib/email-generator.ts`, optional local `OLLAMA_URL`)
- **Security & Reliability**: Shared input sanitization (`src/lib/validation.ts`), CRLF & multi-recipient email blocking, domain + subdomain safety lock across all startups, strict `PATCH` field whitelists, async write mutex (`runExclusive`), 10-minute DNS TTL cache, and 450ms debounced draft saves
- **Email Verification & Test Delivery**: Node.js `node:dns/promises` (`resolveMx`, `resolveTxt`) + `nodemailer` (cached Ethereal test accounts / optional personal SMTP)

---

## Methodology Doc

See [METHODOLOGY_DOC.md](https://docs.google.com/document/d/1wQ5_CI4i_OLqSDGzsMy6D_KJuhua57_jjyak1CuyO0A/edit?usp=sharing) for the complete 9-section writeup covering approach, data sourcing, email-finding methodology & cost per 1,000 founders, matching/personalisation, tools, architecture, costs, trade-offs, and product roadmap.
