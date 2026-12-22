import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { trace } from '../trace';

// STAGE 1 - MIDDLEWARE: runs first, before guards. Has no idea which controller will handle the request.
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const id = randomUUID().slice(0, 8);
    const started = Date.now();
    res.setHeader('x-request-id', id);
    trace('1 MIDDLEWARE', `[${id}] ${req.method} ${req.originalUrl}`);

    res.on('finish', () => {
      trace('9 RESPONSE SENT', `[${id}] ${res.statusCode} in ${Date.now() - started}ms`);
    });
    next();
  }
}
