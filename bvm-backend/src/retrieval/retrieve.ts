import { embedText } from '../embeddings/embed.js';
import { search } from '../vectorstore/localVectorStore.js';
import type { DocumentType, MatterType, RetrievedClause } from '../types.js';

const TOP_K_PER_SECTION = 3;
const RELEVANT_SECTIONS = ['facts', 'demand', 'jurisdiction', 'relief', 'consequence'];

/**
 * For a new drafting request, retrieve the most similar past clauses
 * per section (facts, relief, jurisdiction, etc.) so the LLM has
 * concrete style/content references without pulling in a flood of
 * unrelated text.
 */
export async function retrieveClauses(
  documentType: DocumentType,
  matterType: MatterType,
  factsText: string
): Promise<RetrievedClause[]> {
  const queryEmbedding = await embedText(factsText);

  const results: RetrievedClause[] = [];

  for (const section of RELEVANT_SECTIONS) {
    const matches = await search(queryEmbedding, TOP_K_PER_SECTION, {
      documentType,
      matterType,
      section
    });

    for (const m of matches) {
      if (m.score < 0.35) continue; // skip weak matches rather than force irrelevant clauses in
      results.push({
        text: m.chunk.text,
        score: m.score,
        section: m.chunk.metadata.section,
        sourceFile: m.chunk.metadata.sourceFile
      });
    }
  }

  return results;
}
