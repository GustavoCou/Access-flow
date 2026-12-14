import { ForeignKeyConstraintError, type Attributes, type IncludeOptions, type WhereOptions } from 'sequelize';
import { HttpError } from '../errors/http-error';
import { Colaborador, EstadoPedido, Pedido, PedidoAplicacao } from '../models';

const estados = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  rejeitado: 'Rejeitado',
  concluido: 'Concluído'
};

type NovoPedido = {
  colaboradorId: string;
  motivoPedido: string;
  aplicacaoIds: string[];
};

async function obterEstado(nome: string): Promise<EstadoPedido> {
  const resultados = await EstadoPedido.findAll({ where: { nome }, limit: 2 });
  if (resultados.length !== 1) {
    throw new HttpError(500, 'INVALID_PEDIDO_STATE_CONFIG', `Configura exatamente um estado "${nome}".`);
  }
  return resultados[0];
}

export async function criar({ colaboradorId, motivoPedido, aplicacaoIds }: NovoPedido) {
  const pendente = await obterEstado(estados.pendente);
  try {
    return await Pedido.sequelize!.transaction(async transaction => {
      const colaborador = await Colaborador.findByPk(colaboradorId, {
        attributes: ['id', 'gestorId'],
        include: [{ association: 'role', attributes: ['nome'] }],
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!colaborador) {
        throw new HttpError(401, 'INVALID_PEDIDO_USER', 'Colaborador não reconhecido.');
      }
      if (colaborador.role?.nome.trim().toLowerCase() !== 'colaborador') {
        throw new HttpError(403, 'PEDIDO_ROLE_FORBIDDEN', 'Só o perfil Colaborador pode criar pedidos.');
      }
      if (colaborador.gestorId === null) {
        throw new HttpError(409, 'PEDIDO_MANAGER_REQUIRED', 'Precisas de ter um gestor associado para criar pedidos.');
      }

      const pedido = await Pedido.create({
        colaboradorId,
        motivoPedido,
        estadoId: pendente.id,
        justificacao: null,
        completedAt: null
      }, { transaction });

      await PedidoAplicacao.bulkCreate(
        aplicacaoIds.map(aplicacaoId => ({ pedidoId: pedido.id, aplicacaoId })),
        { transaction }
      );

      return { ...pedido.toJSON(), aplicacaoIds, totalAplicacoes: aplicacaoIds.length };
    });

  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) {
      
      throw new HttpError(422, 'INVALID_PEDIDO_REFERENCE', 'Confirma que o colaborador e as aplicações existem.');
    }
    throw error;
  }
}

export async function listar(colaboradorId: string): Promise<Pedido[]> {
  const utilizador = await Colaborador.findByPk(colaboradorId, {
    attributes: ['id'],
    include: [{ association: 'role', attributes: ['nome'] }]
  });
  if (!utilizador) {
    throw new HttpError(401, 'INVALID_PEDIDO_USER', 'Colaborador não reconhecido.');
  }

  const where: WhereOptions<Attributes<Pedido>> = {};
  const autor: IncludeOptions = { association: 'colaborador', attributes: ['id', 'nome'] };
  const role = utilizador.role?.nome.trim().toLowerCase();

  switch (role) {
    case 'colaborador':
      where.colaboradorId = colaboradorId;
      break;
    case 'gestor':
      where.estadoId = (await obterEstado(estados.pendente)).id;
      autor.where = { gestorId: colaboradorId };
      autor.required = true;
      break;
    case 'it':
      where.estadoId = (await obterEstado(estados.aprovado)).id;
      break;
    case 'administrador':
      break;
    default:
      throw new HttpError(403, 'PEDIDO_ROLE_FORBIDDEN', 'O teu perfil não tem acesso a esta listagem.');
  }

  return Pedido.findAll({
    where,
    include: [
      autor,
      { association: 'estado', attributes: ['id', 'nome'] },
      { association: 'aplicacoes', attributes: ['id', 'nome'], through: { attributes: [] } }
    ],
    order: [['createdAt', 'DESC'], ['id', 'DESC']]
  });
}

async function mudarEstado(
  id: string, origem: string, destino: string,
  campos: { justificacao?: string | null; completedAt?: Date }
): Promise<Pedido> {

  const estadoOrigem = await obterEstado(origem);

  const estadoDestino = await obterEstado(destino);

 
  return Pedido.sequelize!.transaction(async transaction => {
    const pedido = await Pedido.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!pedido) throw new HttpError(404, 'PEDIDO_NOT_FOUND', 'Pedido não encontrado.');
    if (String(pedido.estadoId) !== estadoOrigem.id) {
      throw new HttpError(409, 'INVALID_PEDIDO_TRANSITION', `Esta ação exige que o pedido esteja no estado "${origem}".`);
    }
    return pedido.update({ estadoId: estadoDestino.id, ...campos }, { transaction });
  });
}

export function validar(id: string, justificacao: string | null) {
  return mudarEstado(id, estados.pendente, estados.aprovado, { justificacao });
}

export function recusar(id: string, justificacao: string) {
  return mudarEstado(id, estados.pendente, estados.rejeitado, { justificacao });
}

export function concluir(id: string) {
  return mudarEstado(id, estados.aprovado, estados.concluido, { completedAt: new Date() });
}


export async function apagar(id: string, colaboradorId: string): Promise<void> {
  const utilizador = await Colaborador.findByPk(colaboradorId, {
    attributes: ['id'],
    include: [{ association: 'role', attributes: ['nome'] }]
  });

  if (!utilizador) {
    throw new HttpError(
      401,
      'INVALID_PEDIDO_USER',
      'Colaborador não reconhecido.'
    );
  }

  const role = utilizador.role?.nome.trim().toLowerCase();

  if (role !== 'administrador') {
    throw new HttpError(
      403,
      'PEDIDO_ROLE_FORBIDDEN',
      'Só o Administrador pode apagar pedidos.'
    );
  }

  const pedido = await Pedido.findByPk(id);

  if (!pedido) {
    throw new HttpError(
      404,
      'PEDIDO_NOT_FOUND',
      'Pedido não encontrado.'
    );
  }

  await pedido.destroy();
}