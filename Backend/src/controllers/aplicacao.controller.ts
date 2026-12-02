import type { Request, Response } from 'express';
import * as aplicacaoService from '../services/aplicacao.service';

export async function listar(_req: Request, res: Response): Promise<void> {
  const aplicacoes = await aplicacaoService.listar();
  res.json({ data: aplicacoes });
}