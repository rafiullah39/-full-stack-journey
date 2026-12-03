import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { Repository } from 'typeorm';
import { UserEntity } from '../database/entities';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(UserEntity) private users: Repository<UserEntity>, private jwt: JwtService) {}
  async signup(dto: SignupDto) {
    const email = dto.email.trim().toLowerCase();
    if (dto.password !== dto.confirmPassword) throw new BadRequestException('Passwords do not match.');
    if (await this.users.existsBy({ email })) throw new ConflictException('This email is already registered.');
    const user = this.users.create({ name: dto.name, email, role: 'customer', passwordHash: this.hash(dto.password) });
    try { await this.users.save(user); }
    catch (error: any) { if (error?.code === '23505') throw new ConflictException('This email is already registered.'); throw error; }
    return this.sessionFor(user);
  }
  async login(dto: LoginDto) {
    const user = await this.users.findOneBy({ email: dto.email.trim().toLowerCase() });
    if (!user || !this.verify(dto.password, user.passwordHash)) throw new UnauthorizedException('Invalid email or password.');
    return this.sessionFor(user);
  }
  async findPublicById(id: number) {
    const user = await this.users.findOneBy({ id });
    return user && this.publicUser(user);
  }
  private async sessionFor(user: UserEntity) { return { user: this.publicUser(user), access_token: await this.jwt.signAsync({ sub: user.id, role: user.role }) }; }
  private publicUser(user: UserEntity) { return { id: user.id, name: user.name, email: user.email, role: user.role }; }
  private hash(password: string) { const salt = randomBytes(16).toString('hex'); return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`; }
  private verify(password: string, stored: string) { const [salt, key] = stored.split(':'); const actual = scryptSync(password, salt, 32); return timingSafeEqual(actual, Buffer.from(key, 'hex')); }
}
