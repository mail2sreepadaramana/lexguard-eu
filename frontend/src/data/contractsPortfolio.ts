export interface PlaybookItem {
  id: string;
  key: 'GDPR' | 'Liability' | 'Renewal' | 'Law';
  label: string;
  status: 'HIGH' | 'MEDIUM' | 'PASS';
  shortTag: string;
  clauseTitle: string;
  clauseText: string;
  issue: string;
  safeReplacement: string;
}

export interface PortfolioContract {
  id: string;
  name: string;
  vendor: string;
  value: string;
  jurisdiction: string;
  items: PlaybookItem[];
}

export const PORTFOLIO_CONTRACTS: PortfolioContract[] = [
  {
    id: 'cloudpulse',
    name: 'CloudPulse EU SaaS Agreement',
    vendor: 'CloudPulse Global Inc.',
    value: 'EUR 48,000 / yr',
    jurisdiction: 'Delaware, USA',
    items: [
      {
        id: 'cp-gdpr',
        key: 'GDPR',
        label: 'GDPR Art. 28 DPA',
        status: 'HIGH',
        shortTag: 'Missing DPA',
        clauseTitle: '3. Data Protection & AI Training',
        clauseText:
          'Vendor processes uploaded client documents on cloud servers to improve product features and model performance. No separate Data Processing Addendum is attached.',
        issue: 'No GDPR Art. 28 DPA and allows client data reuse for AI model training.',
        safeReplacement:
          'Vendor shall process Client Data strictly under the attached GDPR Art. 28 DPA within EU/EEA data centers and shall NOT use Client Data to train or improve AI models.',
      },
      {
        id: 'cp-liab',
        key: 'Liability',
        label: 'Liability Cap Symmetry',
        status: 'HIGH',
        shortTag: 'Unlimited Client',
        clauseTitle: '4. Liability & Indemnification',
        clauseText:
          'Client agrees to fully indemnify Vendor with unlimited liability. Vendor excludes all indirect, incidental, or data-loss damages.',
        issue: 'One-sided unlimited liability on client; vendor excludes data-loss damages.',
        safeReplacement:
          'Each party’s aggregate liability is mutually capped at 12 months of fees paid, with mutual carve-outs for gross negligence, willful misconduct, and GDPR breaches.',
      },
      {
        id: 'cp-renew',
        key: 'Renewal',
        label: 'Auto-Renewal Notice',
        status: 'MEDIUM',
        shortTag: '90-Day Lock',
        clauseTitle: '5. Term & Auto-Renewal',
        clauseText:
          'Agreement automatically renews for 12 months unless Client sends written notice at least 90 days prior to expiration.',
        issue: 'Aggressive 90-day cancellation window creates accidental lock-in risk.',
        safeReplacement:
          'Agreement renews only upon written confirmation, or Client may opt out with 30 days prior written notice before the renewal date.',
      },
      {
        id: 'cp-law',
        key: 'Law',
        label: 'Governing Law',
        status: 'HIGH',
        shortTag: 'Delaware, USA',
        clauseTitle: '6. Governing Law & Jurisdiction',
        clauseText:
          'This Agreement is governed by the laws of the State of Delaware, USA. Disputes shall be settled exclusively in Wilmington courts.',
        issue: 'Non-EU governing law increases cross-border enforcement cost and conflict risk.',
        safeReplacement:
          'This Agreement shall be governed by the laws of Estonia (or Latvia/Lithuania), with disputes settled by the competent courts in Tallinn, Riga, or Vilnius.',
      },
    ],
  },
  {
    id: 'balticvault',
    name: 'BalticVault Cloud Hosting SLA',
    vendor: 'BalticVault OÜ ([EU_VAT_ID])',
    value: 'EUR 24,000 / yr',
    jurisdiction: 'Tallinn, Estonia',
    items: [
      {
        id: 'bv-gdpr',
        key: 'GDPR',
        label: 'GDPR Art. 28 DPA',
        status: 'PASS',
        shortTag: 'DPA Attached',
        clauseTitle: '2. EU Data Residency & DPA',
        clauseText:
          'All client records are stored exclusively in Frankfurt and Tallinn EU regions. Signed GDPR Art. 28 DPA is attached as Annex II.',
        issue: 'Fully compliant with EU data residency and no-AI-training commitments.',
        safeReplacement:
          'Compliant as drafted. Maintain annual ISO 27001 / SOC 2 review confirmation.',
      },
      {
        id: 'bv-liab',
        key: 'Liability',
        label: 'Liability Cap Symmetry',
        status: 'MEDIUM',
        shortTag: '6-Mo Cap',
        clauseTitle: '4. Limitation of Liability',
        clauseText:
          'Vendor’s total aggregate liability is limited to 6 months of fees paid preceding the claim.',
        issue: 'Liability cap is symmetrical but slightly low (6 months vs. 12 months market standard).',
        safeReplacement:
          'Each party’s aggregate liability shall be capped at 12 months of fees paid preceding the claim.',
      },
      {
        id: 'bv-renew',
        key: 'Renewal',
        label: 'Auto-Renewal Notice',
        status: 'PASS',
        shortTag: '30-Day Notice',
        clauseTitle: '5. Renewal Terms',
        clauseText:
          'Either party may terminate renewal by giving 30 days prior written notice before the anniversary date.',
        issue: 'Standard 30-day termination notice meets Baltic enterprise benchmark.',
        safeReplacement:
          'Compliant as drafted. No change required.',
      },
      {
        id: 'bv-law',
        key: 'Law',
        label: 'Governing Law',
        status: 'PASS',
        shortTag: 'Estonian Law',
        clauseTitle: '7. Governing Law',
        clauseText:
          'This Agreement is governed by Estonian law. Disputes are subject to Harju County Court in Tallinn.',
        issue: 'Aligned with EU/Baltic jurisdiction.',
        safeReplacement:
          'Compliant as drafted. No change required.',
      },
    ],
  },
  {
    id: 'nordicflow',
    name: 'NordicFlow Document AI License',
    vendor: 'NordicFlow AB',
    value: 'EUR 36,000 / yr',
    jurisdiction: 'Stockholm, Sweden',
    items: [
      {
        id: 'nf-gdpr',
        key: 'GDPR',
        label: 'GDPR Art. 28 DPA',
        status: 'MEDIUM',
        shortTag: 'Sub-processor?',
        clauseTitle: '3. Processing & Sub-processors',
        clauseText:
          'Vendor maintains a general sub-processor list and may add third-party LLM providers upon 10 days notice without prior objection rights.',
        issue: '10-day sub-processor notice without explicit objection right is tight for regulated law firms.',
        safeReplacement:
          'Vendor shall provide 30 days prior written notice of any new sub-processor with Client’s right to object on reasonable GDPR grounds.',
      },
      {
        id: 'nf-liab',
        key: 'Liability',
        label: 'Liability Cap Symmetry',
        status: 'PASS',
        shortTag: '12-Mo Mutual',
        clauseTitle: '4. Liability Cap',
        clauseText:
          'Each party’s liability is mutually capped at 12 months of fees paid, excluding confidentiality and GDPR breaches.',
        issue: 'Balanced mutual cap aligned with EU legal market standard.',
        safeReplacement:
          'Compliant as drafted. No change required.',
      },
      {
        id: 'nf-renew',
        key: 'Renewal',
        label: 'Auto-Renewal Notice',
        status: 'MEDIUM',
        shortTag: '60-Day Notice',
        clauseTitle: '6. Term & Termination',
        clauseText:
          'Automatically renews unless terminated 60 days prior to end of the current term.',
        issue: '60-day notice window is manageable but tighter than the preferred 30-day standard.',
        safeReplacement:
          'Either party may decline renewal by providing 30 days prior written notice before term end.',
      },
      {
        id: 'nf-law',
        key: 'Law',
        label: 'Governing Law',
        status: 'PASS',
        shortTag: 'Swedish Law',
        clauseTitle: '8. Governing Law',
        clauseText:
          'Governed by the substantive laws of Sweden; disputes resolved under SCC Arbitration in Stockholm.',
        issue: 'EU jurisdiction with reputable arbitration forum.',
        safeReplacement:
          'Compliant as drafted. No change required.',
      },
    ],
  },
];
