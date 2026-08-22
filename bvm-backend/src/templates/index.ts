import noticeTemplate from './notice.template.json' with { type: 'json' };
import plaintTemplate from './plaint.template.json' with { type: 'json' };
import type { DocumentType } from '../types.js';

export interface DocumentTemplate {
  documentType: DocumentType;
  requiredFields: string[];
  sections: string[];
}

const TEMPLATES: Record<DocumentType, DocumentTemplate> = {
  notice: noticeTemplate as DocumentTemplate,
  plaint: plaintTemplate as DocumentTemplate
};

export function getTemplate(documentType: DocumentType): DocumentTemplate {
  return TEMPLATES[documentType];
}

/**
 * Checks the incoming facts against the template's required fields.
 * This check happens independently of what the LLM/RAG layer does -
 * a retrieved clause can never cause a mandatory field to go
 * unrequested.
 */
export function findMissingFields(
  documentType: DocumentType,
  facts: Record<string, string>
): string[] {
  const template = getTemplate(documentType);
  return template.requiredFields.filter((field) => !facts[field]?.trim());
}
