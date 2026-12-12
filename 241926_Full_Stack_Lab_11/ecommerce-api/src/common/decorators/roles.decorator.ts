import { SetMetadata } from '@nestjs/common';
import { Role } from '../constants';

export const ROLES_KEY = 'roles';
// Put @Roles('admin') on a route that only some roles may use (RolesGuard reads it).
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
