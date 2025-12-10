import { Controller, Post, Get, Body, Param, ParseIntPipe, ValidationPipe } from '@nestjs/common';
import { BalanceService } from '../services/balance.service';
import { DebitBalanceDto } from '../dto/debit-balance.dto';
import { DepositBalanceDto } from '../dto/deposit-balance.dto';
import { BalanceResponseDto } from '../dto/balance-response.dto';
import { User } from '../entities/user.entity';
import { PaymentHistory } from '../entities/payment-history.entity';

@Controller('users')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  // POST /users/:id/debit-balance
  @Post(':id/debit-balance')
  async debitBalance(
    @Param('id', ParseIntPipe) userId: number,
    @Body(ValidationPipe) dto: DebitBalanceDto,
  ): Promise<BalanceResponseDto> {
    return this.balanceService.processTransaction(userId, dto);
  }

  // POST /users/:id/deposit

  @Post(':id/deposit')
  async depositBalance(
    @Param('id', ParseIntPipe) userId: number,
    @Body(ValidationPipe) dto: DepositBalanceDto,
  ): Promise<BalanceResponseDto> {
    return this.balanceService.depositBalance(userId, dto);
  }

  // GET /users/:id/balance

  @Get(':id/balance')
  async getBalance(@Param('id', ParseIntPipe) userId: number): Promise<User> {
    return this.balanceService.getUserBalance(userId);
  }

  // GET /users/:id/history

  @Get(':id/history')
  async getHistory(@Param('id', ParseIntPipe) userId: number): Promise<PaymentHistory[]> {
    return this.balanceService.getPaymentHistory(userId);
  }
}

