require('dotenv').config();
const { Sequelize } = require('sequelize');

const url = process.env.NODE_ENV === 'test' ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL;
if (!url) throw new Error('Не задана строка подключения к БД (DATABASE_URL / TEST_DATABASE_URL)');

const useSsl = process.env.DB_SSL === 'true';
module.exports = new Sequelize(url, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
});
