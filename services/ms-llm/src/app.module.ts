import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { KafkaModule } from './shared/infrastructure/kafka/kafka.module';
import { LlmModule } from './llm/infrastructure/nestjs/llm.module';

@Module({
  imports: [
    DatabaseModule,
    KafkaModule,
    LlmModule,
  ],
})
export class AppModule {}
