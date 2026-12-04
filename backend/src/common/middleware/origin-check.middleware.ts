import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';

// Methods that only read data. CSRF is only a danger for requests that
// change something, so these are always allowed.
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

// CSRF defense, layer 2 (layer 1 is SameSite=Lax on the session cookie).
// Browsers stamp every cross-site request with an Origin header that a
// malicious page can't fake. If a state-changing request comes from any
// site other than our frontend, reject it.
// No Origin header = not a browser (Postman, curl, server-to-server).
// Those can't ride a victim's cookies, so they're not a CSRF risk.
@Injectable()
export class OriginCheckMiddleware implements NestMiddleware {
  constructor(private configService: ConfigService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const origin = req.headers.origin;
    const allowedOrigin = this.configService.get<string>('FRONTEND_URL');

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
