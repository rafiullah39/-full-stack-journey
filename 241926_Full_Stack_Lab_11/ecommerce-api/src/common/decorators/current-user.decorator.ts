import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../constants';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

// Custom param decorator: gives the controller the logged-in user (set by AuthGuard).
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest().user;
});
