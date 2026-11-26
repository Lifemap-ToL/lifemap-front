import type { TreeVersion } from './TreeVersion';
import type { TreeHealth } from './TreeHealth';
import type { TreeStats } from './TreeStats';

export interface TreeRepository {
  findTreeVersion(): Promise<TreeVersion>;
  findTreeHealth(): Promise<TreeHealth>;
  findTreeStats(): Promise<TreeStats>;
  findIfTreeIsDisplayable(): Promise<boolean>;
  findIfTreeIsAvailable(): Promise<boolean>;
}
