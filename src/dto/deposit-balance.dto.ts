import { IsNumber, IsString, IsPositive, IsOptional } from 'class-validator';

export class DepositBalanceDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @IsOptional()
  description?: string;
}

