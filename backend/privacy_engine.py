from typing import Dict, List, Tuple
from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig


class LexGuardPrivacyEngine:
    """GDPR-compliant PII detection and redaction powered by Microsoft Presidio."""

    def __init__(self) -> None:
        self.analyzer = AnalyzerEngine()
        self.anonymizer = AnonymizerEngine()
        self._register_eu_recognizers()

    def _register_eu_recognizers(self) -> None:
        # EU VAT number format (e.g., EE123456789, LV40001234567, LT123456789, DE123456789)
        eu_vat_pattern = Pattern(
            name="eu_vat_pattern",
            regex=r"\b(?:EE|LV|LT|DE|FR|FI|SE|NL|ES|IT)\s?[0-9]{8,12}\b",
            score=0.85,
        )
        eu_vat_recognizer = PatternRecognizer(
            supported_entity="EU_VAT_ID",
            patterns=[eu_vat_pattern],
            context=["vat", "tax", "registration", "pvm", "pvn", "kmkr"],
        )

        # Baltic company registration code (7 to 11 digits with legal context)
        baltic_reg_pattern = Pattern(
            name="baltic_reg_pattern",
            regex=r"\b[0-9]{7,11}\b",
            score=0.45,
        )
        baltic_reg_recognizer = PatternRecognizer(
            supported_entity="BALTIC_COMPANY_REG",
            patterns=[baltic_reg_pattern],
            context=["registry", "registration", "company code", "reg. no", "reg code", "kodas", "registrikood"],
        )

        self.analyzer.registry.add_recognizer(eu_vat_recognizer)
        self.analyzer.registry.add_recognizer(baltic_reg_recognizer)

    def redact(self, text: str, language: str = "en") -> Tuple[str, List[Dict]]:
        target_entities = [
            "PERSON",
            "EMAIL_ADDRESS",
            "PHONE_NUMBER",
            "IBAN_CODE",
            "LOCATION",
            "EU_VAT_ID",
            "BALTIC_COMPANY_REG",
            "CREDIT_CARD",
        ]

        results = self.analyzer.analyze(
            text=text,
            entities=target_entities,
            language=language,
            score_threshold=0.45,
        )

        # Build deterministic numbered placeholders like [PERSON_1], [IBAN_CODE_1]
        entity_counters: Dict[str, int] = {}
        value_map: Dict[str, str] = {}
        findings: List[Dict] = []

        # Sort results from end to start when inspecting so indices remain stable
        sorted_results = sorted(results, key=lambda r: r.start)
        for res in sorted_results:
            raw_value = text[res.start : res.end]
            key = f"{res.entity_type}:{raw_value.lower()}"
            if key not in value_map:
                next_idx = entity_counters.get(res.entity_type, 0) + 1
                entity_counters[res.entity_type] = next_idx
                value_map[key] = f"[{res.entity_type}_{next_idx}]"

            findings.append(
                {
                    "entity_type": res.entity_type,
                    "placeholder": value_map[key],
                    "start": res.start,
                    "end": res.end,
                    "score": round(res.score, 2),
                }
            )

        operators = {
            entity: OperatorConfig("replace", {"new_value": f"[{entity}]"})
            for entity in target_entities
        }

        anonymized = self.anonymizer.anonymize(
            text=text,
            analyzer_results=results,
            operators=operators,
        )

        return anonymized.text, findings
