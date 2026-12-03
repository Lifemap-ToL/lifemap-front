import { LifemapError } from '@/domain/LifemapError';

export class NotFound extends LifemapError {
  constructor(message: string) {
    super(message);
  }
}

export class NotFoundIds extends LifemapError {
  notFoundIds: string[];
  constructor(message: string, notFoundIds: string[]) {
    super(message);
    this.notFoundIds = notFoundIds;
  }
}
