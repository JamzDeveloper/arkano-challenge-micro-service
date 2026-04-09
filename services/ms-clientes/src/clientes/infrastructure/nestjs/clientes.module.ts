import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Persistence (ORM entities)
import {
  ClientOrmEntity,
  AccountOrmEntity,
  ProcessedEventOrmEntity,
} from '../persistence';

// Domain repositories (abstract)
import { ClientRepository } from '../../domain/repositories/client.repository';
import { AccountRepository } from '../../domain/repositories/account.repository';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';

// Infrastructure repositories (concrete)
import {
  TypeOrmClientRepository,
  TypeOrmAccountRepository,
  TypeOrmProcessedEventRepository,
} from '../repositories';

// Application services
import { AuthService } from '../../application/services/auth.service';
import { EventPublisher } from '../../application/services/event-publisher';
import { NoOpEventPublisher } from '../../application/services/noop-event-publisher';

// Auth infrastructure
import { JwtStrategy } from '../auth/jwt.strategy';

// Command handlers
import {
  RegisterClientHandler,
  CreateAccountHandler,
  ProcessTransactionHandler,
  LoginHandler,
} from '../../application/commands/v1/handlers';

// Query handlers
import {
  GetAccountsHandler,
  GetAccountDetailHandler,
} from '../../application/queries/v1/handlers';

// HTTP controllers
import {
  RegisterController,
  LoginController,
  CreateAccountController,
  GetAccountsController,
  GetAccountDetailController,
} from '../../interfaces/http/v1';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      ClientOrmEntity,
      AccountOrmEntity,
      ProcessedEventOrmEntity,
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default-secret',
      signOptions: {
        expiresIn: parseInt(process.env.JWT_EXPIRATION || '3600', 10),
      },
    }),
    PassportModule,
  ],
  controllers: [
    RegisterController,
    LoginController,
    CreateAccountController,
    GetAccountsController,
    GetAccountDetailController,
  ],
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
    { provide: EventPublisher, useClass: NoOpEventPublisher },
  ],
})
export class ClientesModule {}
