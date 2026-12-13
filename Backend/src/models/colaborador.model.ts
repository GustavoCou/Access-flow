import {
  DataTypes, Model, type CreationOptional, type InferAttributes,
  type InferCreationAttributes, type NonAttribute, type Sequelize
} from 'sequelize';
import { recordColumns } from './columns';
import type { Pedido } from './pedido.model';
import type { Role } from './role.model';

export class Colaborador extends Model<InferAttributes<Colaborador>, InferCreationAttributes<Colaborador>> {
  declare id: CreationOptional<string>;
  declare passwordHash: string;
  declare nome: string;
  declare username: string;
  declare gestorId: string | null;
  declare roleId: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare gestor?: NonAttribute<Colaborador | null>;
  declare subordinados?: NonAttribute<Colaborador[]>;
  declare role?: NonAttribute<Role>;
  declare pedidos?: NonAttribute<Pedido[]>;

  override toJSON(): object {
    const { passwordHash, ...safe } = this.get({ plain: true });
    return safe;
  }
}

export function initColaborador(db: Sequelize): void {
  Colaborador.init({
    ...recordColumns(),
    passwordHash: { type: DataTypes.STRING(128), allowNull: false, field: 'password' },
    nome: { type: DataTypes.STRING(100), allowNull: false },
    username: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    gestorId: { type: DataTypes.BIGINT, allowNull: true },
    roleId: { type: DataTypes.BIGINT, allowNull: false }
  }, {
    sequelize: db,
    tableName: 'colaborador',
    underscored: true,
    defaultScope: { attributes: { exclude: ['passwordHash'] } }
  });
}
