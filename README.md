# LexGuard EU (v3 Rule Engine)

Privacy-first legal contract auditor designed for Baltic and EU law firms.
**Live Demo:** https://mail2sreepadaramana.github.io/lexguard-eu/

## Key Features
- **Legora-Style Tabular Review Matrix:** Traffic-light risk triage across multiple contracts (`GDPR DPA`, `Liability Cap`, `Renewal`, `Governing Law`).
- **Bryter-Style No-Code Playbook Rule Builder:** Adjust thresholds (e.g., max renewal notice days, minimum liability cap) with instant reactive re-evaluation.
- **Definely-Style Interactive Glossary:** In-clause legal term definitions and regulation citations.
- **OpenContracts-Style Citation Highlighting:** Click any risk card to jump to and highlight the corresponding clause in yellow.
- **Multi-Format Client-Side Upload:** Supports `.pdf` (`pdfjs-dist`), `.docx` (`mammoth`), and `.txt` directly in the browser—zero data leaves the client machine.
- **Dual-Engine Privacy & Parsing Architecture:**
  - *Live Browser Demo (GitHub Pages):* Client-side extraction + zero-leak PII masking (`src/utils/piiGuard.ts` for IBAN, Email, Phone, and Card redaction).
  - *Production Python Backend (`backend/`):* Ready-to-wire modules for **IBM Docling** (`backend/docling_parser.py` for table/footnote-aware legal PDF-to-Markdown/JSON) and **Microsoft Presidio** (`backend/presidio_guard.py` for GDPR PII anonymization prior to LLM calls).

## Tech Stack
- **Frontend:** React, TypeScript, Vite, `pdfjs-dist`, `mammoth`
- **Backend Modules (Production Reference):** Python, IBM Docling, Microsoft Presidio
- **Governance:** Aligned with EU AI Act Art. 14 (Human-in-the-Loop) and GDPR Art. 28.
