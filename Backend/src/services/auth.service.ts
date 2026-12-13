import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { HttpError } from '../errors/http-error';
import { Colaborador } from '../models';

const calcularHash = promisify(scrypt);

export async function login(username: string, password: string) {
  const colaborador = await Colaborador.unscoped().findOne({
    where: { username },
    attributes: ['id', 'nome', 'username', 'gestorId', 'roleId', 'passwordHash'],
    include: [{ association: 'role', attributes: ['id', 'nome'] }]
  });

  const hashGuardado = /^scrypt:([a-f0-9]{32}):([a-f0-9]{64})$/i.exec(colaborador?.passwordHash ?? '');
  const salt = hashGuardado ? Buffer.from(hashGuardado[1], 'hex') : Buffer.alloc(16);
  const esperado = hashGuardado ? Buffer.from(hashGuardado[2], 'hex') : Buffer.alloc(32);
  const calculado = await calcularHash(password, salt, esperado.length) as Buffer;

  if (!timingSafeEqual(calculado, esperado) || !colaborador || !hashGuardado) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Verifica o nome de utilizador e a palavra-passe.');
  }

  return colaborador.toJSON();
}
