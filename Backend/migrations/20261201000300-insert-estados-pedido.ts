import type { QueryInterface } from 'sequelize';

export async function up(query: QueryInterface): Promise<void> {
  const agora = new Date();

  const nomes = ['Pendente', 'Aprovado', 'Rejeitado', 'Concluído'];

  await query.bulkInsert(
    'estado_pedido',
    nomes.map(nome => ({
      nome,
      descricao: null,
      created_at: agora,
      updated_at: agora
    }))
  );
}