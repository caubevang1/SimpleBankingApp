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
import { User } from '../../users/entities/user.entity';

@Entity('accounts')
@Check('chk_accounts_balance_non_negative', '"balance" >= 0')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  @Index('idx_accounts_user_id')
  userId!: string;

  @ManyToOne(() => User, (user) => user.accounts)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'account_number', length: 16, unique: true })
  accountNumber!: string;

  // numeric(18,2): tiền tệ KHÔNG dùng float. TypeORM map numeric -> string
  // để tránh sai số của JS number; mọi phép tính số dư thực hiện bằng SQL.
  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 })
  balance!: string;

  @Column({ length: 3, default: 'VND' })
  currency!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
