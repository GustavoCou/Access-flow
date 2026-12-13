import {
  DataTypes, Model, type CreationOptional, type InferAttributes,
  type InferCreationAttributes, type NonAttribute, type Sequelize
} from 'sequelize';
import { recordColumns } from './columns';
import type { Aplicacao } from './aplicacao.model';
import type { Colaborador } from './colaborador.model';
import type { EstadoPedido } from './estado-pedido.model';
import type { PedidoAplicacao } from './pedido-aplicacao.model';

export class Pedido extends Model<InferAttributes<Pedido>, InferCreationAttributes<Pedido>> {
  declare id: CreationOptional<string>;
  declare colaboradorId: string;
  declare motivoPedido: string;
  declare estadoId: string;
  declare justificacao: string | null;
  declare completedAt: Date | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare colaborador?: NonAttribute<Colaborador>;
  declare estado?: NonAttribute<EstadoPedido>;
  declare aplicacoes?: NonAttribute<Aplicacao[]>;
  declare vinculos?: NonAttribute<PedidoAplicacao[]>;
}

export function initPedido(db: Sequelize): void {
  Pedido.init({
    ...recordColumns(),
    colaboradorId: { type: DataTypes.BIGINT, allowNull: false },
    motivoPedido: { type: DataTypes.STRING(500), allowNull: false },
    estadoId: { type: DataTypes.BIGINT, allowNull: false },
    justificacao: { type: DataTypes.STRING(500), allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true }
  }, {
    sequelize: db,
    tableName: 'pedido',
    underscored: true
  });
}
