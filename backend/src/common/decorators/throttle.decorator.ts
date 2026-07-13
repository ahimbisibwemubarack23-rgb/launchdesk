import { SetMetadata } from '@nestjs/common';

export const THROTTLE_KEY = 'throttle';
export const Throttle = (ttl: number = 60, limit: number = 10) =>
  SetMetadata(THROTTLE_KEY, { ttl: ttl * 1000, limit });