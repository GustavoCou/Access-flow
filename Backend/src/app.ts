import express from 'express';
import { HttpError } from './errors/http-error';
import { handleError } from './middleware/error-handler';
import cors from 'cors';
import { apiRouter } from './routes';

export const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', apiRouter);

app.use((_req, _res, next) => {
  next(new HttpError(404, 'ROUTE_NOT_FOUND', 'Rota não encontrada.'));
});
app.use(handleError);
