import { Injectable, CanActivate, ExecutionContext, TooManyRequestsException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { THROTTLE_KEY } from '../decorators/throttle.decorator';

@Injectable()
export class ThrottlerGuard implements CanActivate {
  private readonly storage = new Map<string, { count: number; resetTime: number }>();

  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const throttleConfig = this.reflector.getAllAndOverride<{ ttl: number; limit: number }>(
      THROTTLE_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!throttleConfig) {
      return true;
    }

    const { ttl, limit } = throttleConfig;
    const request = context.switchToHttp().getRequest();
    const key = this.getKey(request);

    const now = Date.now();
    const record = this.storage.get(key);

    if (!record || now > record.resetTime) {
      this.storage.set(key, { count: 1, resetTime: now + ttl });
      return true;
    }

    if (record.count >= limit) {
      throw new TooManyRequestsException('Too many requests, please try again later');
    }

    record.count++;
    this.storage.set(key, record);
    return true;
  }

  private getKey(request: any): string {
    const ip = request.ip || request.connection.remoteAddress;
    const route = request.route?.path || request.url;
    return `${ip}:${route}`;
  }
}