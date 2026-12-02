import {
  DataTypes, Model, type CreationOptional, type InferAttributes,
  type InferCreationAttributes, type NonAttribute, type Sequelize
} from 'sequelize';
import { recordColumns } from './columns';
import type { Colaborador } from './colaborador.model';

export class Role extends Model<InferAttributes<Role>, InferCreationAttributes<Role>> {
  declare id: CreationOptional<string>;
  declare nome: string;
  declare descricao: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare colaboradores?: NonAttribute<Colaborador[]>;
}

export function initRole(db: Sequelize): void {
  Role.init({
    ...recordColumns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(100), allowNull: true, unique: true }
  }, {
    sequelize: db,
    tableName: 'roles',
    underscored: true
  });
}
