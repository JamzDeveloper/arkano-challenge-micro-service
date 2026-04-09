import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ExplanationOrmEntity, ProcessedEventOrmEntity } from '../persistence';
import { ExplanationRepository } from '../../domain/repositories/explanation.repository';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';
import { LlmProvider } from '../../domain/contracts/llm-provider';
import { TypeOrmExplanationRepository, TypeOrmProcessedEventRepository } from '../repositories';
import { MockLlmProvider } from '../providers/mock-llm.provider';
import { JwtStrategy } from '../auth/jwt.strategy';
import { GenerateTransactionExplanationHandler, GenerateRejectionExplanationHandler } from '../../application/commands/v1/handlers';
import { GetTransactionExplanationHandler, GetFinancialSummaryHandler } from '../../application/queries/v1/handlers';
import { GetTransactionExplanationController, GetFinancialSummaryController } from '../../interfaces/http/v1';
import { KafkaConsumerService } from '../kafka/kafka-consumer.service';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([ExplanationOrmEntity, ProcessedEventOrmEntity]),
    JwtModule.register({ secret: process.env.JWT_SECRET || 's3cr3t_k3y_4rk4n0_b4nk1ng_pl4tf0rm_2026' }),
    PassportModule,
  ],
  controllers: [GetTransactionExplanationController, GetFinancialSummaryController],
  providers: [
    JwtStrategy,
    GenerateTransactionExplanationHandler,
    GenerateRejectionExplanationHandler,
    GetTransactionExplanationHandler,
    GetFinancialSummaryHandler,
    { provide: ExplanationRepository, useClass: TypeOrmExplanationRepository },
    { provide: ProcessedEventRepository, useClass: TypeOrmProcessedEventRepository },
    { provide: LlmProvider, useClass: MockLlmProvider },
    KafkaConsumerService,
  ],
})
export class LlmModule {}
