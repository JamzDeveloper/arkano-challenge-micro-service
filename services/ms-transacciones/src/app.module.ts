import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { KafkaModule } from './shared/infrastructure/kafka/kafka.module';
import { TransaccionesModule } from './transacciones/infrastructure/nestjs/transacciones.module';

@Module({
  imports: [
    DatabaseModule,
    KafkaModule,
    TransaccionesModule,
  ],
})
export class AppModule {}
