import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InternalServerErrorException } from '@nestjs/common';
import { GetFinancialSummaryQuery } from '../get-financial-summary.query';
import { LlmProvider } from '../../../../domain/contracts/llm-provider';
import { SummaryResponseDto } from '../../../../interfaces/http/v1/get-financial-summary/dto/summary-response.dto';

@QueryHandler(GetFinancialSummaryQuery)
export class GetFinancialSummaryHandler
  implements IQueryHandler<GetFinancialSummaryQuery>
{
  constructor(private readonly llmProvider: LlmProvider) {}

  async execute(query: GetFinancialSummaryQuery): Promise<SummaryResponseDto> {
    const prompt = `Genera un resumen financiero para la cuenta ${query.accountId}. ` +
      `Incluye un análisis general de los movimientos y recomendaciones.`;

    const result = await this.llmProvider.generateSummary(prompt);

    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to generate financial summary');
    }

    return {
      accountId: query.accountId,
      summary: result.value,
      generatedAt: new Date(),
    };
  }
}
