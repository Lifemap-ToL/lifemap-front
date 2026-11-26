export type HealthStatus = 'OK' | 'ERROR';

export interface TreeHealth {
  data: HealthStatus;
  metadata: HealthStatus;
  tiles: HealthStatus;
}
