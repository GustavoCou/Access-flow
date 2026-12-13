import { once } from 'node:events';
import { app } from './app';
import { db } from './db';
import { initModels } from './models';

async function start(): Promise<void> {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT deve ser uma porta entre 1 e 65535.');
  }

  initModels(db);
  await db.authenticate();

  const host = process.env.HOST || '127.0.0.1';
  const server = app.listen(port, host);
  await once(server, 'listening');
  console.log(`API disponível em http://${host}:${port}`);

  function stop(): void {
    server.close(() => {
      db.close().catch(reportError);
    });
  }

  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

function reportError(error: unknown): void {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

start().catch(async error => {
  reportError(error);
  await db.close();
});
