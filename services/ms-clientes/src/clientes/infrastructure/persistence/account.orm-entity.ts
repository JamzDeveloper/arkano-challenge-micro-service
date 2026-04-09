import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ClientOrmEntity } from './client.orm-entity';

@Entity('accounts')
export class AccountOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'account_number', type: 'varchar', length: 255, unique: true })
  accountNumber!: string;

  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt!: Date;

  @ManyToOne(() => ClientOrmEntity, (client) => client.accounts)
  @JoinColumn({ name: 'client_id' })
  client!: ClientOrmEntity;
}
