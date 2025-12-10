import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { PaymentHistory } from './entities/payment-history.entity';
import { BalanceService } from './services/balance.service';
import { BalanceController } from './controllers/balance.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, PaymentHistory])],
  controllers: [BalanceController],
  providers: [BalanceService],
})
export class BalanceModule {}

