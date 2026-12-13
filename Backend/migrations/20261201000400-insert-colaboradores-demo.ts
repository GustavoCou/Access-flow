import { randomBytes, scryptSync } from 'node:crypto';
import { QueryTypes, type QueryInterface } from 'sequelize';

const colaboradores = [
  { role: 'Gestor', nome: 'Gestor Demo', username: 'gestor' },
  { role: 'Gestor', nome: 'Gestor Demo2', username: 'gestor2' },
  { role: 'Colaborador', nome: 'Colaborador Demo', username: 'colaborador' },
  { role: 'Colaborador', nome: 'Colaborador2 Demo', username: 'colaborador2' },
  { role: 'IT', nome: 'IT Demo', username: 'it' },
  { role: 'Administrador', nome: 'Administrador Demo', username: 'admin' }
];

function palavraPasseDemo(): string {
  const palavraPasse = '2026!';
  if (!palavraPasse) {
    throw new Error('Define DEMO_PASSWORD no .env do backend de desenvolvimento.');
  }
  return palavraPasse;
}

function criarHash(palavraPasse: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(palavraPasse, salt, 32);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function atualizarPalavrasPasseDemo(query: QueryInterface): Promise<void> {
  const palavraPasse = palavraPasseDemo();
  await query.sequelize.transaction(async transaction => {
    for (const { username } of colaboradores) {
      await query.bulkUpdate(
        'colaborador',
        { password: criarHash(palavraPasse), updated_at: new Date() },
        { username },
        { transaction }
      );
    }
  });
}

export async function up(query: QueryInterface): Promise<void> {
  const palavraPasse = palavraPasseDemo();
  const db = query.sequelize;

  await db.transaction(async transaction => {
    const agora = new Date();
    const datas = { created_at: agora, updated_at: agora };
    let gestorId: string | null = null;

    for (const { role, nome, username } of colaboradores) {
      const procurarRole = () => db.query<{ id: string }>(
        'SELECT CAST(id AS CHAR) AS id FROM roles WHERE nome = :role LIMIT 2',
        { type: QueryTypes.SELECT, replacements: { role }, transaction }
      );

      let roles = await procurarRole();
      if (roles.length === 0) {
        await query.bulkInsert('roles', [{ nome: role, descricao: null, ...datas }], { transaction });
        roles = await procurarRole();
      }
      if (roles.length !== 1) {
        throw new Error(`Esperava exatamente um perfil "${role}" na tabela roles.`);
      }

      await query.bulkInsert('colaborador', [{
        nome,
        username,
        password: criarHash(palavraPasse),
        gestor_id: username === 'colaborador' ? 1 : username === 'colaborador2' ? 2 : null,        role_id: roles[0].id,
        ...datas
      }], { transaction });

      if (role === 'Gestor') {
        const [gestor] = await db.query<{ id: string }>(
          'SELECT CAST(id AS CHAR) AS id FROM colaborador WHERE username = :username',
          { type: QueryTypes.SELECT, replacements: { username }, transaction }
        );
        gestorId = gestor.id;
      }
    }
  });
}
