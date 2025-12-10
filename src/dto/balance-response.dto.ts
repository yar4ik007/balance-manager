export class BalanceResponseDto {
  success: boolean;
  user_id: number;
  old_balance: number;
  new_balance: number;
  amount: number;
  product?: string;
  transaction_id: number;
  timestamp: Date;
}

export class ErrorResponseDto {
  success: boolean;
  error: string;
  user_id: number;
  current_balance: number;
  required_amount: number;
}

