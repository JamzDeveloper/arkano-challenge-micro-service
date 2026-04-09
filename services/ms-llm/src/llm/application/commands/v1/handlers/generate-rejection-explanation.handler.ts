import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { GenerateRejectionExplanationCommand } from '../generate-rejection-explanation.command';
import { LlmProvider } from '../../../../domain/contracts/llm-provider';
import { ExplanationRepository } from '../../../../domain/repositories/explanation.repository';
import { Explanation } from '../../../../domain/entities/explanation.entity';

@CommandHandler(GenerateRejectionExplanationCommand)
export class GenerateRejectionExplanationHandler
  implements ICommandHandler<GenerateRejectionExplanationCommand>
{
  private readonly logger = new Logger(GenerateRejectionExplanationHandler.name);

  constructor(
    private readonly llmProvider: LlmProvider,
    private readonly explanationRepository: ExplanationRepository,
  ) {}

  async execute(command: GenerateRejectionExplanationCommand): Promise<void> {
    const typeLabel = this.getTypeLabel(command.type);

    const prompt = `Genera una explicación en lenguaje natural para la siguiente transacción rechazada: ` +
      `${typeLabel} de $${command.amount.toFixed(2)}. ` +
      `Tipo: ${command.type}. La operación fue rechazada. Razón: ${command.reason}.`;

    const result = await this.llmProvider.generateExplanation(prompt);

    if (result.isErr()) {
      this.logger.error(`Failed to generate rejection explanation: ${result.error.message}`);
      throw new InternalServerErrorException('Failed to generate rejection explanation');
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
      this.logger.error(`Failed to save rejection explanation: ${saveResult.error.message}`);
      throw new InternalServerErrorException('Failed to save rejection explanation');
    }

    this.logger.log(`Rejection explanation generated for transaction ${command.transactionId}`);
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
