import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { LoginCommand } from '../login.command';
import { AuthService } from '../../../services/auth.service';
import { InvalidCredentialsError } from '../../../../domain/exceptions';
import { LoginResponseDto } from '../../../../interfaces/http/v1/login/dto/login-response.dto';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(private readonly authService: AuthService) {}

  async execute(command: LoginCommand): Promise<LoginResponseDto> {
    const result = await this.authService.login({
      email: command.email,
      password: command.password,
    });

    if (result.isErr()) {
      const error = result.error;
      if (error instanceof InvalidCredentialsError) {
        throw new UnauthorizedException(error.message);
      }
      throw new InternalServerErrorException('Login failed');
    }

    return { accessToken: result.value.accessToken };
  }
}
