import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/setup';
import { UserService } from '../src/user/user.service';

// Nécessite DATABASE_URL vers une base de test : elle est vidée au lancement.
describe('TP2 (e2e)', () => {
  let app: INestApplication<App>;
  const tokens: Record<string, string> = {};
  let samiCvId: number;

  const http = () => request(app.getHttpServer());
  const as = (name: string) => ({ Authorization: `Bearer ${tokens[name]}` });

  const cv = (cin: number) => ({
    name: 'Ben Ali',
    firstname: 'Sami',
    age: 24,
    cin,
    job: 'Développeur',
    path: 'uploads/cvs/sami.pdf',
  });

  async function signup(username: string) {
    await http()
      .post('/auth/register')
      .send({ username, email: `${username}@mail.tn`, password: 'Password123!' })
      .expect(201);
    const res = await http()
      .post('/auth/login')
      .send({ username, password: 'Password123!' })
      .expect(200);
    tokens[username] = res.body.access_token;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    await app.get(DataSource).synchronize(true);

    await signup('sami');
    await signup('lina');
    await signup('boss');
    const userService = app.get(UserService);
    const boss = await userService.findByUsername('boss');
    await userService.updateRole(boss!.id, 'admin');
    // le rôle est relu depuis la base à chaque requête, le token reste valable
  });

  afterAll(() => app.close());

  describe('auth', () => {
    it("n'expose pas le mot de passe à l'inscription", async () => {
      const res = await http()
        .post('/auth/register')
        .send({ username: 'nour', email: 'nour@mail.tn', password: 'Password123!' })
        .expect(201);
      expect(res.body).toEqual({
        id: expect.any(Number),
        username: 'nour',
        email: 'nour@mail.tn',
        role: 'user',
      });
    });

    it('rejette un username déjà pris (409) et un email invalide (400)', async () => {
      await http()
        .post('/auth/register')
        .send({ username: 'sami', email: 'other@mail.tn', password: 'Password123!' })
        .expect(409);
      await http()
        .post('/auth/register')
        .send({ username: 'karim', email: 'pas-un-email', password: 'Password123!' })
        .expect(400);
    });

    it('rejette un mauvais mot de passe', () =>
      http().post('/auth/login').send({ username: 'sami', password: 'nope' }).expect(401));
  });

  describe('cv', () => {
    it('exige un token', () => http().get('/cv').expect(401));

    it('affecte le cv créé au user connecté', async () => {
      const res = await http().post('/cv').set(as('sami')).send(cv(11111111)).expect(201);
      samiCvId = res.body.id;
      await http().post('/cv').set(as('lina')).send(cv(22222222)).expect(201);

      const mine = await http().get('/cv').set(as('sami')).expect(200);
      expect(mine.body.map((c: { id: number }) => c.id)).toEqual([samiCvId]);
    });

    it('donne tous les cvs à un admin', async () => {
      const res = await http().get('/cv').set(as('boss')).expect(200);
      expect(res.body).toHaveLength(2);
      await http().get(`/cv/${samiCvId}`).set(as('boss')).expect(200);
      await http().get('/cv/9999').set(as('boss')).expect(404);
    });

    it("interdit de lire, modifier ou supprimer le cv d'un autre", async () => {
      await http().get(`/cv/${samiCvId}`).set(as('lina')).expect(403);
      await http().patch(`/cv/${samiCvId}`).set(as('lina')).send({ age: 30 }).expect(403);
      await http().delete(`/cv/${samiCvId}`).set(as('lina')).expect(403);
    });

    it('refuse un CIN déjà utilisé', () =>
      http().patch(`/cv/${samiCvId}`).set(as('sami')).send({ cin: 22222222 }).expect(409));

    it('laisse le propriétaire modifier puis supprimer son cv', async () => {
      const res = await http()
        .patch(`/cv/${samiCvId}`)
        .set(as('sami'))
        .send({ age: 25 })
        .expect(200);
      expect(res.body.age).toBe(25);
      await http().delete(`/cv/${samiCvId}`).set(as('sami')).expect(204);
    });
  });

  describe('rôles', () => {
    it('réserve la gestion des skills et des users aux admins', async () => {
      await http().get('/skill').set(as('sami')).expect(200);
      await http().post('/skill').set(as('sami')).send({ designation: 'NestJS' }).expect(403);
      await http().post('/skill').set(as('boss')).send({ designation: 'NestJS' }).expect(201);
      await http().post('/skill').set(as('boss')).send({ designation: 'NestJS' }).expect(409);
      await http().get('/user').set(as('sami')).expect(403);
      await http().get('/user').set(as('boss')).expect(200);
    });
  });

  describe('todo', () => {
    it('seul le créateur peut modifier ou supprimer son todo', async () => {
      const res = await http()
        .post('/todo')
        .set(as('sami'))
        .send({ name: 'Réviser', description: 'Relire le cours NestJS' })
        .expect(201);
      const id = res.body.id;

      await http().patch(`/todo/${id}`).set(as('lina')).send({ status: 'done' }).expect(403);
      await http().patch(`/todo/${id}`).set(as('sami')).send({ status: 'done' }).expect(200);
      await http().delete(`/todo/${id}`).set(as('lina')).expect(403);
      await http().delete(`/todo/${id}`).set(as('sami')).expect(204);
    });
  });
});
