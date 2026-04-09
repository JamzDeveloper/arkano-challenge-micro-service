import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExplanationOrmEntity } from '../../../llm/infrastructure/persistence/explanation.orm-entity';
import { ProcessedEventOrmEntity } from '../../../llm/infrastructure/persistence/processed-event.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.MS_LLM_DB_HOST || 'localhost',
      port: parseInt(process.env.MS_LLM_DB_PORT || '5435', 10),
      database: process.env.MS_LLM_DB_NAME || 'db_llm',
      username: process.env.MS_LLM_DB_USER || 'postgres',
      password: process.env.MS_LLM_DB_PASSWORD || 'postgres',
      entities: [ExplanationOrmEntity, ProcessedEventOrmEntity],
      synchronize: process.env.TYPEORM_SYNCHRONIZE === 'true',
    }),
  ],
})
export class DatabaseModule {}
