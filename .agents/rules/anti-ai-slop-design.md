# UI/UX Rule: Anti AI-Slop & Anti Over-Engineering

> **Core Philosophy:** *"Quiet, Clean, and Informational."*
> Every UI element must serve an authentic user need or display genuine dynamic state. Never add gratuitous decorative elements, animations, or inflated terminology just to make an interface look "fancy".

---

## 1. Absolute Prohibitions (Never Generate These)

### ❌ 1. Static Beacons & Radar Pings
- **Prohibited:** `animate-ping`, `animate-pulse` on static indicators (e.g., "Active", "Connected", "Primary", "Postgres Live", "GitHub Linked").
- **Prescribed:** Use crisp, solid static dots (`w-1.5 h-1.5 rounded-full bg-emerald-500`) or clean, subdued badge pills without movement.
- **Allowed Exception:** Active async processing / loading spinners (`animate-spin`), or true real-time streaming audio/video recording indicators.

### ❌ 2. Badge Proliferation & Decorative Pill Duplication
- **Prohibited:**
  - Double-badging metrics (e.g. an KPI card labeled "Total Projects" with a redundant "CATALOG" badge in the top right).
  - Badging obvious static fields (e.g. putting an `ADMIN` or `JWT` badge next to an email address).
  - Placing badges directly on avatar corners (e.g. "ACTIVE" badge on profile pictures).
- **Prescribed:** Reserve badges exclusively for **dynamic lifecycle states** (e.g., `Published` vs `Draft`, `In Progress` vs `Completed`, `Unread` vs `Read`).

### ❌ 3. Techno-Babble & Sci-Fi Naming
- **Prohibited:** Hyperbolic or futuristic labels for standard CRUD operations (e.g., "Executive Control Matrix", "Security Enclave", "Neural Stream", "Telemetry Lanyard").
- **Prescribed:** Plain, professional, high-clarity terms:
  - *Executive Control Matrix* -> **Dashboard Overview**
  - *Security Enclave* -> **Keamanan Akun / Kredensial**
  - *Visitor Telemetry & Neural Stream* -> **Analitik Pengunjung**
  - *Real-time Telemetry Lanyard* -> **Discord User ID**
  - *Neural + EYD Lexicon Engine* -> **Penerjemah Otomatis (EN / ID)**

### ❌ 4. Ambient Glow & Blur Orb Pollution
- **Prohibited:** Massive blurred gradient circles (`w-80 h-80 rounded-full blur-3xl bg-rose-500/20`) placed behind cards, headers, or data tables.
- **Prescribed:** Clean surfaces with subtle structural borders (`border border-zinc-200 dark:border-zinc-800`), standard semantic card backgrounds (`bg-white dark:bg-zinc-900`), and subtle shadows (`shadow-xs` / `shadow-sm`).

### ❌ 5. Card-in-Card Inception (Deep Nesting)
- **Prohibited:** Nesting multiple nested cards with independent heavy borders and padding within each other.
- **Prescribed:** Limit visual hierarchy to maximum 2 levels:
  1. Section / Container.
  2. Content Card.
  Inner elements must use hairline dividers (`divide-y divide-zinc-200 dark:divide-zinc-800`), flat rows, or clean data lists.

### ❌ 6. Fake Telemetry & Mock Visualizations
- **Prohibited:** Fabricated activity heatmaps generated with `Math.random()`, or decorative line charts with no genuine axes or data sources.

---

## 2. Prescribed Implementation Patterns

### Clean Metric / KPI Card
```tsx
<div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
  <div className="flex items-center justify-between gap-3">
    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
      Total Projects
    </span>
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
      <Briefcase className="h-4 w-4" />
    </div>
  </div>
  <div className="mt-3 text-2xl font-bold font-geist text-zinc-900 dark:text-white">
    {count}
  </div>
  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
    {featuredCount} ditandai sebagai unggulan
  </p>
</div>
```

### Quiet Status Indicator
```tsx
// Clean, professional, static:
<span className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
  <span>Aktif</span>
</span>
```

---

## 3. Pre-Flight Checklist for Generated Code
Before returning code, verify:
1. Are there any unnecessary `animate-ping` or `animate-pulse` classes?
2. Does every badge represent an actionable or dynamic state?
3. Are all labels straightforward and free of pseudo-sci-fi terminology?
4. Is the background free of giant blurred color circles?
5. Is the layout uncluttered with high information density?
