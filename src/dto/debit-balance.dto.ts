import { IsNumber, IsString, IsEnum, IsPositive, IsOptional } from 'class-validator';
import { PaymentAction } from '../entities/payment-history.entity';

export class DebitBalanceDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsEnum(PaymentAction)
  action: PaymentAction;

  @IsString()
  @IsOptional()
  product?: string;
}

