import {
  DataTypes, Model, type CreationOptional, type InferAttributes,
  type InferCreationAttributes, type NonAttribute, type Sequelize
} from 'sequelize';
import { recordColumns } from './columns';
import type { Pedido } from './pedido.model';

export class EstadoPedido extends Model<InferAttributes<EstadoPedido>, InferCreationAttributes<EstadoPedido>> {
  declare id: CreationOptional<string>;
  declare nome: string;
  declare descricao: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare pedidos?: NonAttribute<Pedido[]>;
}

export function initEstadoPedido(db: Sequelize): void {
  EstadoPedido.init({
    ...recordColumns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(100), allowNull: true }
  }, {
    sequelize: db,
    tableName: 'estado_pedido',
    underscored: true,
    indexes: [{ name: 'idx_estado_pedido_descricao', fields: ['descricao'] }]
  });
}
