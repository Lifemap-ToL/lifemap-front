import type { TreeVersion } from './TreeVersion';
import type { TreeHealth } from './TreeHealth';
import type { TreeStats } from './TreeStats';
import type { TreeSummary } from './TreeSummary';

export interface TreeRepository {
  findTreeVersion(): Promise<TreeVersion>;
  findTreeHealth(): Promise<TreeHealth>;
  findTreeStats(): Promise<TreeStats>;
  findTreeSummary(): Promise<TreeSummary>;
  findIfTreeIsDisplayable(): Promise<boolean>;
  findIfTreeIsAvailable(): Promise<boolean>;
}
