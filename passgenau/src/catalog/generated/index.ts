import rawEntries from './entries.json';
import { validateGearBatch } from '../validate';
import type { Gear } from '../../domain/types';

/**
 * Entries added by the daily catalog agent. The file is machine-written, so it
 * is treated as untrusted input: anything that does not validate is dropped at
 * load time rather than shipped as an entry whose attributes no rule can read.
 */
export const generatedEntries: unknown = rawEntries;

export function loadGenerated(raw: unknown, knownIds: Set<string>): Gear[] {
  return validateGearBatch(raw, { knownIds }).accepted;
}
