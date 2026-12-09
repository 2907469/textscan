require('dotenv').config();
const bcrypt = require('bcrypt');
const app = require('./app');
const { sequelize, Language, User } = require('./models');

async function seed() {
  await Language.bulkCreate([
    { code: 'rus', name: 'Русский' },
    { code: 'eng', name: 'English' },
    { code: 'rus+eng', name: 'Русский + English' },
  ], { ignoreDuplicates: true });

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.findOne({ where: { email: ADMIN_EMAIL.toLowerCase() } }))) {
    await User.create({ email: ADMIN_EMAIL.toLowerCase(), passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' });
    console.log('Создан администратор', ADMIN_EMAIL);
  }
}

(async () => {
  try {
    await sequelize.sync();
    await seed();
    const port = process.env.PORT || 4000;
    app.listen(port, () => console.log(`TextScan API: http://localhost:${port}  (docs: /api-docs)`));
  } catch (e) {
    console.error('Не удалось запустить сервер:', e);
    process.exit(1);
  }
})();
