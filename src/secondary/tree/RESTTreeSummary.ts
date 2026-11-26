import type { TreeSummary } from '@/domain/tree/TreeSummary';
import { Numeral } from '@/domain/Numeral';
import type { TreeVersion } from '@/domain/tree/TreeVersion';
import type { TreeStats } from '@/domain/tree/TreeStats';

export interface RESTTreeSummary {
  update: string;
  taxa: number;
}

export function toTreeSummary(restTreeVersion: TreeVersion, restTreeStats: TreeStats): TreeSummary {
  return {
    lastUpdate: new Date(`${restTreeVersion.date}`),
    taxa: Numeral.of(restTreeStats.taxa),
  };
}
