process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
const request = require('supertest');
const app = require('../src/app');
const { sequelize, Language } = require('../src/models');

const user = { email: 'test@example.com', password: 'Passw0rd!' };
let token;

beforeAll(async () => {
  await sequelize.sync({ force: true }); // только тестовая БД (TEST_DATABASE_URL)
  await Language.bulkCreate([{ code: 'rus', name: 'Русский' }]);
});
afterAll(() => sequelize.close());

describe('Аутентификация', () => {
  it('регистрирует пользователя', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.email).toBe(user.email);
    expect(res.body.passwordHash).toBeUndefined();
  });
  it('отклоняет повторную регистрацию', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });
  it('отклоняет короткий пароль', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.by', password: '123' });
    expect(res.status).toBe(422);
  });
  it('отклоняет неверный пароль', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
  });
  it('выдает токен при верных данных', async () => {
    const res = await request(app).post('/api/auth/login').send(user);
    expect(res.status).toBe(200);
    token = res.body.token;
    expect(token).toBeDefined();
  });
  it('возвращает профиль по токену', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(user.email);
  });
});

describe('Доступ к данным', () => {
  it('не пускает к истории без токена', async () => {
    const res = await request(app).get('/api/recognitions');
    expect(res.status).toBe(401);
  });
  it('возвращает пустую историю новому пользователю', async () => {
    const res = await request(app).get('/api/recognitions').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });
  it('отклоняет загрузку без файла', async () => {
    const res = await request(app).post('/api/recognitions').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
  it('отклоняет файл неверного типа', async () => {
    const res = await request(app).post('/api/recognitions').set('Authorization', `Bearer ${token}`)
      .attach('image', Buffer.from('%PDF-1.4'), { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
  });
  it('закрывает админку для обычного пользователя', async () => {
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
  it('возвращает 404 для чужой или несуществующей записи', async () => {
    const res = await request(app).get('/api/recognitions/00000000-0000-4000-8000-000000000000').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
  it('отдает список языков', async () => {
    const res = await request(app).get('/api/languages');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });
});
