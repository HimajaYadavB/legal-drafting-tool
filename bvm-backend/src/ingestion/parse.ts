import fs from 'fs/promises';
import path from 'path';
import mammoth from 'mammoth';

/**
 * Extracts plain text from a sample document. Supports .docx and .txt.
 * Add more branches here (e.g. pdf) as needed - see the pdf skill
 * separately if you need PDF sample ingestion.
 */
export async function parseDocument(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.docx') {
    const { value } = await mammoth.extractRawText({ path: filePath });
    return value;
  }

  if (ext === '.txt') {
    return fs.readFile(filePath, 'utf-8');
  }

  throw new Error(`Unsupported file type for ingestion: ${ext} (${filePath})`);
}
