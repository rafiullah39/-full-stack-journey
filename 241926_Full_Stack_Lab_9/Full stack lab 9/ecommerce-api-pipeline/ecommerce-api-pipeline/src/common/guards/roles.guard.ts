import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../constants';
import { trace } from '../trace';

// STAGE 3 - GUARD (route level): "are you ALLOWED to do this?" Used with @UseGuards(RolesGuard) + @Roles('admin').
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest().user;
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException(`Only ${required.join(' / ')} can do this.`);
    }
    trace('3 GUARD (roles)', `role "${user.role}" allowed`);
    return true;
  }
}
