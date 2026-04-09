import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('account_ownership')
export class AccountOwnershipOrmEntity {
  @PrimaryColumn({ name: 'account_id', type: 'uuid' })
  accountId!: string;

  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string;

  @CreateDateColumn({ name: 'synced_at', type: 'timestamp' })
  syncedAt!: Date;
}
