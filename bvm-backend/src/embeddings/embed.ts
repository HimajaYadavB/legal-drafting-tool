import { pipeline, type FeatureExtractionPipeline } from '@xenova/transformers';

/**
 * Local embedding model. Runs entirely on this machine after the first
 * download of model weights (which @xenova/transformers caches locally) -
 * no per-request network calls, no document text sent anywhere for this step.
 *
 * Model: all-MiniLM-L6-v2, a small, fast, general-purpose sentence embedding
 * model. Good enough for clause-similarity matching at this scale; swap for
 * a larger model later if retrieval quality needs improving.
 */

let embedderPromise: Promise<FeatureExtractionPipeline> | null = null;

function getEmbedder(): Promise<FeatureExtractionPipeline> {
  if (!embedderPromise) {
    embedderPromise = pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2'
    ) as Promise<FeatureExtractionPipeline>;
  }
  return embedderPromise;
}

export async function embedText(text: string): Promise<number[]> {
  const embedder = await getEmbedder();
  const output = await embedder(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data as Float32Array);
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const results: number[][] = [];
  for (const text of texts) {
    // Sequential on purpose - keeps memory bounded for large ingestion runs.
    results.push(await embedText(text));
  }
  return results;
}
