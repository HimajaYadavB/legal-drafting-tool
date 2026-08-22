import type { DocumentType, MatterType, RetrievedClause } from '../types.js';
import { getTemplate } from '../templates/index.js';

export function buildDraftPrompt(
  documentType: DocumentType,
  matterType: MatterType,
  facts: Record<string, string>,
  retrievedClauses: RetrievedClause[]
): string {
  const template = getTemplate(documentType);

  const factsBlock = Object.entries(facts)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join('\n');

  const clausesBlock = retrievedClauses.length
    ? retrievedClauses
        .map((c) => `[${c.section}] (from a past ${matterType} ${documentType}, for style reference only)\n"${c.text}"`)
        .join('\n\n')
    : '(No closely matching past clauses found - draft from the facts and required structure alone.)';

  return `You are drafting a formal legal ${documentType} for an Indian civil ${matterType} matter, on behalf of the advocate B. Venkatamuni (BVM Associates).

REQUIRED STRUCTURE - the draft MUST include all of these sections, in this order:
${template.sections.map((s, i) => `${i + 1}. ${s}`).join('\n')}

CASE FACTS PROVIDED BY THE ADVOCATE:
${factsBlock}

PAST CLAUSES FOR STYLE/PHRASING REFERENCE (do not copy verbatim, use only as a guide to tone and structure; the facts above are the source of truth for content):
${clausesBlock}

Instructions:
- Use formal Indian legal drafting register, third person, similar to the reference clauses.
- Do not invent facts not present in the case facts above - if something required is missing, insert a clearly marked placeholder like [DETAILS REQUIRED: ...] rather than guessing.
- Output only the drafted document text, with numbered paragraphs, no commentary before or after.`;
}
