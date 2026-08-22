import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { findMissingFields } from '../templates/index.js';
import { retrieveClauses } from '../retrieval/retrieve.js';
import { buildDraftPrompt } from './promptBuilder.js';
import type { DraftRequest, DraftResponse } from '../types.js';

const anthropic = config.anthropicApiKey ? new Anthropic({ apiKey: config.anthropicApiKey }) : null;

export async function generateDraft(request: DraftRequest): Promise<DraftResponse> {
  const { documentType, matterType, facts } = request;

  const missingRequiredFields = findMissingFields(documentType, facts);

  // Build a query string from the facts to drive retrieval - the more
  // descriptive fields (facts, demand, relief) carry the most signal.
  const queryText = [facts.facts, facts.demand, facts.relief].filter(Boolean).join('\n');
  const usedClauses = queryText ? await retrieveClauses(documentType, matterType, queryText) : [];

  if (!anthropic) {
    throw new Error(
      'ANTHROPIC_API_KEY is not set - generation is unavailable. Add it to .env to enable drafting.'
    );
  }

  const prompt = buildDraftPrompt(documentType, matterType, facts, usedClauses);

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  });

  const draftText = response.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('\n')
    .trim();

  return {
    documentType,
    draftText,
    usedClauses,
    missingRequiredFields
  };
}
