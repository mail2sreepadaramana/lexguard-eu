import { useMemo, useState } from 'react';
import { PORTFOLIO_CONTRACTS, type PlaybookItem, type PortfolioContract } from './data/contractsPortfolio';

type Rules = {
  requireDpa: boolean;
  strictEuLaw: boolean;
  maxRenewalDays: 30 | 60 | 90;
  minLiabilityMonths: 6 | 12;
};

const evaluateItem = (item: PlaybookItem, rules: Rules): { status: PlaybookItem['status']; reason: string } => {
  const tag = item.shortTag.toLowerCase();

  if (item.key === 'GDPR') {
    if (!rules.requireDpa) return { status: 'PASS', reason: 'Playbook Rule OFF: GDPR DPA check bypassed by firm policy.' };
    return { status: item.status, reason: item.issue };
  }

  if (item.key === 'Law') {
    if (!rules.strictEuLaw) return { status: 'PASS', reason: 'Playbook Rule OFF: Non-EU governing law permitted.' };
    return { status: item.status, reason: item.issue };
  }

  if (item.key === 'Renewal') {
    const match = item.shortTag.match(/(\d+)/);
    const days = match ? parseInt(match[1], 10) : 30;
    if (days > rules.maxRenewalDays) {
      return {
        status: 'HIGH',
        reason: `Deterministic Rule Triggered: ${days}-day notice exceeds firm max (${rules.maxRenewalDays} days).`,
      };
    }
    if (days === rules.maxRenewalDays && days > 30) {
      return {
        status: 'MEDIUM',
        reason: `At firm threshold (${days} days). Recommend negotiating down to 30 days.`,
      };
    }
    return { status: 'PASS', reason: `Compliant: ${days}-day notice is within firm threshold (${rules.maxRenewalDays} days).` };
  }

  if (item.key === 'Liability') {
    if (tag.includes('unlimited')) {
      return { status: 'HIGH', reason: 'Deterministic Rule Triggered: Unlimited client liability is strictly prohibited.' };
    }
    if (tag.includes('6-mo') && rules.minLiabilityMonths === 12) {
      return {
        status: 'HIGH',
        reason: 'Deterministic Rule Triggered: 6-month cap is below firm minimum (12 months).',
      };
    }
    return { status: item.status, reason: item.issue };
  }

  return { status: item.status, reason: item.issue };
};

const badgeStyle = (status: PlaybookItem['status']) => {
  if (status === 'HIGH') return { bg: '#FEE2E2', color: '#991B1B', dot: '🔴', label: 'Urgent Fix' };
  if (status === 'MEDIUM') return { bg: '#FEF3C7', color: '#92400E', dot: '🟡', label: 'Negotiate' };
  return { bg: '#DCFCE7', color: '#166534', dot: '🟢', label: 'Safe' };
};

export default function App() {
  const [view, setView] = useState<'matrix' | 'detail' | 'rules'>('matrix');
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'PASS'>('ALL');
  const [selectedContract, setSelectedContract] = useState<PortfolioContract>(PORTFOLIO_CONTRACTS[0]);
  const [selectedItemId, setSelectedItemId] = useState<string>(PORTFOLIO_CONTRACTS[0].items[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const [rules, setRules] = useState<Rules>({
    requireDpa: true,
    strictEuLaw: true,
    maxRenewalDays: 60,
    minLiabilityMonths: 6,
  });

  const evaluatedPortfolio = useMemo(() => {
    return PORTFOLIO_CONTRACTS.map((contract) => ({
      ...contract,
      items: contract.items.map((item) => {
        const res = evaluateItem(item, rules);
        return { ...item, status: res.status, issue: res.reason };
      }),
    }));
  }, [rules]);

  const allItems = evaluatedPortfolio.flatMap((c) => c.items);
  const highCount = allItems.filter((i) => i.status === 'HIGH').length;
  const medCount = allItems.filter((i) => i.status === 'MEDIUM').length;
  const passCount = allItems.filter((i) => i.status === 'PASS').length;

  const currentContract = evaluatedPortfolio.find((c) => c.id === selectedContract.id) ?? evaluatedPortfolio[0];
  const filteredItems = currentContract.items.filter((i) => filter === 'ALL' || i.status === filter);
  const activeItem = currentContract.items.find((i) => i.id === selectedItemId) ?? currentContract.items[0];

  const openClause = (contract: PortfolioContract, item: PlaybookItem) => {
    setSelectedContract(contract);
    setSelectedItemId(item.id);
    setView('detail');
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const copyClientSummary = () => {
    const lines = [
      'LexGuard EU — 1-Minute Executive Brief',
      `Active Rules: DPA=${rules.requireDpa ? 'ON' : 'OFF'} | EU Law=${rules.strictEuLaw ? 'ON' : 'OFF'} | Max Renewal=${rules.maxRenewalDays}d | Min Cap=${rules.minLiabilityMonths}mo`,
      `Reviewed ${evaluatedPortfolio.length} contracts (${highCount} Urgent Fixes, ${medCount} Negotiate, ${passCount} Safe).`,
      '',
      ...evaluatedPortfolio.map((c) => {
        const highs = c.items.filter((i) => i.status === 'HIGH').map((i) => i.shortTag).join(', ');
        return `• ${c.name} (${c.value}): ${highs ? 'HOLD — Urgent issues: ' + highs : 'READY / Minor negotiation'}`;
      }),
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setSummaryCopied(true);
    setTimeout(() => setSummaryCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', fontFamily: 'Inter, system-ui, sans-serif', color: '#0F172A' }}>
      {/* Top Navbar */}
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0F172A' }}>
            ⚖️ LexGuard EU
            <span style={{ fontSize: 11, fontWeight: 700, background: '#DBEAFE', color: '#1E40AF', padding: '2px 8px', borderRadius: 999, marginLeft: 8 }}>
              v3 Rule Engine
            </span>
          </h1>
          <p style={{ margin: 0, fontSize: 12, color: '#64748B' }}>Privacy-First Legal Contract Auditor for Baltic & EU Law Firms</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={() => setView('matrix')}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: view === 'matrix' ? '#0F172A' : '#FFF', color: view === 'matrix' ? '#FFF' : '#0F172A', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            📊 Matrix
          </button>
          <button
            onClick={() => setView('rules')}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: view === 'rules' ? '#0F172A' : '#FFF', color: view === 'rules' ? '#FFF' : '#0F172A', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            ⚙️ Playbook Rules (No-Code)
          </button>
          <button
            onClick={() => setView('detail')}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: view === 'detail' ? '#0F172A' : '#FFF', color: view === 'detail' ? '#FFF' : '#0F172A', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            📄 Clause View
          </button>
          <button
            onClick={copyClientSummary}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#1E40AF', color: '#FFF', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            {summaryCopied ? '✅ Summary Copied!' : '📧 Copy 1-Min Brief'}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '20px auto 40px', padding: '0 20px' }}>
        {/* Compact Enterprise Hero Banner */}
        <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', borderRadius: 14, padding: '20px 24px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 700 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#93C5FD', marginBottom: 6 }}>
              Deterministic Logic + AI • Not a Generic Chatbot
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 700 }}>
              Audit EU Contracts with Rule-Based Precision & Full Citation Traceability
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: '#CBD5E1', lineHeight: 1.5 }}>
              Risk decisions are enforced by deterministic Baltic/EU playbook rules — AI only assists with compliant redline suggestions, keeping lawyers in full control.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, fontWeight: 600 }}>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: 999 }}>🔒 Microsoft Presidio (GDPR Gate)</span>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: 999 }}>⚙️ No-Code Deterministic Rules</span>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: 999 }}>👤 EU AI Act Art. 14 Oversight</span>
          </div>
        </section>

        {/* Traffic Light KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
          {[
            { key: 'ALL' as const, label: 'Total Contracts', val: `${evaluatedPortfolio.length} Files`, bg: '#FFFFFF', border: '#E2E8F0' },
            { key: 'HIGH' as const, label: '🔴 Urgent Fixes', val: `${highCount} ${highCount === 1 ? "Clause" : "Clauses"}`, bg: '#FEF2F2', border: '#FECACA' },
            { key: 'MEDIUM' as const, label: '🟡 Negotiate', val: `${medCount} ${medCount === 1 ? "Clause" : "Clauses"}`, bg: '#FFFBEB', border: '#FDE68A' },
            { key: 'PASS' as const, label: '🟢 Safe / Compliant', val: `${passCount} ${passCount === 1 ? "Clause" : "Clauses"}`, bg: '#F0FDF4', border: '#BBF7D0' },
          ].map((k) => (
            <button
              key={k.key}
              onClick={() => setFilter(k.key)}
              style={{
                textAlign: 'left',
                background: k.bg,
                border: `2px solid ${filter === k.key ? '#0F172A' : k.border}`,
                borderRadius: 12,
                padding: '14px 18px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>{k.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: '#0F172A' }}>{k.val}</div>
            </button>
          ))}
        </div>

        {/* PLAYBOOK RULE BUILDER (NO-CODE) */}
        {view === 'rules' && (
          <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17 }}>⚙️ No-Code Playbook Rule Builder (Bryter-Style)</h3>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>
                  Change firm risk policies without editing code. KPIs and the Review Matrix recalculate in real time.
                </p>
              </div>
              <button
                onClick={() => setView('matrix')}
                style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0F172A', color: '#FFF', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
              >
                Apply & View Live Matrix →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              <label style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Require GDPR Art. 28 DPA</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>Flag missing DPAs as Urgent</div>
                </div>
                <input type="checkbox" checked={rules.requireDpa} onChange={(e) => setRules({ ...rules, requireDpa: e.target.checked })} style={{ width: 18, height: 18 }} />
              </label>

              <label style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Strict EU/Baltic Law Only</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>Flag non-EU jurisdictions</div>
                </div>
                <input type="checkbox" checked={rules.strictEuLaw} onChange={(e) => setRules({ ...rules, strictEuLaw: e.target.checked })} style={{ width: 18, height: 18 }} />
              </label>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Max Auto-Renewal Notice</div>
                <select
                  value={rules.maxRenewalDays}
                  onChange={(e) => setRules({ ...rules, maxRenewalDays: Number(e.target.value) as 30 | 60 | 90 })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13 }}
                >
                  <option value={30}>30 Days (Strict)</option>
                  <option value={60}>60 Days (Standard)</option>
                  <option value={90}>90 Days (Flexible)</option>
                </select>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Minimum Liability Cap</div>
                <select
                  value={rules.minLiabilityMonths}
                  onChange={(e) => setRules({ ...rules, minLiabilityMonths: Number(e.target.value) as 6 | 12 })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13 }}
                >
                  <option value={6}>6 Months (Standard)</option>
                  <option value={12}>12 Months (Strict)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* MATRIX VIEW */}
        {view === 'matrix' && (
          <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, overflowX: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 15 }}>📊 Tabular Review Matrix (Live Deterministic Evaluation)</strong>
              <span style={{ fontSize: 12, color: '#1E40AF', background: '#DBEAFE', padding: '3px 10px', borderRadius: 999, fontWeight: 600 }}>
                Max Renewal: {rules.maxRenewalDays}d • Min Cap: {rules.minLiabilityMonths}m
              </span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', color: '#475569', fontSize: 12, textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 18px' }}>Contract</th>
                  <th style={{ padding: '12px 14px' }}>GDPR DPA</th>
                  <th style={{ padding: '12px 14px' }}>Liability Cap</th>
                  <th style={{ padding: '12px 14px' }}>Renewal</th>
                  <th style={{ padding: '12px 14px' }}>Governing Law</th>
                </tr>
              </thead>
              <tbody>
                {evaluatedPortfolio.map((contract) => (
                  <tr key={contract.id} style={{ borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>{contract.name}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{contract.value} • {contract.jurisdiction}</div>
                    </td>
                    {(['GDPR', 'Liability', 'Renewal', 'Law'] as const).map((col) => {
                      const item = contract.items.find((i) => i.key === col)!;
                      const st = badgeStyle(item.status);
                      return (
                        <td key={col} style={{ padding: '12px 14px' }}>
                          <button
                            onClick={() => openClause(contract, item)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              background: st.bg,
                              color: st.color,
                              border: 'none',
                              borderRadius: 8,
                              padding: '8px 10px',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: 13,
                            }}
                          >
                            {st.dot} {item.shortTag}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DETAIL SPLIT-SCREEN VIEW */}
        {view === 'detail' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 18 }}>
            <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Source Clause Traceability</div>
              <h2 style={{ margin: '4px 0 14px', fontSize: 18 }}>{currentContract.name}</h2>
              <div style={{ background: '#FFFBEB', border: '2px solid #F59E0B', borderRadius: 10, padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{activeItem.clauseTitle}</div>
                <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>{activeItem.clauseText}</p>
              </div>
              <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {evaluatedPortfolio.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setSelectedContract(c); setSelectedItemId(c.items[0].id); }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      background: c.id === currentContract.id ? '#0F172A' : '#FFF',
                      color: c.id === currentContract.id ? '#FFF' : '#0F172A',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {c.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredItems.map((item) => {
                const st = badgeStyle(item.status);
                const active = item.id === activeItem.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItemId(item.id)}
                    style={{
                      background: '#FFF',
                      border: `2px solid ${active ? '#0F172A' : '#E2E8F0'}`,
                      borderRadius: 12,
                      padding: 16,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ background: st.bg, color: st.color, padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                        {st.dot} {st.label}
                      </span>
                      <span style={{ fontSize: 12, color: '#64748B' }}>⚙️ Rule: {item.label}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#334155', marginBottom: 10 }}>{item.issue}</div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: 10, fontSize: 13, color: '#166534' }}>
                      <strong>✨ AI Suggested Safe Clause:</strong> {item.safeReplacement}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); copyText(item.safeReplacement, item.id); }}
                      style={{ marginTop: 10, padding: '7px 12px', borderRadius: 8, border: 'none', background: '#0F172A', color: '#FFF', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                    >
                      {copiedId === item.id ? '✅ Copied Safe Clause!' : '📋 Copy Safe Clause'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}



