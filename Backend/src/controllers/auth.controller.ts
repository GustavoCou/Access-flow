import type { Request, Response } from 'express';
import { z } from 'zod';
import { HttpError } from '../errors/http-error';
import * as authService from '../services/auth.service';

const credenciais = z.strictObject({
  username: z.string().trim().min(1).max(150),
  password: z.string().min(1).max(1024)
});

export async function login(req: Request, res: Response): Promise<void> {
  if (!req.is('application/json')) {
    throw new HttpError(415, 'JSON_REQUIRED', 'Envia o corpo em application/json.');
  }

  const { username, password } = credenciais.parse(req.body);
  const colaborador = await authService.login(username, password);
  res.json({ data: colaborador });
}
