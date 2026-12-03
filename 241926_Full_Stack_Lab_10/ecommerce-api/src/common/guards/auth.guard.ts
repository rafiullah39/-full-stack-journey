import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../../auth/auth.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { trace } from '../trace';

// STAGE 2 - GUARD (global): "are you logged in?" Answers true/false. Can stop the request here.
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      trace('2 GUARD (auth)', 'public route -> allowed');
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const [type, token] = (request.headers['authorization'] ?? '').split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Login required. Send header: Authorization: Bearer <token>');
    }

    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token. Please log in again.');
    }

    const user = await this.authService.findPublicById(payload.sub);
    if (!user) throw new UnauthorizedException('This account no longer exists. Please sign up / log in again.');

    request.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    trace('2 GUARD (auth)', `token ok -> user #${user.id} (${user.role})`);
    return true;
  }
}
