import fs from 'fs/promises';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { parseDocument } from './parse.js';
import { chunkText } from './chunk.js';
import { redact } from './redact.js';
import { embedBatch } from '../embeddings/embed.js';
import { addChunks } from '../vectorstore/localVectorStore.js';
import { paths } from '../config.js';
import type { ClauseChunk, DocumentType, MatterType } from '../types.js';

/**
 * Expects sample documents organised like:
 *
 *   data/raw-samples/notice/money-recovery/*.docx
 *   data/raw-samples/notice/tenancy/*.docx
 *   data/raw-samples/plaint/other-civil/*.docx
 *   ...
 *
 * i.e. data/raw-samples/<documentType>/<matterType>/<file>
 *
 * Run with: npm run ingest
 */

const VALID_DOC_TYPES: DocumentType[] = ['notice', 'plaint'];
const VALID_MATTER_TYPES: MatterType[] = [
  'money-recovery',
  'cheque-bounce',
  'tenancy',
  'employment',
  'consumer',
  'other-civil'
];

async function listFilesRecursive(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursive(full)));
    } else if (/\.(docx|txt)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

async function run() {
  const files = await listFilesRecursive(paths.rawSamples);
  console.log(`Found ${files.length} sample document(s) to ingest.`);

  let totalChunks = 0;

  for (const filePath of files) {
    const relative = path.relative(paths.rawSamples, filePath);
    const [docTypeRaw, matterTypeRaw] = relative.split(path.sep);

    const documentType = VALID_DOC_TYPES.includes(docTypeRaw as DocumentType)
      ? (docTypeRaw as DocumentType)
      : null;
    const matterType = VALID_MATTER_TYPES.includes(matterTypeRaw as MatterType)
      ? (matterTypeRaw as MatterType)
      : 'other-civil';

    if (!documentType) {
      console.warn(
        `Skipping ${relative} - expected path like <notice|plaint>/<matter-type>/file, got "${docTypeRaw}" as the top folder.`
      );
      continue;
    }

    const rawText = await parseDocument(filePath);
    const rawChunks = chunkText(rawText).map((c) => ({ ...c, text: redact(c.text) }));

    if (rawChunks.length === 0) {
      console.warn(`No usable paragraphs found in ${relative}, skipping.`);
      continue;
    }

    const embeddings = await embedBatch(rawChunks.map((c) => c.text));

    const chunks: ClauseChunk[] = rawChunks.map((c, i) => ({
      id: uuid(),
      text: c.text,
      embedding: embeddings[i],
      metadata: {
        documentType,
        matterType,
        section: c.section,
        sourceFile: relative,
        createdAt: new Date().toISOString()
      }
    }));

    await addChunks(chunks);
    totalChunks += chunks.length;

    // Also keep a redacted, chunked copy in data/processed for your own
    // review of exactly what got embedded.
    const outPath = path.join(paths.processed, relative.replace(/\.(docx|txt)$/i, '.json'));
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, JSON.stringify(chunks, null, 2), 'utf-8');

    console.log(`Ingested ${relative}: ${chunks.length} chunk(s).`);
  }

  console.log(`Done. ${totalChunks} chunk(s) added to the vector store.`);
}

run().catch((err) => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
