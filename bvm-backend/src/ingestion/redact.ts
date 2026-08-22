/**
 * Best-effort redaction of obvious personal identifiers before a clause
 * is embedded and stored in the vector index. This is NOT a substitute
 * for careful sample selection - regex-based redaction will miss names
 * that don't match a pattern (most Indian names won't be caught by
 * pattern matching alone). Treat this as a second layer of defence,
 * not the only one:
 *
 *  - Prefer feeding in sample documents with names already replaced by
 *    placeholders (e.g. "the Plaintiff", "the Defendant") where you can.
 *  - Review data/processed/ occasionally to check what actually made it
 *    into the store.
 */

const PATTERNS: Array<{ regex: RegExp; replacement: string }> = [
  // Email addresses
  { regex: /[\w.+-]+@[\w-]+\.[\w.-]+/g, replacement: '[email]' },
  // Indian-style phone numbers (10 digit, optionally with +91)
  { regex: /(?:\+91[-\s]?)?[6-9]\d{9}\b/g, replacement: '[phone]' },
  // PAN numbers
  { regex: /\b[A-Z]{5}\d{4}[A-Z]\b/g, replacement: '[PAN]' },
  // Aadhaar-like 12 digit numbers
  { regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/g, replacement: '[id-number]' }
];

export function redact(text: string): string {
  let result = text;
  for (const { regex, replacement } of PATTERNS) {
    result = result.replace(regex, replacement);
  }
  return result;
}
