import fs from 'fs/promises';
import path from 'path';
import type { ClauseChunk, DocumentType, MatterType } from '../types.js';
import { paths } from '../config.js';

/**
 * A local, file-backed vector store. Good fit for a single-advocate
 * practice's scale (low thousands of clause chunks). Everything lives
 * in one JSON file on disk - nothing external to install, secure, or
 * expose on a network port.
 *
 * If the corpus grows large enough that in-memory cosine similarity
 * gets slow (tens of thousands of chunks+), swap this module for a
 * real local vector DB (Chroma, Qdrant) - the interface below
 * (add / search) is the seam to preserve when you do.
 */

let cache: ClauseChunk[] | null = null;

async function load(): Promise<ClauseChunk[]> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(paths.vectorDb, 'utf-8');
    cache = JSON.parse(raw) as ClauseChunk[];
  } catch {
    cache = [];
  }
  return cache;
}

async function persist(chunks: ClauseChunk[]): Promise<void> {
  await fs.mkdir(path.dirname(paths.vectorDb), { recursive: true });
  await fs.writeFile(paths.vectorDb, JSON.stringify(chunks, null, 2), 'utf-8');
  cache = chunks;
}

export async function addChunks(newChunks: ClauseChunk[]): Promise<void> {
  const existing = await load();
  await persist([...existing, ...newChunks]);
}

export async function clearAll(): Promise<void> {
  await persist([]);
}

export interface SearchFilter {
  documentType?: DocumentType;
  matterType?: MatterType;
  section?: string;
}

export interface SearchResult {
  chunk: ClauseChunk;
  score: number;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function search(
  queryEmbedding: number[],
  topK: number,
  filter: SearchFilter = {}
): Promise<SearchResult[]> {
  const all = await load();

  const filtered = all.filter((chunk) => {
    if (filter.documentType && chunk.metadata.documentType !== filter.documentType) return false;
    if (filter.matterType && chunk.metadata.matterType !== filter.matterType) return false;
    if (filter.section && chunk.metadata.section !== filter.section) return false;
    return true;
  });

  const scored = filtered.map((chunk) => ({
    chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export async function count(): Promise<number> {
  return (await load()).length;
}
