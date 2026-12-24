import { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Download,
  Lock,
  Sparkles,
  Scale,
} from "lucide-react";
import {
  SAMPLE_CONTRACT_CLAUSES,
  SAMPLE_CONTRACT_TITLE,
} from "./data/sampleContract";
import {
  evaluateBalticPlaybook,
  type RedactionResult,
  type ReviewStatus,
  type RiskFinding,
  runHybridPrivacyGate,
} from "./engine/auditor";

export function App() {
  const [hasAudited, setHasAudited] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [privacyResult, setPrivacyResult] = useState<RedactionResult | null>(null);
  const [findings, setFindings] = useState<RiskFinding[]>([]);
  const [activeClauseId, setActiveClauseId] = useState<string | null>(null);
  const [showRedacted, setShowRedacted] = useState(true);

  const handleRunAudit = async () => {
    setIsAuditing(true);
    const fullText = SAMPLE_CONTRACT_CLAUSES.map((c) => `${c.heading}\n${c.text}`).join("\n\n");
    const redaction = await runHybridPrivacyGate(fullText);
    const playbookFindings = evaluateBalticPlaybook(SAMPLE_CONTRACT_CLAUSES);

    setPrivacyResult(redaction);
    setFindings(playbookFindings);
    setHasAudited(true);
    setActiveClauseId(playbookFindings[0]?.clauseId ?? null);
    setIsAuditing(false);
  };

  const handleClauseDecision = (id: string, status: ReviewStatus) => {
    setFindings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              reviewStatus: status,
              reviewedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const handleNoteChange = (id: string, note: string) => {
    setFindings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, lawyerNote: note } : item))
    );
  };

  const handleExportMemo = () => {
    const lines = [
      `# LexGuard EU — Executive Legal Risk Memo`,
      `**Document:** ${SAMPLE_CONTRACT_TITLE}`,
      `**Privacy Engine:** ${privacyResult?.engineUsed ?? "Not run"}`,
      `**PII Entities Redacted:** ${privacyResult?.entitiesCount ?? 0}`,
      `**Exported:** ${new Date().toISOString()}`,
      ``,
      `## Findings & Human-in-the-Loop Decisions`,
      ...findings.map(
        (f) =>
          `\n### [${f.severity}] ${f.ruleName} (${f.clauseHeading})\n- **Summary:** ${f.summary}\n- **Recommendation:** ${f.recommendation}\n- **Lawyer Decision:** ${f.reviewStatus}\n- **Notes:** ${f.lawyerNote || "None"}\n- **Timestamp:** ${f.reviewedAt ?? "Pending"}`
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lexguard-eu-risk-memo.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const highCount = findings.filter((f) => f.severity === "HIGH").length;
  const approvedCount = findings.filter((f) => f.reviewStatus !== "PENDING").length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <Scale size={22} />
          <div>
            <h1>LexGuard EU</h1>
            <span>Privacy-First Legal Contract Auditor for Baltic & EU Law Firms</span>
          </div>
        </div>
        <div className="topbar-actions">
          {privacyResult && (
            <div className="privacy-badge">
              <ShieldCheck size={15} />
              <span>{privacyResult.engineUsed}</span>
            </div>
          )}
          {hasAudited && (
            <button className="btn btn-secondary" onClick={handleExportMemo}>
              <Download size={15} />
              Export Risk Memo
            </button>
          )}
        </div>
      </header>

      {!hasAudited ? (
        <main className="hero">
          <div className="hero-card">
            <div className="hero-pill">
              <Lock size={14} /> Zero-Leak GDPR Privacy Gate + Baltic Playbook
            </div>
            <h2>Audit EU Contracts with Full Citation Traceability</h2>
            <p>
              Built for legal teams moving beyond generic chat tools. Redacts PII before review
              via Microsoft Presidio (Python/FastAPI) with instant client-side fallback, applies
              deterministic EU legal rules, and enforces EU AI Act Article 14 human oversight.
            </p>
            <button className="btn btn-primary" onClick={handleRunAudit} disabled={isAuditing}>
              <Sparkles size={16} />
              {isAuditing ? "Running Privacy Gate & Playbook..." : "Run Live Audit on Sample EU SaaS Contract"}
            </button>
          </div>
        </main>
      ) : (
        <main className="workspace">
          <section className="kpi-row">
            <div className="kpi-card">
              <span className="kpi-label">PII Entities Masked</span>
              <strong>{privacyResult?.entitiesCount ?? 0}</strong>
            </div>
            <div className="kpi-card kpi-danger">
              <span className="kpi-label">High-Risk Clauses</span>
              <strong>{highCount}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Lawyer Decisions Logged</span>
              <strong>
                {approvedCount} / {findings.length}
              </strong>
            </div>
            <div className="kpi-card toggle-card">
              <span className="kpi-label">Document View</span>
              <button
                className="btn btn-small"
                onClick={() => setShowRedacted((prev) => !prev)}
              >
                {showRedacted ? "Showing Redacted (GDPR Safe)" : "Showing Original"}
              </button>
            </div>
          </section>

          <div className="split-grid">
            <section className="pane">
              <div className="pane-header">
                <FileText size={16} />
                <h3>{SAMPLE_CONTRACT_TITLE}</h3>
              </div>
              <div className="pane-body">
                {SAMPLE_CONTRACT_CLAUSES.map((clause) => {
                  const isActive = activeClauseId === clause.id;
                  const textToShow = showRedacted
                    ? privacyResult?.redactedText
                        .split("\n\n")
                        .find((block) => block.startsWith(clause.heading))
                        ?.replace(`${clause.heading}\n`, "") ?? clause.text
                    : clause.text;

                  return (
                    <article
                      key={clause.id}
                      id={`clause-${clause.id}`}
                      className={`clause-block ${isActive ? "clause-active" : ""}`}
                      onClick={() => setActiveClauseId(clause.id)}
                    >
                      <h4>{clause.heading}</h4>
                      <p>{textToShow}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="pane">
              <div className="pane-header">
                <AlertTriangle size={16} />
                <h3>Deterministic Playbook Findings & Human Review</h3>
              </div>
              <div className="pane-body">
                {findings.map((finding) => (
                  <div
                    key={finding.id}
                    className={`finding-card ${
                      activeClauseId === finding.clauseId ? "finding-selected" : ""
                    }`}
                    onClick={() => {
                      setActiveClauseId(finding.clauseId);
                      document
                        .getElementById(`clause-${finding.clauseId}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                  >
                    <div className="finding-top">
                      <span className={`badge badge-${finding.severity.toLowerCase()}`}>
                        {finding.severity}
                      </span>
                      <span className="finding-clause-ref">{finding.clauseHeading}</span>
                    </div>
                    <h4>{finding.ruleName}</h4>
                    <p className="finding-summary">{finding.summary}</p>
                    <p className="finding-rec">
                      <strong>Recommendation:</strong> {finding.recommendation}
                    </p>

                    <div className="review-controls" onClick={(e) => e.stopPropagation()}>
                      <button
                        className={`btn-decision ${
                          finding.reviewStatus === "APPROVED" ? "active-approve" : ""
                        }`}
                        onClick={() => handleClauseDecision(finding.id, "APPROVED")}
                      >
                        <CheckCircle2 size={14} /> Approve
                      </button>
                      <button
                        className={`btn-decision ${
                          finding.reviewStatus === "FLAGGED_REDLINE" ? "active-flag" : ""
                        }`}
                        onClick={() => handleClauseDecision(finding.id, "FLAGGED_REDLINE")}
                      >
                        <AlertTriangle size={14} /> Flag for Redline
                      </button>
                    </div>
                    <input
                      type="text"
                      className="note-input"
                      placeholder="Add lawyer redline note..."
                      value={finding.lawyerNote}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleNoteChange(finding.id, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      )}
    </div>
  );
}

export default App;
