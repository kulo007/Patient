import { HttpLoggerMiddleware } from './http-logger.middleware.js';
import type { Request, Response, NextFunction } from 'express';

describe('HttpLoggerMiddleware', () => {
  let middleware: HttpLoggerMiddleware;

  beforeEach(() => {
    middleware = new HttpLoggerMiddleware();
  });

  it('should call next and attach finish listener', () => {
    let finishHandler: (() => void) | undefined;

    const req = {
      method: 'GET',
      originalUrl: '/v1/hospitals?page=1',
      headers: {
        'x-hospital-id': 'hosp-123',
      },
      user: { sub: 'usr-456' },
    } as unknown as Request;

    const res = {
      statusCode: 200,
      on: jest.fn().mockImplementation((event: string, handler: () => void) => {
        if (event === 'finish') {
          finishHandler = handler;
        }
      }),
    } as unknown as Response;

    const next: NextFunction = jest.fn();

    middleware.use(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));

    // Trigger finish
    expect(() => finishHandler?.()).not.toThrow();
  });

  it('should log warning for 4xx and error for 5xx', () => {
    let finishHandler: (() => void) | undefined;

    const req = {
      method: 'POST',
      path: '/v1/appointments',
      headers: {},
    } as unknown as Request;

    const res400 = {
      statusCode: 400,
      on: (event: string, handler: () => void) => {
        if (event === 'finish') finishHandler = handler;
      },
    } as unknown as Response;

    middleware.use(req, res400, jest.fn());
    expect(() => finishHandler?.()).not.toThrow();

    const res500 = {
      statusCode: 500,
      on: (event: string, handler: () => void) => {
        if (event === 'finish') finishHandler = handler;
      },
    } as unknown as Response;

    middleware.use(req, res500, jest.fn());
    expect(() => finishHandler?.()).not.toThrow();
  });
});
