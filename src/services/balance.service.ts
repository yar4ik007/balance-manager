import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { PaymentHistory, PaymentAction } from '../entities/payment-history.entity';
import { DebitBalanceDto } from '../dto/debit-balance.dto';
import { DepositBalanceDto } from '../dto/deposit-balance.dto';
import { BalanceResponseDto } from '../dto/balance-response.dto';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(PaymentHistory)
    private paymentHistoryRepository: Repository<PaymentHistory>,
    private dataSource: DataSource,
  ) {}

  // Списание или пополнение баланса пользователя
  async processTransaction(
    userId: number,
    dto: DebitBalanceDto,
  ): Promise<BalanceResponseDto> {
    // Используем транзакцию для обеспечения целостности данных
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Получаем текущего пользователя с блокировкой строки
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        throw new NotFoundException(`Пользователь с id ${userId} не найден`);
      }

      const oldBalance = Number(user.balance);
      let newBalance: number;

      // Рассчитываем новый баланс в зависимости от типа операции
      if (dto.action === PaymentAction.PURCHASE) {
        // Списание - проверяем достаточность средств
        if (oldBalance < dto.amount) {
          throw new BadRequestException({
            success: false,
            error: 'Недостаточно средств',
            user_id: userId,
            current_balance: oldBalance,
            required_amount: dto.amount,
          });
        }
        newBalance = oldBalance - dto.amount;
      } else if (dto.action === PaymentAction.DEPOSIT || dto.action === PaymentAction.REFUND) {
        // Пополнение или возврат
        newBalance = oldBalance + dto.amount;
      } else {
        throw new BadRequestException('Неизвестный тип операции');
      }

      // Создаем запись в истории
      const historyEntry = queryRunner.manager.create(PaymentHistory, {
        user_id: userId,
        action: dto.action,
        amount: dto.amount,
        old_balance: oldBalance,
        new_balance: newBalance,
        product: dto.product || null,
      });

      const savedHistory = await queryRunner.manager.save(PaymentHistory, historyEntry);

      // Пересчитываем баланс на основе всей истории транзакций
      const calculatedBalance = await this.recalculateBalance(userId, queryRunner);

      // Обновляем баланс пользователя
      user.balance = calculatedBalance;
      await queryRunner.manager.save(User, user);

      // Фиксируем транзакцию
      await queryRunner.commitTransaction();

      return {
        success: true,
        user_id: userId,
        old_balance: oldBalance,
        new_balance: calculatedBalance,
        amount: dto.amount,
        product: dto.product,
        transaction_id: savedHistory.id,
        timestamp: savedHistory.ts,
      };
    } catch (error) {
      // Откатываем транзакцию при ошибке
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Освобождаем queryRunner
      await queryRunner.release();
    }
  }

  // Пересчет баланса на основе истории транзакций
  private async recalculateBalance(
    userId: number,
    queryRunner: any,
  ): Promise<number> {
    const history = await queryRunner.manager.find(PaymentHistory, {
      where: { user_id: userId },
      order: { ts: 'ASC' },
    });

    let balance = 0;

    for (const transaction of history) {
      if (transaction.action === PaymentAction.PURCHASE) {
        balance -= Number(transaction.amount);
      } else if (
        transaction.action === PaymentAction.DEPOSIT ||
        transaction.action === PaymentAction.REFUND
      ) {
        balance += Number(transaction.amount);
      }
    }

    return balance;
  }

  // Пополнение баланса пользователя
  async depositBalance(
    userId: number,
    dto: DepositBalanceDto,
  ): Promise<BalanceResponseDto> {
    // Используем транзакцию для обеспечения целостности данных
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Получаем текущего пользователя с блокировкой строки
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        throw new NotFoundException(`Пользователь с id ${userId} не найден`);
      }

      const oldBalance = Number(user.balance);
      const newBalance = oldBalance + dto.amount;

      // Создаем запись в истории
      const historyEntry = queryRunner.manager.create(PaymentHistory, {
        user_id: userId,
        action: PaymentAction.DEPOSIT,
        amount: dto.amount,
        old_balance: oldBalance,
        new_balance: newBalance,
        product: dto.description || 'Пополнение баланса',
      });

      const savedHistory = await queryRunner.manager.save(PaymentHistory, historyEntry);

      // Пересчитываем баланс на основе всей истории транзакций
      const calculatedBalance = await this.recalculateBalance(userId, queryRunner);

      // Обновляем баланс пользователя
      user.balance = calculatedBalance;
      await queryRunner.manager.save(User, user);

      // Фиксируем транзакцию
      await queryRunner.commitTransaction();

      return {
        success: true,
        user_id: userId,
        old_balance: oldBalance,
        new_balance: calculatedBalance,
        amount: dto.amount,
        product: dto.description || 'Пополнение баланса',
        transaction_id: savedHistory.id,
        timestamp: savedHistory.ts,
      };
    } catch (error) {
      // Откатываем транзакцию при ошибке
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Освобождаем queryRunner
      await queryRunner.release();
    }
  }

  // Получение баланса пользователя
  async getUserBalance(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    }

    return user;
  }

  // Получение истории транзакций пользователя
  async getPaymentHistory(userId: number): Promise<PaymentHistory[]> {
    return this.paymentHistoryRepository.find({
      where: { user_id: userId },
      order: { ts: 'DESC' },
    });
  }
}

