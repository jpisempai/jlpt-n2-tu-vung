import rawDataset from './n2Dataset.json';
import { VocabItem } from '../types';

export const INITIAL_VOCAB: VocabItem[] = rawDataset as VocabItem[];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
