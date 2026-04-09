import { Explanation } from '@/llm/domain/entities/explanation.entity';

describe('Explanation Entity', () => {
  it('should create an explanation with all properties', () => {
    const props = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      transactionId: '223e4567-e89b-12d3-a456-426614174000',
      transactionType: 'DEPOSIT',
      explanationText: 'Se realizó un depósito de $100.00',
      eventType: 'COMPLETED' as const,
      createdAt: new Date('2024-01-01'),
    };

    const explanation = new Explanation(props);

    expect(explanation.id).toBe(props.id);
    expect(explanation.transactionId).toBe(props.transactionId);
    expect(explanation.transactionType).toBe(props.transactionType);
    expect(explanation.explanationText).toBe(props.explanationText);
    expect(explanation.eventType).toBe(props.eventType);
    expect(explanation.createdAt).toBe(props.createdAt);
  });

  it('should create an explanation with REJECTED event type', () => {
    const explanation = new Explanation({
      id: '123',
      transactionId: '456',
      transactionType: 'WITHDRAWAL',
      explanationText: 'Operación rechazada',
      eventType: 'REJECTED',
      createdAt: new Date(),
    });

    expect(explanation.eventType).toBe('REJECTED');
  });
});
