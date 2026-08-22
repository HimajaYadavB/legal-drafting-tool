export type DocumentType = 'notice' | 'plaint';

export type MatterType =
  | 'money-recovery'
  | 'cheque-bounce'
  | 'tenancy'
  | 'employment'
  | 'consumer'
  | 'other-civil';

export interface ClauseChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    documentType: DocumentType;
    matterType: MatterType;
    section: string; // e.g. "facts", "relief", "jurisdiction", "demand"
    sourceFile: string;
    createdAt: string;
  };
}

export interface RetrievedClause {
  text: string;
  score: number;
  section: string;
  sourceFile: string;
}

export interface DraftRequest {
  documentType: DocumentType;
  matterType: MatterType;
  facts: Record<string, string>; // form fields from the frontend
}

export interface DraftResponse {
  documentType: DocumentType;
  draftText: string;
  usedClauses: RetrievedClause[];
  missingRequiredFields: string[];
}
