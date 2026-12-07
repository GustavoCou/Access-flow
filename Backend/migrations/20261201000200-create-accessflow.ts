import { DataTypes, type QueryInterface } from 'sequelize';

function columns() {
  return {
    id: { type: DataTypes.BIGINT, allowNull: false, primaryKey: true, autoIncrement: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
  };
}

export async function up(query: QueryInterface): Promise<void> {
  await query.createTable('aplicacao', {
    ...columns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(300), allowNull: false },
    ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
  });

  await query.createTable('roles', {
    ...columns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(100), allowNull: true, unique: true }
  });

  await query.createTable('estado_pedido', {
    ...columns(),
    nome: { type: DataTypes.STRING(100), allowNull: false },
    descricao: { type: DataTypes.STRING(100), allowNull: true }
  });


  await query.createTable('colaborador', {
    ...columns(),
    password: { type: DataTypes.STRING(128), allowNull: false },
    nome: { type: DataTypes.STRING(100), allowNull: false },
    username: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    gestor_id: {
      type: DataTypes.BIGINT, allowNull: true,
      references: { model: 'colaborador', key: 'id' },
      onDelete: 'SET NULL', onUpdate: 'CASCADE'
    },
    role_id: {
      type: DataTypes.BIGINT, allowNull: false,
      references: { model: 'roles', key: 'id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE'
    }
  });

  await query.createTable('pedido', {
    ...columns(),
    colaborador_id: {
      type: DataTypes.BIGINT, allowNull: false,
      references: { model: 'colaborador', key: 'id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE'
    },
    motivo_pedido: { type: DataTypes.STRING(500), allowNull: false },
    estado_id: {
      type: DataTypes.BIGINT, allowNull: false,
      references: { model: 'estado_pedido', key: 'id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE'
    },
    justificacao: { type: DataTypes.STRING(500), allowNull: true },
    completed_at: { type: DataTypes.DATE, allowNull: true }
  });

  await query.createTable('pedido_aplicacao', {
    ...columns(),
    aplicacao_id: {
      type: DataTypes.BIGINT, allowNull: false,
      references: { model: 'aplicacao', key: 'id' },
      onDelete: 'RESTRICT', onUpdate: 'CASCADE'
    },
    pedido_id: {
      type: DataTypes.BIGINT, allowNull: false,
      references: { model: 'pedido', key: 'id' },
      onDelete: 'CASCADE', onUpdate: 'CASCADE'
    }
  });

  await query.addIndex('estado_pedido', ['descricao'], { name: 'idx_estado_pedido_descricao' });
}

export async function down(query: QueryInterface): Promise<void> {
  await query.dropTable('pedido_aplicacao');
  await query.dropTable('pedido');
  await query.dropTable('colaborador');
  await query.dropTable('estado_pedido');
  await query.dropTable('roles');
  await query.dropTable('aplicacao');
}
