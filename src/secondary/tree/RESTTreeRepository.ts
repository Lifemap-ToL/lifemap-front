import type { TreeRepository } from '@/domain/tree/TreeRepository';
import type { AxiosInstance } from 'axios';
import { NotFound } from '@/domain/NotFound';
import type { TreeHealth } from '@/domain/tree/TreeHealth';
import type { TreeVersion } from '@/domain/tree/TreeVersion';
import type { TreeStats } from '@/domain/tree/TreeStats';
import type { TreeSummary } from '@/domain/tree/TreeSummary';
import { toTreeSummary } from './RESTTreeSummary';

const TIMEOUT = 8000;

export class RESTTreeRepository implements TreeRepository {
  constructor(private axiosInstance: AxiosInstance) {}

  async findTreeSummary(): Promise<TreeSummary> {
    const version = await this.findTreeVersion();
    const stats = await this.findTreeStats();
    return toTreeSummary(version, stats);
  }

  async findTreeVersion(): Promise<TreeVersion> {
    const url = '/v1/meta/ncbi/version/';
    return this.axiosInstance
      .get<TreeVersion>(url)
      .then(response => response.data)
      .catch(() => {
        throw new NotFound(`resource at ${url} not found`);
      });
  }

  async findTreeStats(): Promise<TreeStats> {
    const url = '/v1/meta/ncbi/stats/';
    return this.axiosInstance
      .get<TreeStats>(url)
      .then(response => response.data)
      .catch(() => {
        throw new NotFound(`resource at ${url} not found`);
      });
  }

  async findTreeHealth(): Promise<TreeHealth> {
    const url = '/v1/meta/ncbi/health/';
    return this.axiosInstance
      .get<TreeHealth>(url, { timeout: TIMEOUT })
      .then(response => response.data)
      .catch(() => {
        throw new NotFound(`resource at ${url} not found`);
      });
  }

  async findIfTreeIsDisplayable(): Promise<boolean> {
    const health = await this.findTreeHealth();
    return health.tiles == 'OK';
  }

  async findIfTreeIsAvailable(): Promise<boolean> {
    const health = await this.findTreeHealth();
    return health.data == 'OK';
  }
}
