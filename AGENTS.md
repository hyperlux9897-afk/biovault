# AGENTS.md - BioVault Architecture & Collaboration Rules

Welcome AI agents and developers to **BioVault**! This document outlines architectural patterns, directory structures, and workflows for extending and maintaining the application.

---

## 🏛️ Architecture Overview

```
biofreezer-app/
├── app/
│   ├── layout.tsx         # Root layout with metadata, fonts, and theme wrapper
│   ├── page.tsx           # Main BioVault single-page dashboard
│   └── globals.css        # Tailwind directives and custom animation utilities
├── components/
│   ├── Header.tsx         # Top navigation bar, box selector, and quick stats
│   ├── NaturalLanguageBar.tsx # NLP quick-logging input bar with syntax suggestions
│   ├── FreezerGrid.tsx    # 9x9 visual interactive freezer box with row/col labels
│   ├── SlotCell.tsx       # Individual slot component with color indicator and hover state
│   ├── SampleModal.tsx    # Drawer / modal for viewing, editing, or creating a sample
│   ├── FilterBar.tsx      # Live text search, type filters, and clear actions
│   ├── CsvImportModal.tsx # CSV file upload, preview, validation, and sample template download
│   └── BoxStats.tsx       # Occupancy percentage, breakdown by sample type
├── lib/
│   ├── types.ts           # TypeScript interfaces (Sample, FreezerBox, SampleType, etc.)
│   ├── nlpParser.ts       # Wet-lab natural language parsing engine
│   ├── csvHelper.ts       # CSV parsing, generator for template CSV, validation
│   ├── initialData.ts     # Pre-seeded starter samples for a rich out-of-the-box demo
│   └── storage.ts         # LocalStorage read/write abstractions with fallback
└── public/
    └── samples_template.csv # Downloadable sample CSV for end users
```

---

## 🔒 Code Conventions & Core Rules

1. **No External Database Required for v1**:
   - The application relies on `localStorage` keyed under `biovault_freezer_boxes_v1`.
   - Always verify client hydration before reading from `window.localStorage` in Next.js to prevent SSR mismatch errors.

2. **Coordinate & Grid Integrity**:
   - Rows: strictly `['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']`.
   - Columns: strictly `[1, 2, 3, 4, 5, 6, 7, 8, 9]`.
   - Total capacity per box is fixed at 81 slots.
   - Coordinate validation should strictly format coordinates to uppercase letter + single digit number (e.g. `B4`).

3. **Sample Types & Color Standards**:
   - `Cell Line`: Emerald (`bg-emerald-500`, border `emerald-600`, text `emerald-300`)
   - `Plasmid`: Indigo / Sky (`bg-indigo-500`, border `indigo-600`, text `indigo-300`)
   - `Antibody`: Amber (`bg-amber-500`, border `amber-600`, text `amber-300`)
   - `Enzyme`: Rose (`bg-rose-500`, border `rose-600`, text `rose-300`)
   - `Other`: Slate (`bg-slate-500`, border `slate-600`, text `slate-300`)
   - Unoccupied / Empty: Zinc (`bg-zinc-900/60`, border `zinc-700/50`)

4. **Safety & Wet-Lab Reliability**:
   - When placing samples via Natural Language or CSV, never silently overwrite existing vials.
   - Prompt or warn if a target slot is already occupied, offering either automatic next-empty-slot assignment or explicit overwrite confirmation.
   - Always allow full export of data so researchers can backup their freezer records anytime.

5. **Responsiveness**:
   - The 9x9 grid must be legible and touch-friendly on mobile screens and tablets, using flexible aspect ratios, responsive font sizes, and scrollable containers if viewport width is limited.
