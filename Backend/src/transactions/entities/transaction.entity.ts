import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Account } from '../../accounts/entities/account.entity';

export enum TransactionType {
  TRANSFER = 'transfer',
  DEPOSIT = 'deposit',
}

export enum TransactionStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending',
}

@Entity('transactions')
@Check('chk_transactions_amount_positive', '"amount" > 0')
// Lịch sử giao dịch = lọc theo account + sort thời gian + phân trang
@Index('idx_transactions_from_created', ['fromAccountId', 'createdAt'])
@Index('idx_transactions_to_created', ['toAccountId', 'createdAt'])
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Nullable: giao dịch deposit (seed số dư ban đầu) không có tài khoản nguồn
  @Column({ name: 'from_account_id', type: 'uuid', nullable: true })
  fromAccountId!: string | null;

  @ManyToOne(() => Account)
  @JoinColumn({ name: 'from_account_id' })
  fromAccount!: Account | null;

  @Column({ name: 'to_account_id', type: 'uuid' })
  toAccountId!: string;

  @ManyToOne(() => Account)
  @JoinColumn({ name: 'to_account_id' })
  toAccount!: Account;

  @Column({ type: 'numeric', precision: 18, scale: 2 })
  amount!: string;

  @Column({
    type: 'enum',
    enum: TransactionType,
    enumName: 'transaction_type_enum',
  })
  type!: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    enumName: 'transaction_status_enum',
  })
  status!: TransactionStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description!: string | null;

  // Chống double-submit: client sinh UUID mỗi lần mở form,
  // unique constraint bảo đảm request trùng chỉ ghi được 1 lần
  @Column({ name: 'idempotency_key', type: 'uuid', nullable: true, unique: true })
  idempotencyKey!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
