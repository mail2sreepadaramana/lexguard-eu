import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import type { PlaybookItem, PortfolioContract } from '../data/contractsPortfolio';
import { redactPiiClientSide } from './piiGuard';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();

  if (name.endsWith('.pdf')) {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += `\n--- Page ${i} ---\n` + content.items.map((it: any) => it.str).join(' ');
    }
    return text.trim();
  }

  if (name.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer: buffer });
    return (res.value || '').trim();
  }

  return (await file.text()).trim();
}

function findSnippet(text: string, regex: RegExp, fallback: string): string {
  const match = text.match(regex);
  if (!match || match.index === undefined) return fallback;
  const start = Math.max(0, match.index - 80);
  const end = Math.min(text.length, match.index + 220);
  return '...' + text.slice(start, end).replace(/\s+/g, ' ').trim() + '...';
}

export function buildContractFromText(fileName: string, rawText: string): PortfolioContract {
  const { redactedText, count: piiCount } = redactPiiClientSide(rawText);
  const lower = redactedText.toLowerCase();

  const hasDpa = lower.includes('dpa') || lower.includes('data processing addendum') || lower.includes('data processing agreement');
  const hasAiTrain = lower.includes('ai training') || lower.includes('train') && lower.includes('model');
  const hasUnlimited = lower.includes('unlimited liability') || (lower.includes('unlimited') && lower.includes('liability'));
  const has6Mo = lower.includes('6 month') || lower.includes('six month');
  const hasDelaware = lower.includes('delaware') || lower.includes('california') || lower.includes('new york');
  const renewalMatch = lower.match(/(\d{2,3})[\s-]*day[s]?\s*(notice|prior|before)/i);
  const renewalDays = renewalMatch ? parseInt(renewalMatch[1], 10) : (lower.includes('auto-renew') ? 60 : 30);

  const items: PlaybookItem[] = [
    {
      id: `${Date.now()}-gdpr`,
      key: 'GDPR',
      label: 'GDPR Art. 28 DPA',
      shortTag: hasDpa && !hasAiTrain ? 'DPA Present' : hasAiTrain ? 'AI Training Risk' : 'Missing DPA',
      status: hasDpa && !hasAiTrain ? 'PASS' : 'HIGH',
      clauseTitle: 'Data Protection & AI Terms',
      clauseText: findSnippet(redactedText, /(gdpr|dpa|data processing|personal data|ai training)/i, 'No explicit GDPR or DPA clause detected in the uploaded document.'),
      issue: hasAiTrain
        ? 'Detected language allowing vendor AI model training on client data.'
        : hasDpa
        ? 'GDPR / Data Processing reference found. Verify EU data residency.'
        : 'No GDPR Art. 28 Data Processing Addendum (DPA) detected.',
      safeReplacement: 'Vendor shall process Client Data strictly under an attached GDPR Art. 28 DPA within EU/EEA data centers and shall NOT use Client Data to train AI models.',
    },
    {
      id: `${Date.now()}-liab`,
      key: 'Liability',
      label: 'Liability Cap Symmetry',
      shortTag: hasUnlimited ? 'Unlimited' : has6Mo ? '6-mo Cap' : '12-mo / Check',
      status: hasUnlimited ? 'HIGH' : has6Mo ? 'MEDIUM' : 'PASS',
      clauseTitle: 'Limitation of Liability',
      clauseText: findSnippet(redactedText, /(liability|indemnif|damages|cap)/i, 'No explicit limitation of liability clause detected.'),
      issue: hasUnlimited
        ? 'Unlimited client liability language detected.'
        : has6Mo
        ? '6-month liability cap detected; check against firm minimum.'
        : 'No unlimited liability trigger detected. Confirm mutual 12-month fee cap.',
      safeReplacement: 'Each party’s aggregate liability is mutually capped at 12 months of fees paid, with carve-outs only for gross negligence, willful misconduct, and GDPR breaches.',
    },
    {
      id: `${Date.now()}-ren`,
      key: 'Renewal',
      label: 'Auto-Renewal Notice',
      shortTag: `${renewalDays}d Notice`,
      status: renewalDays > 60 ? 'HIGH' : renewalDays > 30 ? 'MEDIUM' : 'PASS',
      clauseTitle: 'Term & Auto-Renewal',
      clauseText: findSnippet(redactedText, /(renew|auto-renew|notice|termination|term)/i, 'No auto-renewal notice clause detected.'),
      issue: `${renewalDays}-day renewal notice window evaluated against firm policy.`,
      safeReplacement: 'Either party may opt out of renewal with 30 days prior written notice before the end of the current term.',
    },
    {
      id: `${Date.now()}-law`,
      key: 'Law',
      label: 'Governing Law',
      shortTag: hasDelaware ? 'Non-EU Law' : 'EU / Check Law',
      status: hasDelaware ? 'HIGH' : 'PASS',
      clauseTitle: 'Governing Law & Jurisdiction',
      clauseText: findSnippet(redactedText, /(governing law|jurisdiction|delaware|estonia|latvia|lithuania|courts)/i, 'No explicit governing law clause detected.'),
      issue: hasDelaware
        ? 'Non-EU governing law detected (e.g., Delaware/US).'
        : 'No non-EU jurisdiction trigger detected. Confirm Baltic/EU governing law.',
      safeReplacement: 'This Agreement shall be governed by the laws of Estonia, Latvia, or Lithuania, with exclusive jurisdiction in the corresponding Baltic courts.',
    },
  ];

  return {
    id: `uploaded-${Date.now()}`,
    name: fileName.replace(/\.(pdf|docx|txt)$/i, ''),
    vendor: piiCount > 0 ? `Uploaded File •  PII Masked` : 'Uploaded File • Clean',
    value: 'Uploaded Doc',
    jurisdiction: hasDelaware ? 'Non-EU Flag' : 'EU / Review',
    items,
  };
}


