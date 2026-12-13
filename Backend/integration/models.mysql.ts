import assert from 'node:assert/strict';
import { randomUUID, scryptSync } from 'node:crypto';
import test from 'node:test';
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';
import { db } from '../src/db';
import { Aplicacao, Colaborador, EstadoPedido, initModels, Pedido, PedidoAplicacao, Role } from '../src/models';

test('relações do AccessFlow, restrições e privacidade do colaborador', async t => {
  initModels(db);
  t.after(() => db.close());
  const transaction = await db.transaction();
  const options = { transaction };
  try {
    const tag = randomUUID();
    const salt = randomUUID();
    const passwordHash = `scrypt:${salt}:${scryptSync('teste-local', salt, 32).toString('hex')}`;
    const role = await Role.create({ nome: 'Colaborador', descricao: tag }, options);
    const estado = await EstadoPedido.create({ nome: 'Pendente' }, options);
    const gestor = await Colaborador.create({ nome: 'Gestor', username: tag, passwordHash, roleId: role.id }, options);
    const dados = { nome: 'Ana', username: `ana-${tag}`, passwordHash, roleId: role.id, gestorId: gestor.id };
    const pessoa = await Colaborador.create(dados, options);

    assert.equal(typeof pessoa.id, 'string');
    assert.equal(JSON.stringify(pessoa).includes(passwordHash), false);
    await assert.rejects(Colaborador.create(dados, options), UniqueConstraintError);
    await assert.rejects(Role.create({ nome: 'Outro', descricao: tag }, options), UniqueConstraintError);

    const apps = await Promise.all(['Email', 'VPN'].map(nome =>
      Aplicacao.create({ nome, descricao: 'Aplicação de teste' }, options)
    ));
    const pedido = await Pedido.create({
      colaboradorId: pessoa.id, estadoId: estado.id, motivoPedido: 'Integração de colaborador'
    }, options);
    for (const app of apps) {
      await PedidoAplicacao.create({ pedidoId: pedido.id, aplicacaoId: app.id }, options);
    }

    const lido = await Pedido.findByPk(pedido.id, {
      transaction, rejectOnEmpty: true,
      include: ['estado', 'aplicacoes', 'vinculos', { association: 'colaborador', include: ['gestor', 'role'] }]
    });
    assert.equal(lido.colaborador?.role?.id, role.id);
    assert.equal(lido.colaborador?.gestor?.id, gestor.id);
    assert.equal(lido.colaborador?.passwordHash, undefined);
    assert.equal(lido.estado?.id, estado.id);
    assert.equal(lido.justificacao, null);
    assert.equal(lido.completedAt, null);
    assert.deepEqual(lido.aplicacoes?.map(app => app.nome).sort(), ['Email', 'VPN']);
    assert.equal(lido.vinculos?.length, 2);
    assert.equal(lido.colaboradorId, pessoa.id);
    assert.ok(lido.createdAt instanceof Date && lido.updatedAt instanceof Date);

    await assert.rejects(estado.destroy(options), ForeignKeyConstraintError);
    await assert.rejects(apps[0].destroy(options), ForeignKeyConstraintError);
    await gestor.destroy(options);
    assert.equal((await pessoa.reload(options)).gestorId, null);
  } finally {
    await transaction.rollback();
  }
});
