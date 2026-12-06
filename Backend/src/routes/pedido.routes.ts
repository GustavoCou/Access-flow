import { Router } from 'express';
import * as pedidoController from '../controllers/pedido.controller';

export const pedidoRouter = Router();

pedidoRouter.get('/', pedidoController.listar);
pedidoRouter.post('/', pedidoController.criar);
pedidoRouter.patch('/:id/validar', pedidoController.validar);
pedidoRouter.patch('/:id/recusar', pedidoController.recusar);
pedidoRouter.patch('/:id/concluir', pedidoController.concluir);
pedidoRouter.delete('/:id', pedidoController.apagar);