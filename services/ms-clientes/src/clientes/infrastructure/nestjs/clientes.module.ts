import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ClientOrmEntity, AccountOrmEntity, ProcessedEventOrmEntity } from '../persistence';
import { ClientRepository } from '../../domain/repositories/client.repository';
import { AccountRepository } from '../../domain/repositories/account.repository';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';
import { TypeOrmClientRepository, TypeOrmAccountRepository, TypeOrmProcessedEventRepository } from '../repositories';
import { AuthService } from '../../application/services/auth.service';
import { EventPublisher } from '../../application/services/event-publisher';
import { KafkaEventPublisher } from '../kafka/kafka-event-publisher';
import { KafkaConsumerService } from '../kafka/kafka-consumer.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { RegisterClientHandler, CreateAccountHandler, ProcessTransactionHandler, LoginHandler } from '../../application/commands/v1/handlers';
import { GetAccountsHandler, GetAccountDetailHandler } from '../../application/queries/v1/handlers';
import { RegisterController, LoginController, CreateAccountController, GetAccountsController, GetAccountDetailController } from '../../interfaces/http/v1';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([ClientOrmEntity, AccountOrmEntity, ProcessedEventOrmEntity]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 's3cr3t_k3y_4rk4n0_b4nk1ng_pl4tf0rm_2026',
      signOptions: { expiresIn: parseInt(process.env.JWT_EXPIRATION || '3600', 10) },
    }),
    PassportModule,
  ],
  controllers: [RegisterController, LoginController, CreateAccountController, GetAccountsController, GetAccountDetailController],
  providers: [
    AuthService,
    JwtStrategy,
    RegisterClientHandler,
    CreateAccountHandler,
    ProcessTransactionHandler,
    LoginHandler,
    GetAccountsHandler,
    GetAccountDetailHandler,
    { provide: ClientRepository, useClass: TypeOrmClientRepository },
    { provide: AccountRepository, useClass: TypeOrmAccountRepository },
    { provide: ProcessedEventRepository, useClass: TypeOrmProcessedEventRepository },
    { provide: EventPublisher, useClass: KafkaEventPublisher },
    KafkaConsumerService,
  ],
})
export class ClientesModule {}
