import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type NonAttribute, type Sequelize  } from 'sequelize';
import { recordColumns } from './columns';
import type { Pedido } from './pedido.model';
import type { PedidoAplicacao } from './pedido-aplicacao.model';

export class Aplicacao extends Model<InferAttributes<Aplicacao>, InferCreationAttributes<Aplicacao>> {
  declare id: CreationOptional<string>;
  declare nome: string;
  declare descricao: string;
  declare ativo: boolean;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare pedidos?: NonAttribute<Pedido[]>;
  declare vinculos?: NonAttribute<PedidoAplicacao[]>;
}

export function initAplicacao(db: Sequelize): void {
  Aplicacao.init({
    ...recordColumns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(300), allowNull: false },
    ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
  }, {
    sequelize: db,
    tableName: 'aplicacao',
    underscored: true
  });
}
