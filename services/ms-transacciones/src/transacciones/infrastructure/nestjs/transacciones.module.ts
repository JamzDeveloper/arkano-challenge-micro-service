import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { TransactionOrmEntity, AccountOwnershipOrmEntity, ProcessedEventOrmEntity } from '../persistence';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '../../domain/repositories/account-ownership.repository';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';
import { TypeOrmTransactionRepository, TypeOrmAccountOwnershipRepository, TypeOrmProcessedEventRepository } from '../repositories';
import { EventPublisher } from '../../application/services/event-publisher';
import { KafkaEventPublisher } from '../kafka/kafka-event-publisher';
import { KafkaConsumerService } from '../kafka/kafka-consumer.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { CreateDepositHandler, CreateWithdrawalHandler, CreateTransferHandler, CompleteTransactionHandler, RejectTransactionHandler } from '../../application/commands/v1/handlers';
import { GetTransactionsByAccountHandler, GetTransactionDetailHandler } from '../../application/queries/v1/handlers';
import { DepositController, WithdrawalController, TransferController, GetTransactionsByAccountController, GetTransactionDetailController } from '../../interfaces/http/v1';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([TransactionOrmEntity, AccountOwnershipOrmEntity, ProcessedEventOrmEntity]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 's3cr3t_k3y_4rk4n0_b4nk1ng_pl4tf0rm_2026' }),
    PassportModule,
  ],
  controllers: [DepositController, WithdrawalController, TransferController, GetTransactionsByAccountController, GetTransactionDetailController],
  providers: [
    JwtStrategy,
    CreateDepositHandler,
    CreateWithdrawalHandler,
    CreateTransferHandler,
    CompleteTransactionHandler,
    RejectTransactionHandler,
    GetTransactionsByAccountHandler,
    GetTransactionDetailHandler,
    { provide: TransactionRepository, useClass: TypeOrmTransactionRepository },
    { provide: AccountOwnershipRepository, useClass: TypeOrmAccountOwnershipRepository },
    { provide: ProcessedEventRepository, useClass: TypeOrmProcessedEventRepository },
    { provide: EventPublisher, useClass: KafkaEventPublisher },
    KafkaConsumerService,
  ],
})
export class TransaccionesModule {}
