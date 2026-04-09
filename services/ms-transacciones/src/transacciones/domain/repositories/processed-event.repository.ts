import { Result } from 'neverthrow';

export abstract class ProcessedEventRepository {
  abstract exists(eventId: string): Promise<Result<boolean, Error>>;
  abstract save(eventId: string, eventType: string): Promise<Result<void, Error>>;
}
