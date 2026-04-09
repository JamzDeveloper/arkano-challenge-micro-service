import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { RegisterClientCommand } from '../register-client.command';
import { AuthService } from '../../../services/auth.service';
import { EventPublisher } from '../../../services/event-publisher';
import { DuplicateEmailError, DuplicateDocumentError } from '../../../../domain/exceptions';
import { RegisterResponseDto } from '../../../../interfaces/http/v1/register/dto/register-response.dto';

@CommandHandler(RegisterClientCommand)
export class RegisterClientHandler implements ICommandHandler<RegisterClientCommand> {
  constructor(
    private readonly authService: AuthService,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: RegisterClientCommand): Promise<RegisterResponseDto> {
    const result = await this.authService.register({
      name: command.name,
      email: command.email,
      documentId: command.documentId,
      password: command.password,
    });

    if (result.isErr()) {
      const error = result.error;
      if (error instanceof DuplicateEmailError || error instanceof DuplicateDocumentError) {
        throw new ConflictException(error.message);
      }
      throw new InternalServerErrorException('Registration failed');
    }

    const client = result.value;

    await this.eventPublisher.publishClientCreated({
      clientId: client.id,
      name: client.name,
      email: client.email,
    });

    return {
      id: client.id,
      name: client.name,
      email: client.email,
      documentId: client.documentId,
      createdAt: client.createdAt,
    };
  }
}
