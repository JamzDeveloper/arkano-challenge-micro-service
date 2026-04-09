import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { GenerateTransactionExplanationCommand } from '../generate-transaction-explanation.command';
import { LlmProvider } from '../../../../domain/contracts/llm-provider';
import { ExplanationRepository } from '../../../../domain/repositories/explanation.repository';
import { Explanation } from '../../../../domain/entities/explanation.entity';

@CommandHandler(GenerateTransactionExplanationCommand)
export class GenerateTransactionExplanationHandler
  implements ICommandHandler<GenerateTransactionExplanationCommand>
{
  private readonly logger = new Logger(GenerateTransactionExplanationHandler.name);

  constructor(
    private readonly llmProvider: LlmProvider,
    private readonly explanationRepository: ExplanationRepository,
  ) {}

  async execute(command: GenerateTransactionExplanationCommand): Promise<void> {
    const typeLabel = this.getTypeLabel(command.type);
    const accountInfo = command.targetAccountId
      ? `cuenta ${command.targetAccountId}`
      : `cuenta ${command.sourceAccountId}`;

    const prompt = `Genera una explicación en lenguaje natural para la siguiente transacción completada: ` +
      `${typeLabel} de $${command.amount.toFixed(2)} en ${accountInfo}. ` +
      `Tipo: ${command.type}. La operación fue completada exitosamente.`;

    const result = await this.llmProvider.generateExplanation(prompt);

    if (result.isErr()) {
      this.logger.error(`Failed to generate explanation: ${result.error.message}`);
      throw new InternalServerErrorException('Failed to generate explanation');
    }

    const explanation = new Explanation({
      id: uuidv4(),
      transactionId: command.transactionId,
      transactionType: command.type,
      explanationText: result.value,
      eventType: command.eventType,
      createdAt: new Date(),
    });

    const saveResult = await this.explanationRepository.save(explanation);
    if (saveResult.isErr()) {
      this.logger.error(`Failed to save explanation: ${saveResult.error.message}`);
      throw new InternalServerErrorException('Failed to save explanation');
    }

    this.logger.log(`Explanation generated for transaction ${command.transactionId}`);
  }

  private getTypeLabel(type: string): string {
    switch (type) {
      case 'DEPOSIT': return 'Depósito';
      case 'WITHDRAWAL': return 'Retiro';
      case 'TRANSFER': return 'Transferencia';
      default: return type;
    }
  }
}
