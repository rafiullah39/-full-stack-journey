import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../common/constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../database/entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    // global: true -> JwtService can be injected anywhere (the global AuthGuard needs it)
    JwtModule.register({ global: true, secret: JWT_SECRET, signOptions: { expiresIn: JWT_EXPIRES_IN } }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
