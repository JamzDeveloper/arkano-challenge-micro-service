import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionOrmEntity } from '../../../transacciones/infrastructure/persistence/transaction.orm-entity';
import { AccountOwnershipOrmEntity } from '../../../transacciones/infrastructure/persistence/account-ownership.orm-entity';
import { ProcessedEventOrmEntity } from '../../../transacciones/infrastructure/persistence/processed-event.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.MS_TRANSACCIONES_DB_HOST || 'localhost',
      port: parseInt(process.env.MS_TRANSACCIONES_DB_PORT || '5434', 10),
      database: process.env.MS_TRANSACCIONES_DB_NAME || 'db_transacciones',
      username: process.env.MS_TRANSACCIONES_DB_USER || 'postgres',
      password: process.env.MS_TRANSACCIONES_DB_PASSWORD || 'postgres',
      entities: [TransactionOrmEntity, AccountOwnershipOrmEntity, ProcessedEventOrmEntity],
      synchronize: process.env.TYPEORM_SYNCHRONIZE === 'true',
    }),
  ],
})
export class DatabaseModule {}
