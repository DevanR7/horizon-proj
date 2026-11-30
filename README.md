# Horizon

Horizon is a full-stack personal engineering portfolio and content management system (CMS) built with Next.js (App Router), React, TypeScript, Tailwind CSS, and Prisma ORM with PostgreSQL. It provides a public showcase with bilingual localization, interactive project case studies, and engineering process walkthroughs, paired with a protected administration dashboard featuring multi-factor authentication, granular content controls, and first-party visitor analytics.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Motion, GSAP, Lenis Smooth Scroll
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Authentication & Security**: Custom Session JWT (`jose`), bcrypt, TOTP Two-Factor Authentication (`otplib`), Google OAuth 2.0, Cloudflare Turnstile
- **Storage**: S3-compatible Object Storage (Cloudflare R2, AWS S3, Supabase) with local filesystem fallback
- **Integrations**: Resend (Email), Discord Webhooks, Telegram Bot, Lanyard (Discord Presence), WakaTime, GitHub API
- **Testing**: Node.js native test runner (`tsx --test`)

## Features

### Public Showcase
- **Projects & Case Studies**: Project catalog with galleries, embedded video demos, technical metrics, and external repository or live demo links.
- **Experience & Education**: Structured career and education timeline with category filtering.
- **Engineering Process**: Dedicated methodology section (`/process`) displaying phased workflows with code and schema previews.
- **Credentials & Certifications**: Verified credentials catalog with category filters and integrated document parsing.
- **Inquiry Pipeline**: Contact form protected by Turnstile, rate limiting, and request deduplication, with notification delivery via Resend, Discord, or Telegram.
- **Localization & Themes**: Built-in English and Indonesian language toggle, with persistent dark and light modes.
- **Live Activity**: Integrations for live Discord presence status, WakaTime programming metrics, and GitHub contributions.

### Administrative CMS
- **Access & Authentication**: Role-based access, TOTP 2FA, session revocation, emergency recovery master key, and audit logging (`AdminAuditLog`).
- **Content Management**: Complete CRUD interfaces for profile information, project case studies, work history, skills, certifications, partners, metrics, FAQs, and explore shortcuts.
- **Resume Hub**: Multi-version resume management (ATS-friendly, creative, localized) with download tracking.
- **Visitor Analytics**: First-party page view tracking with anonymized IP hashing, geographic lookup, and browser/OS/device telemetry.

## Project Structure

```
horizon/
├── prisma/
│   └── schema.prisma          # Data models and relations
├── public/                    # Static assets and local upload fallback
├── scripts/
│   └── reset-admin.ts         # Admin credential reset utility
├── src/
│   ├── app/                   # App Router pages and API routes
│   │   ├── (public pages)     # /, /about, /projects, /experience, /process, /certificates, /contact
│   │   ├── admin/             # Authenticated CMS dashboard and modules
│   │   └── api/               # API routes (analytics, auth, media, contact)
│   ├── components/            # Reusable UI, admin controls, and layout shells
│   ├── lib/                   # Security utilities, auth, rate limiters, storage, notifications
│   └── types/                 # Shared TypeScript interfaces
└── tests/
    └── security-and-core.test.ts # Security and core utility tests
```

## Security Controls

The application enforces multiple defense-in-depth security measures:
- **Input Sanitization**: HTML tag stripping and attribute whitelisting (`sanitizeHtml`), SVG disinfection blocking XXE and inline scripts (`validateAndSanitizeSvg`).
- **URL & Redirection Guard**: Protocol whitelisting preventing `javascript:`, data URIs, and protocol-relative phishing vectors.
- **Binary Header Validation**: Magic bytes inspection on uploaded media and documents before storage.
- **Rate Limiting & Anti-Abuse**: In-memory sliding-window limiter with request deduplication and trusted reverse proxy validation.
- **Safe Serialization**: Script breakout mitigation during JSON-LD schema generation.

## Getting Started

### Prerequisites
- Node.js 20.x or higher
- PostgreSQL database (local or hosted like Supabase / Neon)
- npm, pnpm, or yarn

### 1. Clone Repository
```bash
git clone https://github.com/DevanR7/horizon-proj.git
cd horizon-proj
```

### 2. Install Dependencies
```bash
npm install
```
*(Runs `prisma generate` automatically via `postinstall`)*

### 3. Environment Configuration
Copy the template file:
```bash
cp .env.example .env
```
Configure required keys:
- `DATABASE_URL`: PostgreSQL connection string.
- `SESSION_SECRET`: Random 32+ character string for JWT session signing.
- Optional: Cloudflare Turnstile keys, Google OAuth, S3 storage credentials, Resend / Discord / Telegram notification credentials.

### 4. Database Setup
Push schema changes to your database:
```bash
npx prisma db push
```

### 5. Admin Initialization
Create or reset the administrator account credentials:
```bash
npm run reset-admin
```

### 6. Run Development Server
```bash
npm run dev
```
Access the public website at `http://localhost:3000` and the CMS panel at `http://localhost:3000/admin`.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint validation |
| `npm run typecheck` | Run Next.js type generation and TypeScript compiler checks |
| `npm run test` | Execute security and core utility test suite |
| `npm run reset-admin` | Seed or reset administrator credentials via CLI |

## License

This project is open-source under the MIT License.
