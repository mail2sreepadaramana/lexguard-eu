export type PiiResult = {
  redactedText: string;
  count: number;
};

export function redactPiiClientSide(input: string): PiiResult {
  let count = 0;
  let text = input;

  const rules: Array<[RegExp, string]> = [
    // EU / International IBAN
    [/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g, 'IBAN'],
    // Email addresses
    [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, 'EMAIL'],
    // Phone numbers (+372, +49, +91, etc.)
    [/(\+?\d{1,3}[\s.-]?)?\(?\d{3,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g, 'PHONE'],
    // Credit/Debit card-like 16-digit sequences
    [/\b(?:\d{4}[\s-]?){3}\d{4}\b/g, 'CARD'],
  ];

  for (const [rx, label] of rules) {
    let idx = 0;
    text = text.replace(rx, () => {
      idx += 1;
      count += 1;
      return `[${label}_${idx}]`;
    });
  }

  return { redactedText: text, count };
}
