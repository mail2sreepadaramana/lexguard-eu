export interface ContractClause {
  id: string;
  heading: string;
  text: string;
}

export const SAMPLE_CONTRACT_TITLE = "CloudPulse EU B2B SaaS Vendor Agreement (2026)";

export const SAMPLE_CONTRACT_CLAUSES: ContractClause[] = [
  {
    id: "c1",
    heading: "1. Parties and Identification",
    text: "This Agreement is entered into between BalticVenture Solutions OÜ, Registrikood 14892034, VAT EE102345678, represented by Legal Counsel Jonas Kazlauskas (jonas.kazlauskas@balticventure.ee, +372 5550 1942), and CloudPulse Global Inc., for enterprise legal analytics services.",
  },
  {
    id: "c2",
    heading: "2. Fees and Payment Details",
    text: "Client shall pay an annual subscription fee of EUR 48,000 via SEPA wire transfer to Vendor IBAN LT601010012345678901 within 15 days of invoice date. Late payments accrue interest at 1.5% per month.",
  },
  {
    id: "c3",
    heading: "3. Data Protection and Privacy",
    text: "Vendor processes uploaded client documents on cloud servers to improve product features and model performance. No separate Data Processing Addendum is attached to this Agreement.",
  },
  {
    id: "c4",
    heading: "4. Liability and Indemnification",
    text: "Client agrees to fully indemnify Vendor against all third-party claims with unlimited liability. Vendor's total aggregate liability under this Agreement is strictly excluded for any indirect, incidental, or data-loss damages.",
  },
  {
    id: "c5",
    heading: "5. Term and Automatic Renewal",
    text: "This Agreement remains in force for 12 months and automatically renews for successive 12-month periods unless Client delivers written notice of non-renewal at least 90 days prior to expiration.",
  },
  {
    id: "c6",
    heading: "6. Governing Law and Jurisdiction",
    text: "This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, USA, without regard to conflict-of-law principles. Disputes shall be settled exclusively in Wilmington courts.",
  },
  {
    id: "c7",
    heading: "7. Confidentiality",
    text: "Both parties agree to keep non-public commercial and technical information strictly confidential for a period of three (3) years following termination of this Agreement.",
  },
];
