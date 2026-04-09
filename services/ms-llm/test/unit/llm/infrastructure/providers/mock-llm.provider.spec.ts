import { MockLlmProvider } from '@/llm/infrastructure/providers/mock-llm.provider';

describe('MockLlmProvider', () => {
  let provider: MockLlmProvider;

  beforeEach(() => {
    provider = new MockLlmProvider();
  });

  describe('generateExplanation', () => {
    it('should return ok result for a deposit prompt', async () => {
      const prompt = 'Depósito de $100.00 en cuenta ABC123. Completada exitosamente.';
      const result = await provider.generateExplanation(prompt);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toContain('depósito');
        expect(result.value).toContain('100.00');
      }
    });

    it('should return ok result for a withdrawal prompt', async () => {
      const prompt = 'Retiro de $500.00 de cuenta XYZ789. Completada exitosamente.';
      const result = await provider.generateExplanation(prompt);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toContain('retiro');
        expect(result.value).toContain('500.00');
      }
    });

    it('should return ok result for a transfer prompt', async () => {
      const prompt = 'Transferencia de $250.00 desde cuenta ABC. Completada exitosamente.';
      const result = await provider.generateExplanation(prompt);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toContain('transferencia');
        expect(result.value).toContain('250.00');
      }
    });

    it('should return rejection explanation for rejected prompts', async () => {
      const prompt = 'Retiro de $500.00 de cuenta XYZ. Rechazada por fondos insuficientes.';
      const result = await provider.generateExplanation(prompt);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toContain('rechazada');
      }
    });

    it('should always return ok (mock never fails)', async () => {
      const result = await provider.generateExplanation('any prompt');
      expect(result.isOk()).toBe(true);
    });
  });

  describe('generateSummary', () => {
    it('should return ok result with summary text', async () => {
      const result = await provider.generateSummary('Resumen para cuenta 123');

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toContain('Resumen financiero');
        expect(result.value.length).toBeGreaterThan(0);
      }
    });

    it('should always return ok (mock never fails)', async () => {
      const result = await provider.generateSummary('any prompt');
      expect(result.isOk()).toBe(true);
    });
  });
});
