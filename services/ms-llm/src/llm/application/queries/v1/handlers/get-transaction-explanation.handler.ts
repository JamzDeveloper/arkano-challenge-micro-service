import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { GetTransactionExplanationQuery } from '../get-transaction-explanation.query';
import { ExplanationRepository } from '../../../../domain/repositories/explanation.repository';
import { ExplanationResponseDto } from '../../../../interfaces/http/v1/get-transaction-explanation/dto/explanation-response.dto';

@QueryHandler(GetTransactionExplanationQuery)
export class GetTransactionExplanationHandler
  implements IQueryHandler<GetTransactionExplanationQuery>
{
  constructor(private readonly explanationRepository: ExplanationRepository) {}

  async execute(query: GetTransactionExplanationQuery): Promise<ExplanationResponseDto> {
    const result = await this.explanationRepository.findByTransactionId(query.transactionId);

    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to retrieve explanation');
    }

    const explanation = result.value;
    if (!explanation) {
      throw new NotFoundException(`Explanation for transaction ${query.transactionId} not found`);
    }

    return {
      id: explanation.id,
      transactionId: explanation.transactionId,
      transactionType: explanation.transactionType,
      explanationText: explanation.explanationText,
      eventType: explanation.eventType,
      createdAt: explanation.createdAt,
    };
  }
}
