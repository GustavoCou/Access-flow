import { DataTypes, type Model } from 'sequelize';

// O MySQL pode devolver o insertId como number e um BIGINT lido como string.
export function recordColumns() {
  return {
    id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      get(this: Model) {
        const value: unknown = this.getDataValue('id');
        return value == null ? null : String(value);
      }
    },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false }
  };
}
