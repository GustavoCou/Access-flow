import { Sequelize } from 'sequelize';
import options from '../config/database';

export const db = new Sequelize(options);
