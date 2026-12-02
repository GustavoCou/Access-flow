import type { Sequelize } from 'sequelize';
import { Aplicacao, initAplicacao } from './aplicacao.model';
import { Colaborador, initColaborador } from './colaborador.model';
import { EstadoPedido, initEstadoPedido } from './estado-pedido.model';
import { initItem } from './item.model';
import { PedidoAplicacao, initPedidoAplicacao } from './pedido-aplicacao.model';
import { Pedido, initPedido } from './pedido.model';
import { Role, initRole } from './role.model';

export { Aplicacao, Colaborador, EstadoPedido, Pedido, PedidoAplicacao, Role };

export function initModels(db: Sequelize): void {
  initItem(db);
  initAplicacao(db);
  initRole(db);
  initEstadoPedido(db);
  initColaborador(db);
  initPedido(db);
  initPedidoAplicacao(db);

  Role.hasMany(Colaborador, { as: 'colaboradores', foreignKey: 'roleId', onDelete: 'RESTRICT' });
  Colaborador.belongsTo(Role, { as: 'role', foreignKey: 'roleId', onDelete: 'RESTRICT' });
  Colaborador.belongsTo(Colaborador, { as: 'gestor', foreignKey: 'gestorId', onDelete: 'SET NULL' });
  Colaborador.hasMany(Colaborador, { as: 'subordinados', foreignKey: 'gestorId', onDelete: 'SET NULL' });

  Colaborador.hasMany(Pedido, { as: 'pedidos', foreignKey: 'colaboradorId', onDelete: 'RESTRICT' });
  Pedido.belongsTo(Colaborador, { as: 'colaborador', foreignKey: 'colaboradorId', onDelete: 'RESTRICT' });
  EstadoPedido.hasMany(Pedido, { as: 'pedidos', foreignKey: 'estadoId', onDelete: 'RESTRICT' });
  Pedido.belongsTo(EstadoPedido, { as: 'estado', foreignKey: 'estadoId', onDelete: 'RESTRICT' });

  Pedido.hasMany(PedidoAplicacao, { as: 'vinculos', foreignKey: 'pedidoId', onDelete: 'RESTRICT' });
  PedidoAplicacao.belongsTo(Pedido, { as: 'pedido', foreignKey: 'pedidoId', onDelete: 'RESTRICT' });
  Aplicacao.hasMany(PedidoAplicacao, { as: 'vinculos', foreignKey: 'aplicacaoId', onDelete: 'RESTRICT' });
  PedidoAplicacao.belongsTo(Aplicacao, { as: 'aplicacao', foreignKey: 'aplicacaoId', onDelete: 'RESTRICT' });

  const through = { model: PedidoAplicacao, unique: false };
  Pedido.belongsToMany(Aplicacao, {
    as: 'aplicacoes', through, foreignKey: 'pedidoId', otherKey: 'aplicacaoId', onDelete: 'RESTRICT'
  });
  Aplicacao.belongsToMany(Pedido, {
    as: 'pedidos', through, foreignKey: 'aplicacaoId', otherKey: 'pedidoId', onDelete: 'RESTRICT'
  });
}
