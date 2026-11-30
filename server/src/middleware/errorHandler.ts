import { ErrorRequestHandler, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: { message: 'Route not found.' },
  });
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        message: err.issues[0]?.message || 'Validation failed.',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      error: { message: 'Request body must be valid JSON.' },
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.status).json({
      success: false,
      error: {
        message: err.message,
        ...(err.details === undefined ? {} : { details: err.details }),
      },
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    success: false,
    error: { message: 'Something went wrong. Please try again.' },
  });
};
