import type { QueryInterface } from 'sequelize';

const aplicacoes = [
  { nome: 'VPN (Demo)', descricao: 'Acesso remoto à rede interna.' },
  { nome: 'GitLab (Demo)', descricao: 'Acesso aos repositórios de código.' },
  { nome: 'Jira (Demo)', descricao: 'Gestão de tarefas e pedidos da equipa.' },
  { nome: 'Nextcloud (Demo)', descricao: 'Partilha de ficheiros e documentos.' }
];

export async function up(query: QueryInterface): Promise<void> {
  const agora = new Date();
  await query.bulkInsert('aplicacao', aplicacoes.map(aplicacao => ({
    ...aplicacao,
    created_at: agora,
    updated_at: agora
  })));
}
