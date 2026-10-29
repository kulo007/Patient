import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

/**
 * Global Exception Filter
 *
 * Catches ALL exceptions and returns a consistent error response shape:
 * {
 *   success: false,
 *   message: string,
 *   errors?: Record<string, string[]>,
 *   timestamp: string,
 *   path: string,
 * }
 *
 * Registered globally in main.ts via app.useGlobalFilters().
 *
 * SECURITY: Stack traces are never sent to the client.
 * 5xx errors return a generic message; details are only logged server-side.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const obj = exceptionResponse as Record<string, unknown>;
        message = (obj['message'] as string) ?? message;

        // Handle class-validator array errors
        if (Array.isArray(obj['message'])) {
          errors = { validation: obj['message'] as string[] };
          message = 'Validation failed';
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = 'A record with these values already exists';
      } else if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested record was not found';
      } else if (exception.code === 'P2003') {
        status = HttpStatus.UNPROCESSABLE_ENTITY;
        message = 'A referenced record is not valid';
      } else {
        this.logger.error(`Database request failed (${exception.code})`, {
          route: request.route?.path ?? request.baseUrl,
          method: request.method,
        });
      }
    } else {
      // Exception objects and full URLs can contain request data or query-string PHI.
      this.logger.error(`Unhandled exception (${exception instanceof Error ? exception.name : 'unknown'})`, {
        route: request.route?.path ?? request.baseUrl,
        method: request.method,
      });
    }

    response.status(status).json({
      success: false,
      message,
      ...(errors && { errors }),
      timestamp: new Date().toISOString(),
      path: request.route?.path ?? request.baseUrl,
    });
  }
}
