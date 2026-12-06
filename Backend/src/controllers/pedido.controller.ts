import type { Request, Response } from 'express';
import { z } from 'zod';
import { HttpError } from '../errors/http-error';
import * as pedidoService from '../services/pedido.service';

const id = z.string().regex(/^[1-9]\d{0,18}$/).refine(
  value => value.length < 19 || value <= '9223372036854775807',
  'O ID excede o limite suportado.'
);
const texto = z.string().trim().min(1).max(500);

const novoPedido = z.strictObject({
  colaboradorId: id,
  motivoPedido: texto,
  aplicacaoIds: z.array(id).min(1).refine(ids => new Set(ids).size === ids.length, 'Cada aplicação só pode aparecer uma vez.')
});

const validacao = z.strictObject({ justificacao: texto.optional() });

const recusa = z.strictObject({ justificacao: texto });


function lerJson(req: Request): unknown {
  if (!req.is('application/json')) {
    throw new HttpError(415, 'JSON_REQUIRED', 'Envia o corpo em application/json.');
  }
  return req.body;
}

export async function listar(req: Request, res: Response): Promise<void> {
  const { colaboradorId } = z.object({ colaboradorId: id }).parse(req.query);
  res.json({ data: await pedidoService.listar(colaboradorId) });
}

export async function criar(req: Request, res: Response): Promise<void> {
  const dados = novoPedido.parse(lerJson(req));
  const pedido = await pedidoService.criar(dados);
  res.status(201).json(pedido);
}

export async function validar(req: Request, res: Response): Promise<void> {
  const { justificacao } = validacao.parse(req.body === undefined ? {} : lerJson(req));
  res.json(await pedidoService.validar(id.parse(req.params.id), justificacao ?? null));
}

export async function recusar(req: Request, res: Response): Promise<void> {
  const { justificacao } = recusa.parse(lerJson(req));
  res.json(await pedidoService.recusar(id.parse(req.params.id), justificacao));
}

export async function concluir(req: Request, res: Response): Promise<void> {
  res.json(await pedidoService.concluir(id.parse(req.params.id)));
}

export async function apagar(req: Request, res: Response): Promise<void> {
  const { colaboradorId } = z.object({
    colaboradorId: id
  }).parse(req.body);

  await pedidoService.apagar(id.parse(req.params.id), colaboradorId);

  res.status(204).send();
}