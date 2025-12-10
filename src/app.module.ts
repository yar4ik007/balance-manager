import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceModule } from './balance.module';
import { User } from './entities/user.entity';
import { PaymentHistory } from './entities/payment-history.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'postgres',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'user',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'balance_db',
      entities: [User, PaymentHistory],
      synchronize: false,
      logging: false,
    }),
    BalanceModule,
  ],
})
export class AppModule {}

