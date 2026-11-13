import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { sign } from 'jsonwebtoken';
import { AuthMiddleware, RequestWithUserId } from './auth.middleware';

describe('AuthMiddleware', () => {
  const secret = 'test-secret';
  const middleware = new AuthMiddleware({
    getOrThrow: () => secret,
  } as unknown as ConfigService);

  function run(token?: string) {
    const req = { header: () => token } as unknown as RequestWithUserId;
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    middleware.use(req, res as unknown as Response, next);
    return { req, res, next };
  }

  it('injecte le userId du token dans la requête', () => {
    const { req, next } = run(sign({ userId: 7 }, secret));
    expect(req.userId).toBe(7);
    expect(next).toHaveBeenCalled();
  });

  it.each([
    ['sans header', undefined],
    ['token sans userId', sign({ username: 'x' }, secret)],
    ['token signé avec une autre clé', sign({ userId: 7 }, 'other')],
  ])('renvoie 401 %s', (_case, token) => {
    const { res, next } = run(token);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
