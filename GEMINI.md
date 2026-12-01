# BioVault - Wet-Lab Freezer Sample Tracker

BioVault is a modern, mobile-friendly laboratory sample management web application tailored for wet-lab scientists, technicians, and academic researchers. It provides an intuitive 9x9 cryo-box freezer visualizer with natural language logging, search highlighting, and CSV bulk loading.

---

## 🎯 App Goals & Vision
- **Visual Freezer Management**: Eliminate lost tubes and messy paper lab notebooks with an interactive 9x9 grid (Rows A–I, Columns 1–9) representing standard cryo-storage boxes.
- **Color-Coded Sample Classification**: Instant visual distinction for standard biological sample classes:
  - 🧬 **Cell Line** (Emerald/Green)
  - 🧪 **Plasmid** (Indigo/Blue)
  - 🛡️ **Antibody** (Amber/Yellow-Orange)
  - ⚡ **Enzyme** (Rose/Red)
  - 📦 **Other** (Slate/Gray)
- **Natural Language Quick Logging**: Allow busy researchers wearing lab gloves to type or speak natural commands like:
  > *"Put 3 vials of HEK293 P12 in Box 1 slots A1 to A3"*
  and have the app automatically parse sample metadata and occupy corresponding slots.
- **Instant Search & Grid Highlighting**: Search by name, owner, passage, or notes with immediate visual pulse/glow highlighting directly on the freezer grid.
- **Bulk CSV Data Exchange**: Import legacy spreadsheets with validation, error reporting, and downloadable template CSVs.
- **Zero-Setup Client-Side Storage**: Fully functional out of the box using browser `localStorage` with export/backup support, requiring no initial backend database setup.

---

## 🛠️ Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (App Router, React 19 / 18, React Server & Client Components)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict typing, explicit sample schemas)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with Lucide React icons
- **State & Persistence**: React Hooks with custom `localStorage` synchronization, event-driven updates, and sample data seeding
- **Parsing**: Custom rule-based wet-lab natural language parser (extracting sample count, sample name, passage/concentration, box target, and slot ranges)

---

## 🧭 Plain-English Guidelines for Wet-Lab Beginners

### 1. Freezer Grid Coordinates
- Standard cryo-storage freezer boxes contain **81 slots** arranged in a **9x9 square**:
  - **Rows** are labeled with letters: `A, B, C, D, E, F, G, H, I` (top to bottom).
  - **Columns** are labeled with numbers: `1, 2, 3, 4, 5, 6, 7, 8, 9` (left to right).
  - Slot coordinates: `A1` is top-left, `I9` is bottom-right.
  - Multi-vial runs default to row-major ordering (e.g., `A1, A2, A3`).

### 2. Sample Data Fields
Every vial contains standard laboratory metadata:
- **Sample Name**: E.g., `HEK293T`, `pUC19-GFP`, `Anti-FLAG M2`, `T4 DNA Ligase`.
- **Sample Type**: One of `Cell Line`, `Plasmid`, `Antibody`, `Enzyme`, or `Other`.
- **Passage / Concentration**: E.g., `P12` for cell lines, `150 ng/uL` for plasmids, `1 mg/mL` for antibodies.
- **Volume**: E.g., `1.0 mL`, `50 µL`.
- **Owner / Scientist**: Lab member responsible for the aliquot (e.g., `Dr. Jane Doe`).
- **Date Stored**: ISO date format `YYYY-MM-DD`.
- **Notes / Thaw Protocol**: Optional freeze medium, resistance markers, or biosafety notes.

### 3. Natural Language Commands Supported
Researchers can quickly enter commands into the top log bar:
- `Put 3 vials of HEK293 P12 in Box 1 slots A1 to A3`
- `Store 2 vials of pUC19 120ng/ul by Alex at B1-B2`
- `Add 1 vial of Anti-Cas9 in Box 1 at C5`
- `Store 4 vials of EcoRI enzyme in D1 to D4`
The system will detect available slots, reserve them, and alert the user if any slot is already occupied.

### 4. Running the Project Locally
```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Open in browser
http://localhost:3000
```
