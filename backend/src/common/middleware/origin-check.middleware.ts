import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';

// These methods only read data, so they can't be used for CSRF.
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

@Injectable()
export class OriginCheckMiddleware implements NestMiddleware {
  constructor(private configService: ConfigService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const origin = req.headers.origin;
    const allowedOrigin = this.configService.get<string>('FRONTEND_URL');

    // A request that changes data, sent from a page on another origin.
    // No Origin header means it didn't come from a browser page.
    if (
      !SAFE_METHODS.includes(req.method) &&
      origin &&
      origin !== allowedOrigin
    ) {
      throw new ForbiddenException('Request origin not allowed');
    }

    next();
  }
}
