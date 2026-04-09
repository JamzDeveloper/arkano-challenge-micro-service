import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientOrmEntity } from '../../../clientes/infrastructure/persistence/client.orm-entity';
import { AccountOrmEntity } from '../../../clientes/infrastructure/persistence/account.orm-entity';
import { ProcessedEventOrmEntity } from '../../../clientes/infrastructure/persistence/processed-event.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.MS_CLIENTES_DB_HOST || 'localhost',
      port: parseInt(process.env.MS_CLIENTES_DB_PORT || '5433', 10),
      database: process.env.MS_CLIENTES_DB_NAME || 'db_clientes',
      username: process.env.MS_CLIENTES_DB_USER || 'postgres',
      password: process.env.MS_CLIENTES_DB_PASSWORD || 'postgres',
      entities: [ClientOrmEntity, AccountOrmEntity, ProcessedEventOrmEntity],
      synchronize: process.env.TYPEORM_SYNCHRONIZE === 'true',
    }),
  ],
})
export class DatabaseModule {}
