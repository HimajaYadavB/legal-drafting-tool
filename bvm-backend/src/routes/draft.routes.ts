import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { generateDraft } from '../generation/draft.js';
import type { DraftRequest, DocumentType, MatterType } from '../types.js';

export const draftRouter = Router();

const VALID_DOC_TYPES: DocumentType[] = ['notice', 'plaint'];
const VALID_MATTER_TYPES: MatterType[] = [
  'money-recovery',
  'cheque-bounce',
  'tenancy',
  'employment',
  'consumer',
  'other-civil'
];

draftRouter.post('/draft', requireAuth, async (req, res) => {
  try {
    const { documentType, matterType, facts } = req.body as Partial<DraftRequest>;

    if (!documentType || !VALID_DOC_TYPES.includes(documentType)) {
      return res.status(400).json({ message: `documentType must be one of: ${VALID_DOC_TYPES.join(', ')}` });
    }
    if (!matterType || !VALID_MATTER_TYPES.includes(matterType)) {
      return res.status(400).json({ message: `matterType must be one of: ${VALID_MATTER_TYPES.join(', ')}` });
    }
    if (!facts || typeof facts !== 'object') {
      return res.status(400).json({ message: 'facts object is required' });
    }

    const result = await generateDraft({ documentType, matterType, facts });
    res.json(result);
  } catch (error) {
    console.error('Draft generation error:', error);
    res.status(500).json({ message: 'Server error generating draft' });
  }
});
