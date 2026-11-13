import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let userService: jest.Mocked<Pick<UserService, 'create' | 'findByUsernameWithPassword'>>;
  let service: AuthService;
  const jwtService = new JwtService({ secret: 'test-secret' });

  beforeEach(() => {
    userService = {
      create: jest.fn((dto) => Promise.resolve({ id: 1, ...dto })) as never,
      findByUsernameWithPassword: jest.fn(),
    };
    service = new AuthService(userService as unknown as UserService, jwtService);
  });

  it('hache le mot de passe et ne le renvoie pas', async () => {
    const user = await service.register({
      username: 'sami',
      email: 'sami@mail.tn',
      password: 'Password123!',
    });
    const saved = userService.create.mock.calls[0][0] as { password: string; role: string };

    expect(await bcrypt.compare('Password123!', saved.password)).toBe(true);
    expect(saved.role).toBe('user');
    expect(user).toEqual({ id: 1, username: 'sami', email: 'sami@mail.tn', role: 'user' });
  });

  it('renvoie un JWT contenant le userId', async () => {
    userService.findByUsernameWithPassword.mockResolvedValue({
      id: 4,
      username: 'sami',
      email: 'sami@mail.tn',
      role: 'user',
      password: await bcrypt.hash('Password123!', 4),
    } as never);

    const { access_token } = await service.login({ username: 'sami', password: 'Password123!' });
    expect(jwtService.verify(access_token)).toMatchObject({ userId: 4, role: 'user' });
  });

  it('refuse un mauvais mot de passe ou un user inconnu', async () => {
    userService.findByUsernameWithPassword.mockResolvedValue({
      password: await bcrypt.hash('Password123!', 4),
    } as never);
    await expect(service.login({ username: 'sami', password: 'wrong' })).rejects.toThrow(
      UnauthorizedException,
    );

    userService.findByUsernameWithPassword.mockResolvedValue(null);
    await expect(service.login({ username: 'nobody', password: 'x' })).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
