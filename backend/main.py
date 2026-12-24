from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from privacy_engine import LexGuardPrivacyEngine

app = FastAPI(
    title="LexGuard EU Privacy API",
    description="Microsoft Presidio powered GDPR PII redaction service for legal contracts.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

privacy_engine = LexGuardPrivacyEngine()


class RedactRequest(BaseModel):
    text: str
    language: str = "en"


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "engine": "Microsoft Presidio (Python/spaCy)",
        "eu_recognizers": ["EU_VAT_ID", "BALTIC_COMPANY_REG", "IBAN_CODE"],
    }


@app.post("/api/redact")
def redact_contract(payload: RedactRequest):
    redacted_text, findings = privacy_engine.redact(
        text=payload.text,
        language=payload.language,
    )
    return {
        "engine": "Microsoft Presidio",
        "original_length": len(payload.text),
        "redacted_length": len(redacted_text),
        "redacted_text": redacted_text,
        "entities_found": len(findings),
        "findings": findings,
    }
