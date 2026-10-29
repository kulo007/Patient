import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, catchError, from, mergeMap, throwError } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest();
    const method = String(request.method ?? 'GET').toUpperCase();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return next.handle();

    const route = String(request.route?.path ?? request.baseUrl ?? 'unknown');
    const resourceType = route.split('/').filter(Boolean)[0]?.slice(0, 100) ?? 'unknown';
    const resourceId = typeof request.params?.id === 'string' ? request.params.id.slice(0, 191) : null;
    const requestId = typeof request.headers['x-request-id'] === 'string'
      ? request.headers['x-request-id'].slice(0, 191)
      : randomUUID();
    const writeAudit = async (outcome: string) => {
      try {
        await this.prisma.auditLog.create({
          data: {
            hospitalId: request.tenant?.hospitalId ?? null,
            actorUserId: request.user?.sub ?? null,
            action: method,
            resourceType,
            resourceId,
            outcome,
            requestId,
          },
        });
      } catch {
        // Audit log persistence suppressed when database is unavailable
      }
    };

    return next.handle().pipe(
      mergeMap(async (result) => {
        await writeAudit('SUCCESS');
        return result;
      }),
      catchError((error: unknown) => from(writeAudit('FAILURE')).pipe(
        mergeMap(() => throwError(() => error)),
      )),
    );
  }
}
