import {
  DataTypes, Model, type CreationOptional, type InferAttributes,
  type InferCreationAttributes, type NonAttribute, type Sequelize
} from 'sequelize';
import { recordColumns } from './columns';
import type { Aplicacao } from './aplicacao.model';
import type { Pedido } from './pedido.model';

export class PedidoAplicacao extends Model<InferAttributes<PedidoAplicacao>, InferCreationAttributes<PedidoAplicacao>> {
  declare id: CreationOptional<string>;
  declare aplicacaoId: string;
  declare pedidoId: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare aplicacao?: NonAttribute<Aplicacao>;
  declare pedido?: NonAttribute<Pedido>;
}

export function initPedidoAplicacao(db: Sequelize): void {
  PedidoAplicacao.init({
    ...recordColumns(),
    aplicacaoId: { type: DataTypes.BIGINT, allowNull: false },
    pedidoId: { type: DataTypes.BIGINT, allowNull: false }
  }, {
    sequelize: db,
    tableName: 'pedido_aplicacao',
    underscored: true
  });
}
