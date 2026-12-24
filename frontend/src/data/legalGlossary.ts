export type LegalTermDef = {
  term: string;
  citation: string;
  definition: string;
  playbookNote: string;
};

export const LEGAL_GLOSSARY: LegalTermDef[] = [
  { term: 'GDPR', citation: 'Regulation (EU) 2016/679', definition: 'Governs personal data processing, security, and cross-border transfers within the EU/EEA.', playbookNote: 'Require EU data residency and explicit processor rules.' },
  { term: 'DPA', citation: 'GDPR Article 28', definition: 'Data Processing Agreement binding a vendor to process client data only on documented instructions.', playbookNote: 'Missing DPA is an automatic HIGH risk blocker.' },
  { term: 'Liability', citation: 'Baltic Commercial Standard', definition: 'Maximum financial exposure each party assumes for breaches or claims.', playbookNote: 'Mutual 12-month fee cap recommended; unlimited liability is prohibited.' },
  { term: 'Unlimited', citation: 'Risk Governance Rule #2', definition: 'Exposes the client to uncapped financial damages beyond contract value.', playbookNote: 'Replace with a mutual 12-month fee cap.' },
  { term: 'Renewal', citation: 'EU Contract Practice', definition: 'Automatic extension unless written notice is given before the deadline.', playbookNote: 'Prefer 30-day non-renewal notice.' },
  { term: 'Governing Law', citation: 'Rome I (EC) 593/2008', definition: 'Specifies which country laws govern interpretation and disputes.', playbookNote: 'Default to Estonian, Latvian, or Lithuanian law.' },
  { term: 'Delaware', citation: 'Non-EU Jurisdiction Risk', definition: 'US state law increasing litigation costs and GDPR friction.', playbookNote: 'Propose EU/Baltic governing law instead.' },
  { term: 'Termination', citation: 'Exit Control', definition: 'Right to end the agreement for convenience or breach.', playbookNote: 'Ensure GDPR Art. 28(3)(g) data return/deletion.' },
];
