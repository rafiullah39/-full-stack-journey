import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TrimPipe } from './common/pipes/trim.pipe';

async function bootstrap() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) throw new Error('Set a JWT_SECRET of at least 24 characters in .env');
  const app = await NestFactory.create(AppModule);

  app.enableCors(); // lets your HTML page call this API

  // GLOBAL pipes run in this order: TrimPipe first (clean the data), then ValidationPipe (check the DTO rules)
  app.useGlobalPipes(
    new TrimPipe(),
    new ValidationPipe({
      whitelist: true, // drop fields that are not in the DTO
      forbidNonWhitelisted: true, // ...and reject the request if extra fields were sent
      transform: true, // turn the plain JSON body into a real DTO object (and "5" -> 5 where typed)
    }),
  );

  await app.listen(3000);
  console.log('Server running on http://localhost:3000');
}
bootstrap();
import 'dotenv/config';
