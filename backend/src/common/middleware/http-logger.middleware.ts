import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    const method = req.method;
    const sanitizedPath = (req.baseUrl || req.originalUrl || req.path || '').split('?')[0];

    res.on('finish', () => {
      const duration = Date.now() - start;
      const statusCode = res.statusCode;
      const tenantHospitalId = req.headers['x-hospital-id']
        ? String(req.headers['x-hospital-id']).slice(0, 64)
        : undefined;

      // Extract safe actor identity if available from auth guard (without PHI)
      const actorId = (req as unknown as { user?: { sub?: string } }).user?.sub;

      const logPayload = {
        method,
        path: sanitizedPath,
        statusCode,
        durationMs: duration,
        ...(tenantHospitalId && { hospitalId: tenantHospitalId }),
        ...(actorId && { actorId }),
      };

      if (statusCode >= 500) {
        this.logger.error(`HTTP request completed with server error`, JSON.stringify(logPayload));
      } else if (statusCode >= 400) {
        this.logger.warn(`HTTP request rejected`, JSON.stringify(logPayload));
      } else {
        this.logger.log(`HTTP request handled`, JSON.stringify(logPayload));
      }
    });

    next();
  }
}
