import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { Role } from '../common/constants';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  passwordHash: string; // "salt:hash" - the real password is never stored
}

@Injectable()
export class AuthService {
  private users: User[] = [];
  private nextId = 1;

  constructor(private readonly jwtService: JwtService) {
    // one ready-made admin so you can test admin-only routes
    this.users.push({
      id: this.nextId++,
      name: 'Store Admin',
      email: 'admin@rc.com',
      role: 'admin',
      passwordHash: this.hash('admin123'),
    });
  }

  async signup(dto: SignupDto) {
    const email = dto.email.toLowerCase();
    if (dto.password !== dto.confirmPassword) throw new BadRequestException('Passwords do not match.');
    if (this.users.some((u) => u.email === email)) {
      throw new ConflictException('This email is already registered. Try signing in.');
    }
    const user: User = {
      id: this.nextId++,
      name: dto.name,
      email,
      role: 'customer',
      passwordHash: this.hash(dto.password),
    };
    this.users.push(user);
    return this.sessionFor(user);
  }

  async login(dto: LoginDto) {
    const user = this.users.find((u) => u.email === dto.email.toLowerCase());
    if (!user || !this.verify(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    return this.sessionFor(user);
  }

  findPublicById(id: number) {
    const u = this.users.find((x) => x.id === id);
    return u ? this.publicUser(u) : undefined;
  }

  // ----- helpers -----
  private async sessionFor(user: User) {
    const access_token = await this.jwtService.signAsync({ sub: user.id, role: user.role });
    return { user: this.publicUser(user), access_token };
  }

  private publicUser(u: User) {
    return { id: u.id, name: u.name, email: u.email, role: u.role };
  }

  private hash(password: string) {
    const salt = randomBytes(16).toString('hex');
    return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
  }

  private verify(password: string, stored: string) {
    const [salt, key] = stored.split(':');
    const attempt = scryptSync(password, salt, 32);
    return timingSafeEqual(attempt, Buffer.from(key, 'hex'));
  }
}
