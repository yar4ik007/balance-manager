import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';

export enum PaymentAction {
  PURCHASE = 'purchase',
  DEPOSIT = 'deposit',
  REFUND = 'refund',
}

@Entity('payment_history')
export class PaymentHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: PaymentAction,
  })
  action: PaymentAction;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column('decimal', { precision: 10, scale: 2 })
  old_balance: number;

  @Column('decimal', { precision: 10, scale: 2 })
  new_balance: number;

  @Column({ nullable: true })
  product: string;

  @CreateDateColumn({ type: 'timestamp' })
  ts: Date;
}

