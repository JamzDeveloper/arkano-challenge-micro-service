import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('explanations')
export class ExplanationOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'transaction_id', type: 'uuid', unique: true })
  transactionId!: string;

  @Column({ name: 'transaction_type', type: 'varchar', length: 20 })
  transactionType!: string;

  @Column({ name: 'explanation_text', type: 'text' })
  explanationText!: string;

  @Column({ name: 'event_type', type: 'varchar', length: 20 })
  eventType!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt!: Date;
}
