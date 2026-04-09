export type ExplanationEventType = 'COMPLETED' | 'REJECTED';

export interface ExplanationProps {
  id: string;
  transactionId: string;
  transactionType: string;
  explanationText: string;
  eventType: ExplanationEventType;
  createdAt: Date;
}

export class Explanation {
  readonly id: string;
  readonly transactionId: string;
  readonly transactionType: string;
  readonly explanationText: string;
  readonly eventType: ExplanationEventType;
  readonly createdAt: Date;

  constructor(props: ExplanationProps) {
    this.id = props.id;
    this.transactionId = props.transactionId;
    this.transactionType = props.transactionType;
    this.explanationText = props.explanationText;
    this.eventType = props.eventType;
    this.createdAt = props.createdAt;
  }
}
