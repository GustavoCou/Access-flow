import assert from 'node:assert/strict';
import test, { after, type TestContext } from 'node:test';
import { ForeignKeyConstraintError, Sequelize, Transaction } from 'sequelize';
import { Colaborador, EstadoPedido, initModels, Pedido, PedidoAplicacao } from '../src/models';
import * as pedidoService from '../src/services/pedido.service';

const db = new Sequelize({ dialect: 'mysql', logging: false });
initModels(db);
after(() => db.close());

const idsPorEstado: Record<string, string> = {
  Pendente: '11',
  Aprovado: '12',
  Rejeitado: '13',
  Concluído: '14'
};

const dadosPedido = {
  colaboradorId: '5',
  motivoPedido: 'Preciso de acesso ao projeto.',
  aplicacaoIds: ['2', '3']
};

function simularBaseDeDados(t: TestContext) {
  t.mock.method(EstadoPedido, 'findAll', async ({ where }: { where: { nome: string } }) => {
    const id = idsPorEstado[where.nome];
    return id ? [{ id }] : [];
  });

  const transaction = new Transaction(db, {});
  t.mock.method(db, 'transaction', async (executar: (tx: Transaction) => Promise<unknown>) => {
    return executar(transaction);
  });
  return transaction;
}

test('cria um pedido pendente e associa duas aplicações na mesma transação', async t => {
  const transaction = simularBaseDeDados(t);
  t.mock.method(Colaborador, 'findByPk', async () => ({
    role: { nome: 'Colaborador' },
    gestorId: '6'
  }));
  const pedido = { id: '42', estadoId: '11' };

  const criar = t.mock.method(Pedido, 'create', async () => ({ ...pedido, toJSON: () => pedido }));
  const associar = t.mock.method(PedidoAplicacao, 'bulkCreate', async () => []);

  const resultado = await pedidoService.criar(dadosPedido);

  assert.deepEqual(criar.mock.calls.map(call => call.arguments), [[{
    colaboradorId: '5',
    motivoPedido: dadosPedido.motivoPedido,
    estadoId: '11',
    justificacao: null,
    completedAt: null
  }, { transaction }]]);
  assert.deepEqual(associar.mock.calls.map(call => call.arguments), [[[
    { pedidoId: '42', aplicacaoId: '2' },
    { pedidoId: '42', aplicacaoId: '3' }
  ], { transaction }]]);
  assert.deepEqual(resultado, { ...pedido, aplicacaoIds: ['2', '3'], totalAplicacoes: 2 });
});

test('devolve 422 quando a base rejeita uma associação por chave estrangeira', async t => {
  simularBaseDeDados(t);
  t.mock.method(Colaborador, 'findByPk', async () => ({
    role: { nome: 'Colaborador' },
    gestorId: '6'
  }));
  t.mock.method(Pedido, 'create', async () => ({ id: '42' }));
  t.mock.method(PedidoAplicacao, 'bulkCreate', async () => {
    throw new ForeignKeyConstraintError({});
  });

  await assert.rejects(pedidoService.criar(dadosPedido), {
    status: 422, code: 'INVALID_PEDIDO_REFERENCE'
  });
});

for (const { colaborador, status, code } of [
  { colaborador: null, status: 401, code: 'INVALID_PEDIDO_USER' },
  { colaborador: { role: { nome: 'Gestor' }, gestorId: '6' }, status: 403, code: 'PEDIDO_ROLE_FORBIDDEN' },
  { colaborador: { role: { nome: 'Colaborador' }, gestorId: null }, status: 409, code: 'PEDIDO_MANAGER_REQUIRED' }
]) {
  test(`rejeita a criação com ${code} antes de gravar`, async t => {
    simularBaseDeDados(t);
    t.mock.method(Colaborador, 'findByPk', async () => colaborador);
    const criar = t.mock.method(Pedido, 'create', async () => ({ id: '42' }));

    await assert.rejects(pedidoService.criar(dadosPedido), { status, code });
    assert.equal(criar.mock.callCount(), 0);
  });
}

const transicoes = [
  {
    nome: 'valida um pedido pendente',
    origem: '11',
    destino: '12',
    executar: () => pedidoService.validar('42', null),
    campos: { justificacao: null }
  },
  {
    nome: 'recusa um pedido pendente e guarda a justificação',
    origem: '11',
    destino: '13',
    executar: () => pedidoService.recusar('42', 'Acesso já atribuído.'),
    campos: { justificacao: 'Acesso já atribuído.' }
  },
  {
    nome: 'conclui um pedido aprovado e guarda a data de conclusão',
    origem: '12',
    destino: '14',
    executar: () => pedidoService.concluir('42'),
    campos: {}
  }
];

for (const transicao of transicoes) {
  test(transicao.nome, async t => {
    const transaction = simularBaseDeDados(t);
    const update = t.mock.fn(async (
      _dados: { estadoId: string; justificacao?: string | null; completedAt?: Date },
      _opcoes: { transaction: Transaction }
    ) => ({ id: '42', estadoId: transicao.destino }));
    const pesquisar = t.mock.method(Pedido, 'findByPk', async () => ({
      estadoId: transicao.origem,
      update
    }));

    const inicio = Date.now();
    const resultado = await transicao.executar();
    const fim = Date.now();

    assert.deepEqual(pesquisar.mock.calls.map(call => call.arguments), [
      ['42', { transaction, lock: transaction.LOCK.UPDATE }]
    ]);
    assert.equal(update.mock.callCount(), 1);
    const [dados, opcoes] = update.mock.calls[0].arguments;
    if (transicao.destino === '14') {
      assert.ok(dados.completedAt instanceof Date);
      assert.ok(dados.completedAt.getTime() >= inicio && dados.completedAt.getTime() <= fim);
    }
    const { completedAt, ...restantesDados } = dados;
    assert.deepEqual(restantesDados, { estadoId: transicao.destino, ...transicao.campos });
    assert.equal(opcoes.transaction, transaction);
    assert.deepEqual(resultado, { id: '42', estadoId: transicao.destino });
  });
}

test('impede concluir um pedido pendente sem atualizar o registo', async t => {
  simularBaseDeDados(t);
  const update = t.mock.fn();
  t.mock.method(Pedido, 'findByPk', async () => ({ estadoId: '11', update }));

  await assert.rejects(pedidoService.concluir('42'), {
    status: 409, code: 'INVALID_PEDIDO_TRANSITION'
  });
  assert.equal(update.mock.callCount(), 0);
});

test('devolve 404 quando o pedido não existe', async t => {
  simularBaseDeDados(t);
  t.mock.method(Pedido, 'findByPk', async () => null);

  await assert.rejects(pedidoService.validar('42', null), {
    status: 404, code: 'PEDIDO_NOT_FOUND'
  });
});

for (const { role, filtro, subordinados } of [
  { role: 'Colaborador', filtro: { colaboradorId: '5' }, subordinados: undefined },
  { role: 'Gestor', filtro: { estadoId: '11' }, subordinados: { gestorId: '5' } },
  { role: 'IT', filtro: { estadoId: '12' }, subordinados: undefined }
]) {
  test(`lista pedidos com o filtro do perfil ${role}`, async t => {
    simularBaseDeDados(t);
    const utilizador = t.mock.method(Colaborador, 'findByPk', async (_id: string) => ({ role: { nome: role } }));
    const pedidos = t.mock.method(Pedido, 'findAll', async (_options: {
      where: unknown;
      include: { association: string; where?: unknown; required?: boolean }[];
    }) => []);

    assert.deepEqual(await pedidoService.listar('5'), []);
    assert.equal(utilizador.mock.calls[0].arguments[0], '5');
    const [opcoes] = pedidos.mock.calls[0].arguments;
    assert.deepEqual(opcoes?.where, filtro);
    assert.ok(Array.isArray(opcoes?.include));
    const autor = opcoes.include.find(modelo => typeof modelo === 'object' && 'association' in modelo && modelo.association === 'colaborador') as { where?: unknown; required?: boolean } | undefined;
    assert.deepEqual(autor?.where, subordinados);
    assert.equal(autor?.required, subordinados ? true : undefined);
  });
}

test('rejeita a listagem para um perfil sem acesso antes de consultar pedidos', async t => {
  t.mock.method(Colaborador, 'findByPk', async () => ({ role: { nome: 'Outro' } }));
  const pedidos = t.mock.method(Pedido, 'findAll', async () => []);

  await assert.rejects(pedidoService.listar('5'), { status: 403, code: 'PEDIDO_ROLE_FORBIDDEN' });
  assert.equal(pedidos.mock.callCount(), 0);
});
