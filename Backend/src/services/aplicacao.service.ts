import { HttpError } from '../errors/http-error';
import { Colaborador } from '../models';
import { Aplicacao } from '../models/aplicacao.model';

type NovaAplicacao = {
  nome: string;
  descricao: string;
};

async function exigirPerfilGestao(colaboradorId: string): Promise<void> {
  const colaborador = await Colaborador.findByPk(colaboradorId, {
    attributes: ['id'],
    include: [{ association: 'role', attributes: ['nome'] }]
  });

  if (!colaborador) {
    throw new HttpError(422, 'INVALID_COLABORADOR_ID', 'O colaborador indicado não existe.');
  }

  const role = colaborador.role?.nome.trim().toLowerCase();
  if (role !== 'administrador' && role !== 'it') {
    throw new HttpError(403, 'APLICACAO_ROLE_FORBIDDEN', 'Só os perfis Administrador e IT podem gerir aplicações.');
  }
}

export async function listar() {
  return Aplicacao.findAll({
    attributes: ['id', 'nome', 'descricao'],
    where: { ativo: true },
    order: [
      ['nome', 'ASC'],
      ['id', 'ASC']
    ]
  });
}

export async function criar(dados: NovaAplicacao, colaboradorId: string): Promise<Aplicacao> {
  await exigirPerfilGestao(colaboradorId);
  return Aplicacao.create({ ...dados, ativo: true });
}

export async function desativar(id: string, colaboradorId: string): Promise<void> {
  await exigirPerfilGestao(colaboradorId);

  const [alteradas] = await Aplicacao.update({ ativo: false }, { where: { id, ativo: true } });
  if (alteradas > 0) return;

  const aplicacao = await Aplicacao.findByPk(id, { attributes: ['id'] });
  if (!aplicacao) {
    throw new HttpError(404, 'APLICACAO_NOT_FOUND', 'Aplicação não encontrada.');
  }
}
