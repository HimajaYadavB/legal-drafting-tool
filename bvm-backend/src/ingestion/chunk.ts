/**
 * Splits a document's text into paragraph-level chunks suitable for
 * embedding and retrieval. Each chunk gets a best-guess "section" tag
 * based on keywords, so retrieval can later filter by section
 * (e.g. "only show me candidate 'relief' clauses").
 *
 * This is a heuristic, not a legal classifier - it's fine if it's
 * imperfect, since it only affects which past clauses get suggested,
 * never the required structure of the output document (that's
 * enforced separately by the fixed template).
 */

const SECTION_KEYWORDS: Record<string, string[]> = {
  facts: ['whereas', 'facts', 'background', 'happened', 'on or about'],
  demand: ['calls upon', 'demand', 'hereby require', 'within', 'days of receipt'],
  jurisdiction: ['jurisdiction', 'cause of action arose', 'territorial limits'],
  relief: ['relief', 'prayer', 'pleased to', 'grant', 'direct the defendant'],
  verification: ['verify', 'verification', 'true to my knowledge'],
  consequence: ['failing which', 'constrained to', 'legal proceedings', 'at your risk']
};

export interface RawChunk {
  text: string;
  section: string;
}

export function chunkText(text: string): RawChunk[] {
  const paragraphs = text
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20); // drop short/empty lines, headers etc.

  return paragraphs.map((paragraph) => ({
    text: paragraph,
    section: guessSection(paragraph)
  }));
}

function guessSection(paragraph: string): string {
  const lower = paragraph.toLowerCase();
  for (const [section, keywords] of Object.entries(SECTION_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return section;
    }
  }
  return 'general';
}
