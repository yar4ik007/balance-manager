import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 Приложение запущено на порту ${port}`);
  console.log(`📊 Доступные endpoints:`);
  console.log(`   POST http://localhost:${port}/users/:id/debit-balance - Списание`);
  console.log(`   POST http://localhost:${port}/users/:id/deposit - Пополнение баланса`);
  console.log(`   GET  http://localhost:${port}/users/:id/balance - Проверить баланс`);
  console.log(`   GET  http://localhost:${port}/users/:id/history - История транзакций`);
}

bootstrap();

