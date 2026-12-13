import { Router } from 'express';
import { authRouter } from './auth.routes';
import { pedidoRouter } from './pedido.routes';
import { aplicacaoRouter } from './aplicacao.routes';

export const apiRouter = Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/pedidos', pedidoRouter);
apiRouter.use('/aplicacoes', aplicacaoRouter);