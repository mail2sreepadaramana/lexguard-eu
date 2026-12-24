import { useState } from 'react';
import { PORTFOLIO_CONTRACTS, type PlaybookItem, type PortfolioContract } from './data/contractsPortfolio';

const badgeStyle = (status: PlaybookItem['status']) => {
  if (status === 'HIGH') return { bg: '#FEE2E2', color: '#991B1B', dot: '🔴', label: 'Urgent Fix' };
  if (status === 'MEDIUM') return { bg: '#FEF3C7', color: '#92400E', dot: '🟡', label: 'Negotiate' };
  return { bg: '#DCFCE7', color: '#166534', dot: '🟢', label: 'Safe' };
};

export default function App() {
  const [view, setView] = useState<'matrix' | 'detail'>('matrix');
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'PASS'>('ALL');
  const [selectedContract, setSelectedContract] = useState<PortfolioContract>(PORTFOLIO_CONTRACTS[0]);
  const [selectedItemId, setSelectedItemId] = useState<string>(PORTFOLIO_CONTRACTS[0].items[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const allItems = PORTFOLIO_CONTRACTS.flatMap((c) => c.items);
  const highCount = allItems.filter((i) => i.status === 'HIGH').length;
  const medCount = allItems.filter((i) => i.status === 'MEDIUM').length;
  const passCount = allItems.filter((i) => i.status === 'PASS').length;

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
      `Reviewed ${PORTFOLIO_CONTRACTS.length} contracts using Deterministic Baltic/EU Playbook Rules (${highCount} Urgent Fixes, ${medCount} Negotiate, ${passCount} Safe).`,
      '',
      ...PORTFOLIO_CONTRACTS.map((c) => {
        const highs = c.items.filter((i) => i.status === 'HIGH').map((i) => i.shortTag).join(', ');
        return `• ${c.name} (${c.value}): ${highs ? 'HOLD — Urgent issues: ' + highs : 'READY / Minor negotiation'}`;
      }),
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setSummaryCopied(true);
    setTimeout(() => setSummaryCopied(false), 2000);
  };

  const filteredItems = selectedContract.items.filter((i) => filter === 'ALL' || i.status === filter);
  const activeItem = selectedContract.items.find((i) => i.id === selectedItemId) ?? selectedContract.items[0];

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', fontFamily: 'Inter, system-ui, sans-serif', color: '#0F172A' }}>
      {/* Top Navbar */}
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0F172A' }}>
            ⚖️ LexGuard EU
            <span style={{ fontSize: 11, fontWeight: 700, background: '#DBEAFE', color: '#1E40AF', padding: '2px 8px', borderRadius: 999, marginLeft: 8 }}>
              v2 Matrix
            </span>
          </h1>
          <p style={{ margin: 0, fontSize: 12, color: '#64748B' }}>Privacy-First Legal Contract Auditor for Baltic & EU Law Firms</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setView(view === 'matrix' ? 'detail' : 'matrix')}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            {view === 'matrix' ? '📄 Open Clause View' : '📊 Back to Matrix'}
          </button>
          <button
            onClick={copyClientSummary}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#0F172A', color: '#FFF', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            {summaryCopied ? '✅ Summary Copied!' : '📧 Copy 1-Min Client Brief'}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '20px auto 40px', padding: '0 20px' }}>
        {/* Compact Enterprise Hero Banner (Bryter + Legora Style) */}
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
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: 999 }}>⚙️ Deterministic Rules Engine</span>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: 999 }}>👤 EU AI Act Art. 14 Oversight</span>
          </div>
        </section>

        {/* Traffic Light KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
          {[
            { key: 'ALL' as const, label: 'Total Contracts', val: `${PORTFOLIO_CONTRACTS.length} Files`, bg: '#FFFFFF', border: '#E2E8F0' },
            { key: 'HIGH' as const, label: '🔴 Urgent Fixes', val: `${highCount} Clauses`, bg: '#FEF2F2', border: '#FECACA' },
            { key: 'MEDIUM' as const, label: '🟡 Negotiate', val: `${medCount} Clauses`, bg: '#FFFBEB', border: '#FDE68A' },
            { key: 'PASS' as const, label: '🟢 Safe / Compliant', val: `${passCount} Clauses`, bg: '#F0FDF4', border: '#BBF7D0' },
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

        {/* MATRIX VIEW */}
        {view === 'matrix' ? (
          <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, overflowX: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 15 }}>📊 Tabular Review Matrix (Click any badge to inspect clause & copy safe redline)</strong>
              <span style={{ fontSize: 12, color: '#166534', background: '#DCFCE7', padding: '3px 10px', borderRadius: 999, fontWeight: 600 }}>Zero-Leak GDPR Safe</span>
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
                {PORTFOLIO_CONTRACTS.map((contract) => (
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
        ) : (
          /* DETAIL SPLIT-SCREEN VIEW */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 18 }}>
            <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Source Clause Traceability</div>
              <h2 style={{ margin: '4px 0 14px', fontSize: 18 }}>{selectedContract.name}</h2>
              <div style={{ background: '#FFFBEB', border: '2px solid #F59E0B', borderRadius: 10, padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{activeItem.clauseTitle}</div>
                <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>{activeItem.clauseText}</p>
              </div>
              <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {PORTFOLIO_CONTRACTS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setSelectedContract(c); setSelectedItemId(c.items[0].id); }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      background: c.id === selectedContract.id ? '#0F172A' : '#FFF',
                      color: c.id === selectedContract.id ? '#FFF' : '#0F172A',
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
