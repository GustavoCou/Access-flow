import { Aplicacao } from '../models/aplicacao.model';

export async function listar() {
  return Aplicacao.findAll({
    attributes: ['id', 'nome', 'descricao'],
    order: [
      ['nome', 'ASC'],
      ['id', 'ASC']
    ]
  });
}