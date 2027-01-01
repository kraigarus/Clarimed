# Clarimed

Clarimed is an offline-ready Progressive Web App (PWA) medicine companion for patients and caregivers. It explains prescribed medicines in clear, everyday language—in both **English** and **Filipino**—pairs explanations with an interactive **3D human anatomy viewer** and **24-hour medicine simulation**, and highlights warning signs that require medical attention.

> **Medical Disclaimer:** Clarimed is an educational guide only. It does not calculate doses, replace a licensed doctor or pharmacist, or perform clinical drug-interaction screening. Always follow your prescription and consult a healthcare professional before changing how you take any medicine.

---

## Features

- **Interactive 3D Medical Anatomy Viewer**
  - Powered by Three.js (`@react-three/fiber` and `@react-three/drei`) using real **NIH HuBMAP `.glb`** male and female anatomical models (`skin`, `vessels`, `heart`, `kidneys`).
  - Supports 360° orbit controls, deep organ zoom, toggleable anatomical layers, and clickable organ hotspots.
- **24-Hour 3D Medicine Simulation**
  - Visualizes single and combination tablets/capsules (`round-scored`, `oval-coated`, `combo-capsule`) across 4 timed stages: **Swallow → Absorb → Peak Flow → React**.
  - Animates organ-level effects (vasodilation, heart calm, kidney flush) with bilingual step-by-step captions.
- **Optional Local Body Profile & Safety Callouts**
  - Customize biological sex, age, height, weight, and health conditions (`hypertension`, `diabetes`, `kidney_disease`, `gout`, `pregnant_or_breastfeeding`) to switch 3D models and surface tailored *"Questions to Ask Your Doctor"* callouts.
  - Stored locally on-device in IndexedDB (`Dexie`); no personal health data is sent to a server.
- **Bilingual Support (English & Filipino)**
  - Instant language toggle persisted locally, covering UI, medicine guides, simulation timelines, and safety callouts.
- **Structured & Validated Medicine Records**
  - JSON-based medicine data with review status (`draft` / `approved`), reviewer metadata, sources, myth-vs-fact checks, food/mineral cautions, and profile-specific safety notes.
  - Automated schema validation runs before every build and in GitHub Actions CI.
- **Offline-First PWA**
  - Configured with `vite-plugin-pwa` for installable standalone use and cached offline access.

---

## Current Medicine Library

- **Amlodipine** (`data/medicines/amlodipine.json`)
- **Losartan** (`data/medicines/losartan.json`)
- **Losartan + Hydrochlorothiazide (HCTZ)** (`data/medicines/losartan-hctz.json`)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, React Router 7, Tailwind CSS 4
- **3D Rendering:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Local Storage:** Dexie (IndexedDB) + `dexie-react-hooks`
- **Internationalization:** `i18next` + `react-i18next` (English & Filipino)
- **PWA:** `vite-plugin-pwa`
- **CI:** GitHub Actions (`.github/workflows/verify.yml`)

---

## Getting Started

### Prerequisites
- Node.js 22+ (recommended) and npm

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Validate Medicine Data
```bash
npm run validate:data
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

> `npm run build` automatically runs `npm run validate:data`, TypeScript type-checking (`tsc -b`), and `vite build`.

---

## Project Structure

```text
Clarimed/
├── .github/workflows/verify.yml   # CI workflow: data validation + production build
├── data/medicines/                # Localized medicine JSON records
├── docs/                          # Research, review, and 3D pipeline guides
├── public/
│   ├── models/                    # NIH HuBMAP male & female .glb anatomy assets
│   └── anatomy-*.jpg              # Reference anatomy imagery
├── scripts/
│   └── validate-medicines.ts      # Build-time schema validator for medicine JSON
└── src/
    ├── components/
    │   ├── three/                 # 3D canvas, GLB anatomy scene & pill simulation
    │   ├── BodyViewport.tsx       # Interactive 3D viewer wrapper & controls
    │   ├── BodyProfileDrawer.tsx  # Local body profile editor
    │   └── ProfileSafetyCallouts.tsx
    ├── data/simulations.ts        # 24h medicine reaction timeline definitions
    ├── db/clarimedDb.ts           # Dexie IndexedDB schema & helpers
    ├── i18n/                      # en.json & fil.json translations
    ├── pages/                     # Welcome, Search, Medicine, Warnings pages
    └── types/medicine.ts          # Core TypeScript domain types
```

---

## Additional Documentation

- [Blender 3D Pipeline Guide](docs/blender-3d-pipeline.md)
- [Pharmacist Review Guide](docs/pharmacist-review-guide.md)
- [Interview Guide](docs/interview-guide.md)
