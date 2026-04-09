import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { KafkaModule } from './shared/infrastructure/kafka/kafka.module';
import { ClientesModule } from './clientes/infrastructure/nestjs/clientes.module';

@Module({
  imports: [
    DatabaseModule,
    KafkaModule,
    ClientesModule,
  ],
})
export class AppModule {}
