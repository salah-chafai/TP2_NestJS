import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Request, Response } from 'express';
import { verify } from 'jsonwebtoken';

export type RequestWithUserId = Request & { userId?: number };

// Simule l'authentification : le header auth-user doit contenir un JWT avec un userId.
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly configService: ConfigService) {}

  use(req: RequestWithUserId, res: Response, next: NextFunction): void {
    const token = req.header('auth-user');
    const userId = token ? this.extractUserId(token) : undefined;
    if (!userId) {
      res.status(401).json({ message: 'Vous ne pouvez pas accéder à cette ressource.' });
      return;
    }
    req.userId = userId;
    next();
  }

  private extractUserId(token: string): number | undefined {
    try {
      const payload = verify(token, this.configService.getOrThrow<string>('SECRET'));
      return typeof payload === 'object' ? (payload.userId as number | undefined) : undefined;
    } catch {
      return undefined;
    }
  }
}
