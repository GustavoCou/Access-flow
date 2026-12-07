import { Router } from 'express';
import * as aplicacaoController from '../controllers/aplicacao.controller';

export const aplicacaoRouter = Router();

aplicacaoRouter.get('/', aplicacaoController.listar);
aplicacaoRouter.post('/', aplicacaoController.criar);
aplicacaoRouter.delete('/:id', aplicacaoController.desativar);
