"""GDPR-compliant PII detection & anonymization gate using Microsoft Presidio.
Masks names, emails, phone numbers, IBANs, and card numbers before any text
reaches an external LLM.
"""
from typing import Dict, Any

def redact_pii(text: str, language: str = "en") -> Dict[str, Any]:
    try:
        from presidio_analyzer import AnalyzerEngine
        from presidio_anonymizer import AnonymizerEngine

        analyzer = AnalyzerEngine()
        anonymizer = AnonymizerEngine()

        results = analyzer.analyze(text=text, language=language)
        anonymized = anonymizer.anonymize(text=text, analyzer_results=results)
        return {
            "engine": "microsoft-presidio",
            "redacted_text": anonymized.text,
            "entities_masked": len(results),
        }
    except ImportError:
        return {
            "engine": "presidio-not-installed",
            "error": "Install with: pip install presidio-analyzer presidio-anonymizer",
        }
