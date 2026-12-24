import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

type AuditFinding = {
  id: string;
  keyword: string;
  status: 'HIGH' | 'MEDIUM' | 'PASS';
  rule: string;
  snippet: string;
  recommendation: string;
};

const AUDIT_RULES = [
  { keyword: 'unlimited', status: 'HIGH' as const, rule: 'Liability Cap Symmetry', recommendation: 'Replace unlimited liability with a mutual 12-month fee cap.' },
  { keyword: 'delaware', status: 'HIGH' as const, rule: 'EU Governing Law', recommendation: 'Switch governing law to Estonian, Latvian, or Lithuanian law.' },
  { keyword: 'ai training', status: 'HIGH' as const, rule: 'GDPR Art. 28 DPA', recommendation: 'Explicitly prohibit using client data to train vendor AI models.' },
  { keyword: 'auto-renew', status: 'MEDIUM' as const, rule: 'Renewal Notice', recommendation: 'Negotiate a 30-day non-renewal notice window.' },
  { keyword: 'dpa', status: 'PASS' as const, rule: 'GDPR Art. 28 DPA', recommendation: 'Verify the attached Data Processing Addendum covers EU residency.' },
  { keyword: 'gdpr', status: 'PASS' as const, rule: 'Data Protection', recommendation: 'Confirm controller/processor obligations align with Regulation (EU) 2016/679.' },
  { keyword: 'termination', status: 'MEDIUM' as const, rule: 'Exit & Transition', recommendation: 'Ensure client data export/return rights on termination.' },
];

export default function PdfAuditPanel() {
  const [fileName, setFileName] = useState<string>('');
  const [fullText, setFullText] = useState<string>('');
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [activeKeyword, setActiveKeyword] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setFileName(file.name);
    setActiveKeyword('');

    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      let extracted = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        extracted += `\n--- Page ${i} ---\n` + content.items.map((it: any) => it.str).join(' ');
      }
      setFullText(extracted);

      const lower = extracted.toLowerCase();
      const matched: AuditFinding[] = AUDIT_RULES.filter((r) => lower.includes(r.keyword)).map((r, idx) => {
        const pos = lower.indexOf(r.keyword);
        const start = Math.max(0, pos - 60);
        const end = Math.min(extracted.length, pos + 140);
        return {
          id: `${r.keyword}-${idx}`,
          keyword: r.keyword,
          status: r.status,
          rule: r.rule,
          snippet: '...' + extracted.slice(start, end).trim() + '...',
          recommendation: r.recommendation,
        };
      });
      setFindings(matched);
      if (matched.length > 0) setActiveKeyword(matched[0].keyword);
    } finally {
      setLoading(false);
    }
  };

  const renderHighlightedText = () => {
    if (!activeKeyword || !fullText) return fullText;
    const escaped = activeKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = fullText.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === activeKeyword.toLowerCase() ? (
        <mark key={i} style={{ background: '#FEF08A', padding: '1px 4px', borderRadius: 4, fontWeight: 700 }}>
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 18 }}>
      <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16 }}>📤 Client-Side PDF Contract Auditor</h3>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748B' }}>100% in-browser via pdfjs-dist — zero data leaves your device (GDPR Safe)</p>
          </div>
          <label style={{ background: '#0F172A', color: '#FFF', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {loading ? 'Reading PDF...' : 'Upload PDF Contract'}
            <input type="file" accept=".pdf" onChange={handleUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {fileName && (
          <div style={{ fontSize: 12, color: '#1E40AF', background: '#DBEAFE', padding: '4px 10px', borderRadius: 6, marginBottom: 10, display: 'inline-block', fontWeight: 600 }}>
            📄 {fileName}
          </div>
        )}

        <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 10, padding: 14, maxHeight: 420, overflowY: 'auto', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          {fullText ? renderHighlightedText() : 'Upload any PDF contract above to extract text locally and click any finding on the right to highlight it here.'}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, padding: 16 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>OpenContracts-Style Click-to-Highlight Findings ({findings.length})</h4>
          {findings.length === 0 && (
            <p style={{ margin: 0, fontSize: 13, color: '#64748B' }}>
              {fullText ? 'No high-risk keywords detected in this PDF.' : 'Waiting for PDF upload...'}
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {findings.map((f) => {
              const color = f.status === 'HIGH' ? '#991B1B' : f.status === 'MEDIUM' ? '#92400E' : '#166534';
              const bg = f.status === 'HIGH' ? '#FEE2E2' : f.status === 'MEDIUM' ? '#FEF3C7' : '#DCFCE7';
              const active = activeKeyword === f.keyword;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveKeyword(f.keyword)}
                  style={{ textAlign: 'left', background: '#FFF', border: `2px solid ${active ? '#0F172A' : '#E2E8F0'}`, borderRadius: 10, padding: 12, cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>{f.status}</span>
                    <span style={{ fontSize: 11, color: '#64748B' }}>Rule: {f.rule}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Keyword: "{f.keyword}"</div>
                  <div style={{ fontSize: 12, color: '#334155', marginBottom: 4 }}>{f.snippet}</div>
                  <div style={{ fontSize: 11, color: '#1E40AF', fontWeight: 600 }}>💡 {f.recommendation}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
