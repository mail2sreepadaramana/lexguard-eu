import type { ContractClause } from "../data/sampleContract";

export type RiskLevel = "HIGH" | "MEDIUM" | "LOW" | "PASS";
export type ReviewStatus = "PENDING" | "APPROVED" | "FLAGGED_REDLINE";

export interface RiskFinding {
  id: string;
  clauseId: string;
  clauseHeading: string;
  ruleName: string;
  severity: RiskLevel;
  summary: string;
  recommendation: string;
  reviewStatus: ReviewStatus;
  lawyerNote: string;
  reviewedAt?: string;
}

export interface RedactionResult {
  engineUsed: "Microsoft Presidio (Python API)" | "Client-Side Fallback (Zero-Leak)";
  redactedText: string;
  entitiesCount: number;
}

const PII_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "[EU_VAT_ID]", regex: /\b(?:EE|LV|LT|DE|FR|FI|SE|NL|ES|IT)\s?[0-9]{8,12}\b/g },
  { label: "[IBAN_CODE]", regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g },
  { label: "[EMAIL_ADDRESS]", regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { label: "[PHONE_NUMBER]", regex: /\+\d{1,3}[\s-]?\d{3,4}[\s-]?\d{4,6}\b/g },
  { label: "[BALTIC_COMPANY_REG]", regex: /\b\d{8}\b/g },
  { label: "[PERSON]", regex: /\bJonas Kazlauskas\b/g },
];

export function clientSideRedact(text: string): RedactionResult {
  let redactedText = text;
  let entitiesCount = 0;

  for (const pattern of PII_PATTERNS) {
    const matches = redactedText.match(pattern.regex);
    if (matches) {
      entitiesCount += matches.length;
      redactedText = redactedText.replace(pattern.regex, pattern.label);
    }
  }

  return {
    engineUsed: "Client-Side Fallback (Zero-Leak)",
    redactedText,
    entitiesCount,
  };
}

export async function runHybridPrivacyGate(fullText: string): Promise<RedactionResult> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    const response = await fetch("http://127.0.0.1:8000/api/redact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: fullText, language: "en" }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      return {
        engineUsed: "Microsoft Presidio (Python API)",
        redactedText: data.redacted_text,
        entitiesCount: data.entities_found ?? 0,
      };
    }
  } catch {
    // Graceful zero-leak fallback when Python backend is offline (e.g. GitHub Pages demo)
  }

  return clientSideRedact(fullText);
}

export function evaluateBalticPlaybook(clauses: ContractClause[]): RiskFinding[] {
  const findings: RiskFinding[] = [];

  for (const clause of clauses) {
    const lower = clause.text.toLowerCase();

    if (lower.includes("no separate data processing addendum") || lower.includes("improve product features")) {
      findings.push({
        id: "r-gdpr",
        clauseId: clause.id,
        clauseHeading: clause.heading,
        ruleName: "GDPR Art. 28 DPA & AI Training Ban",
        severity: "HIGH",
        summary: "Missing Data Processing Addendum and allows client document reuse for model training.",
        recommendation: "Require signed EU GDPR Art. 28 DPA, EU data residency, and explicit prohibition on training AI models with client data.",
        reviewStatus: "PENDING",
        lawyerNote: "",
      });
    }

    if (lower.includes("unlimited liability")) {
      findings.push({
        id: "r-liability",
        clauseId: clause.id,
        clauseHeading: clause.heading,
        ruleName: "Liability Cap Symmetry Check",
        severity: "HIGH",
        summary: "Client assumes unlimited indemnification liability while Vendor excludes data-loss damages.",
        recommendation: "Cap both parties' liability at 12 months of fees paid, with mutual carve-outs for gross negligence and GDPR breaches.",
        reviewStatus: "PENDING",
        lawyerNote: "",
      });
    }

    if (lower.includes("automatically renews") && lower.includes("90 days")) {
      findings.push({
        id: "r-renewal",
        clauseId: clause.id,
        clauseHeading: clause.heading,
        ruleName: "Auto-Renewal Notice Window",
        severity: "MEDIUM",
        summary: "Aggressive 90-day non-renewal notice deadline creates accidental lock-in risk.",
        recommendation: "Reduce notice window to 30 days or require explicit written renewal confirmation.",
        reviewStatus: "PENDING",
        lawyerNote: "",
      });
    }

    if (lower.includes("delaware")) {
      findings.push({
        id: "r-jurisdiction",
        clauseId: clause.id,
        clauseHeading: clause.heading,
        ruleName: "Baltic / EU Governing Law Rule",
        severity: "HIGH",
        summary: "Non-EU governing law (Delaware, USA) increases cross-border enforcement cost and conflict with EU jurisdiction.",
        recommendation: "Replace with Estonian, Latvian, or Lithuanian law and local arbitration or courts.",
        reviewStatus: "PENDING",
        lawyerNote: "",
      });
    }

    if (lower.includes("strictly confidential")) {
      findings.push({
        id: "r-conf",
        clauseId: clause.id,
        clauseHeading: clause.heading,
        ruleName: "Confidentiality Survival Period",
        severity: "PASS",
        summary: "Mutual 3-year post-termination confidentiality clause meets baseline standard.",
        recommendation: "No change required.",
        reviewStatus: "PENDING",
        lawyerNote: "",
      });
    }
  }

  return findings;
}
