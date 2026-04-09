export interface KafkaEvent<T> {
  eventId: string;
  eventType: string;
  timestamp: string;
  correlationId: string;
  source: string;
  payload: T;
}
