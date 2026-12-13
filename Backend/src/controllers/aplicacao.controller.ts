import type { Request, Response } from 'express';
import { z } from 'zod';
import { HttpError } from '../errors/http-error';
import * as aplicacaoService from '../services/aplicacao.service';

const id = z.string({ error: ({ input }) => input === undefined ? 'O ID é obrigatório.' : 'Envia o ID como texto.' })
  .regex(/^[1-9]\d{0,18}$/, 'Envia um ID inteiro positivo com até 19 dígitos.')
  .refine(
    value => value.length < 19 || value <= '9223372036854775807',
    'O ID excede o limite suportado.'
  );

const aplicacaoParams = z.object({ id });
const colaborador = z.strictObject({ colaboradorId: id });
const novaAplicacao = colaborador.extend({
  nome: textoObrigatorio('nome', 100),
  descricao: textoObrigatorio('descricao', 300)
});

function textoObrigatorio(campo: string, limite: number) {
  const obrigatorio = `O campo ${campo} é obrigatório.`;
  return z.string({ error: ({ input }) => input === undefined ? obrigatorio : `O campo ${campo} deve ser texto.` })
    .trim()
    .min(1, obrigatorio)
    .max(limite, `O campo ${campo} deve ter até ${limite} caracteres.`);
}

function lerJson(req: Request): unknown {
  if (req.is('application/json') === false && req.get('Content-Length') !== '0') {
    throw new HttpError(415, 'JSON_REQUIRED', 'Envia o corpo em application/json.');
  }
  return req.body ?? {};
}

export async function listar(_req: Request, res: Response): Promise<void> {
  const aplicacoes = await aplicacaoService.listar();
  res.json({ data: aplicacoes });
}

export async function criar(req: Request, res: Response): Promise<void> {
  const { colaboradorId, ...dados } = novaAplicacao.parse(lerJson(req));
  const aplicacao = await aplicacaoService.criar(dados, colaboradorId);
  res.status(201).json({ data: aplicacao });
}

export async function desativar(req: Request, res: Response): Promise<void> {
  const { colaboradorId } = colaborador.parse(lerJson(req));
  const { id } = aplicacaoParams.parse(req.params);
  await aplicacaoService.desativar(id, colaboradorId);
  res.status(204).send();
}
