import type { NextFunction, Request, Response } from 'express';
import { UniqueConstraintError } from 'sequelize';
import { ZodError } from 'zod';
import { HttpError } from '../errors/http-error';

export function handleError(error: unknown, _req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) return next(error);

  function send(status: number, code: string, message: string, details?: unknown): void {
    res.status(status).json({ error: { code, message, details } });
  }

  if (error instanceof HttpError) {
    return send(error.status, error.code, error.message);
  }

  if (error instanceof ZodError) {
    const details = error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message
    }));
    return send(400, 'VALIDATION_ERROR', 'Verifica os dados enviados.', details);
  }

  if (error instanceof UniqueConstraintError) {
    return send(409, 'DUPLICATE_VALUE', 'Já existe um registo com esse valor.');
  }

  if (error instanceof Error && 'type' in error) {
    switch (error.type) {
      case 'entity.parse.failed':
        return send(400, 'INVALID_JSON', 'O corpo contém JSON inválido.');
      case 'entity.too.large':
        return send(413, 'BODY_TOO_LARGE', 'O corpo do pedido excede o limite.');
      case 'charset.unsupported':
      case 'encoding.unsupported':
        return send(415, 'UNSUPPORTED_ENCODING', 'A codificação do corpo não é suportada.');
    }
  }

  console.error(error);
  send(500, 'INTERNAL_ERROR', 'Ocorreu um erro interno.');
}
