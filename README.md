# LexGuard EU — Privacy-First Legal Contract Auditor

A production-oriented Legal AI & Automation prototype designed for Baltic and EU law firms. It pairs a **Microsoft Presidio (Python/FastAPI)** GDPR PII redaction backend with a **React + TypeScript** split-screen contract auditor featuring deterministic legal playbook checks and EU AI Act Article 14 human oversight.

## Key Features
- **Hybrid GDPR Privacy Gate:** Redacts PII (IBAN, EU VAT IDs, Baltic company registration codes, emails, phone numbers, names) via Microsoft Presidio (backend/privacy_engine.py) with automatic zero-leak client-side fallback for browser-only demos.
- **Split-Screen Citation Traceability:** Clicking any playbook finding highlights and scrolls directly to the corresponding source clause.
- **Deterministic Baltic/EU Playbook Engine:** Flags GDPR Art. 28 DPA omissions, AI training clauses, asymmetric liability caps, aggressive auto-renewal windows, and non-EU governing law (e.g., Delaware vs. Estonia/Latvia/Lithuania).
- **Human-in-the-Loop Audit Trail:** Lawyers can Approve, Flag for Redline, add notes, and export a timestamped Executive Risk Memo (Markdown).

## Architecture
- **backend/**: Python FastAPI service wrapping **Microsoft Presidio** (presidio-analyzer, presidio-anonymizer, spaCy) with custom EU_VAT_ID and BALTIC_COMPANY_REG recognizers + Dockerfile.
- **frontend/**: React + TypeScript + Vite enterprise workspace ready for GitHub Pages static deployment.

## Local Quickstart
- **Frontend:** cd frontend && npm install && npm run dev
- **Backend:** cd backend && docker build -t lexguard-privacy-api . && docker run -p 8000:8000 lexguard-privacy-api
