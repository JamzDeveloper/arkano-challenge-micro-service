import { Injectable, Logger } from '@nestjs/common';
import { Result, ok } from 'neverthrow';
import { LlmProvider } from '../../domain/contracts/llm-provider';

@Injectable()
export class MockLlmProvider extends LlmProvider {
  private readonly logger = new Logger(MockLlmProvider.name);

  async generateExplanation(prompt: string): Promise<Result<string, Error>> {
    this.logger.debug(`[MockLlm] Generating explanation for prompt: ${prompt.substring(0, 80)}...`);

    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes('rechazad') || lowerPrompt.includes('rejected')) {
      return ok(this.buildRejectionExplanation(prompt));
    }

    return ok(this.buildCompletedExplanation(prompt));
  }

  async generateSummary(prompt: string): Promise<Result<string, Error>> {
    this.logger.debug(`[MockLlm] Generating summary for prompt: ${prompt.substring(0, 80)}...`);

    return ok(
      'Resumen financiero: Su cuenta presenta un historial de transacciones variado que incluye depósitos, retiros y transferencias. ' +
      'Le recomendamos mantener un seguimiento regular de sus movimientos para una mejor gestión de sus finanzas personales.',
    );
  }

  private buildCompletedExplanation(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();

    const amountMatch = prompt.match(/\$?([\d,.]+)/);
    const amount = amountMatch ? amountMatch[1] : '0.00';

    const accountMatch = prompt.match(/cuenta\s+(\w+)/i);
    const account = accountMatch ? accountMatch[1] : 'XXXX';

    if (lowerPrompt.includes('depósito') || lowerPrompt.includes('deposit')) {
      return `Se realizó un depósito de $${amount} en la cuenta ${account}. La operación fue completada exitosamente.`;
    }

    if (lowerPrompt.includes('retiro') || lowerPrompt.includes('withdrawal')) {
      return `Se realizó un retiro de $${amount} de la cuenta ${account}. La operación fue completada exitosamente.`;
    }

    if (lowerPrompt.includes('transferencia') || lowerPrompt.includes('transfer')) {
      return `Se realizó una transferencia de $${amount} desde la cuenta ${account}. La operación fue completada exitosamente.`;
    }

    return `Se procesó una operación de $${amount} en la cuenta ${account}. La operación fue completada exitosamente.`;
  }

  private buildRejectionExplanation(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();

    const amountMatch = prompt.match(/\$?([\d,.]+)/);
    const amount = amountMatch ? amountMatch[1] : '0.00';

    const accountMatch = prompt.match(/cuenta\s+(\w+)/i);
    const account = accountMatch ? accountMatch[1] : 'XXXX';

    if (lowerPrompt.includes('retiro') || lowerPrompt.includes('withdrawal')) {
      return `Se intentó un retiro de $${amount} de la cuenta ${account}. La operación fue rechazada por fondos insuficientes.`;
    }

    if (lowerPrompt.includes('transferencia') || lowerPrompt.includes('transfer')) {
      return `Se intentó una transferencia de $${amount} desde la cuenta ${account}. La operación fue rechazada.`;
    }

    return `Se intentó una operación de $${amount} en la cuenta ${account}. La operación fue rechazada.`;
  }
}
