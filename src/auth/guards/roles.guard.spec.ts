import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  function context(role?: string): ExecutionContext {
    return {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
    } as unknown as ExecutionContext;
  }

  it('laisse passer une route sans @Roles', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(context('user'))).toBe(true);
  });

  it('accepte n’importe quel rôle déclaré, pas seulement admin', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['admin', 'recruiter']);
    expect(guard.canActivate(context('recruiter'))).toBe(true);
    expect(guard.canActivate(context('user'))).toBe(false);
    expect(guard.canActivate(context())).toBe(false);
  });
});
