export type Match = {
  scientificName: string;
  commonName: string;
  /** Visual similarity from 0 to 1. */
  similarity: number;
  summary: string;
};

export type Identification = {
  id: string;
  createdAt: string;
  match: Match;
};

export type HistoryRecord = Identification & {
  image: Blob;
};

export function similarityPercent(similarity: number): number {
  return Math.round(similarity * 100);
}
