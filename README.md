# LexGuard EU (v2) — Privacy-First Legal Contract Auditor

**Live Demo:** https://mail2sreepadaramana.github.io/lexguard-eu/

A production-oriented Legal AI & Automation prototype designed for Baltic and EU law firms. Built on the **Deterministic Logic + AI** principle, risk decisions are enforced by strict playbook rules while AI only assists with compliant redline suggestions—keeping lawyers in full control.

## Key Features (v2 Matrix)
- **Traffic-Light Tabular Review Matrix:** Multi-contract comparison (GDPR Art. 28 DPA, Liability Cap Symmetry, Auto-Renewal Notice, Governing Law) with instant Urgent / Negotiate / Safe triage.
- **Clause-to-Citation Traceability:** Clicking any risk badge opens the exact source clause alongside rule-based risk notes.
- **One-Click Safe Redlines:** Copy compliant replacement clauses directly to the clipboard for immediate use in MS Word.
- **1-Minute Executive Brief:** Export a concise, share-ready summary of portfolio risks in one click.
- **Hybrid GDPR Privacy Gate:** Python/FastAPI backend powered by **Microsoft Presidio** (`EU_VAT_ID` & `BALTIC_COMPANY_REG` custom recognizers) with a zero-leak client-side fallback for browser-only demos.
- **EU AI Act Art. 14 Alignment:** Human-in-the-loop oversight with transparent, rule-based decision paths.

## Architecture
- **backend/**: Python FastAPI service wrapping **Microsoft Presidio** (`presidio-analyzer`, `presidio-anonymizer`, `spaCy`) + `Dockerfile`.
- **frontend/**: React + TypeScript + Vite enterprise workspace deployed statically via GitHub Pages (`/docs`).

## Local Quickstart
- **Frontend:** `cd frontend && npm install && npm run dev`
- **Backend (Presidio API):** `cd backend && docker build -t lexguard-privacy-api . && docker run -p 8000:8000 lexguard-privacy-api`
