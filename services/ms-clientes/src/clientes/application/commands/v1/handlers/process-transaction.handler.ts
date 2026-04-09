import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Result, ok, err } from 'neverthrow';
import { ProcessTransactionCommand } from '../process-transaction.command';
import { AccountRepository } from '../../../../domain/repositories/account.repository';
import { EventPublisher } from '../../../services/event-publisher';
import { AccountNotFoundError } from '../../../../domain/exceptions';

@CommandHandler(ProcessTransactionCommand)
export class ProcessTransactionHandler
  implements ICommandHandler<ProcessTransactionCommand>
{
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: ProcessTransactionCommand): Promise<Result<void, Error>> {
    switch (command.type) {
      case 'DEPOSIT':
        return this.handleDeposit(command);
      case 'WITHDRAWAL':
        return this.handleWithdrawal(command);
      case 'TRANSFER':
        return this.handleTransfer(command);
    }
  }

  private async handleDeposit(
    command: ProcessTransactionCommand,
  ): Promise<Result<void, Error>> {
    const accountResult = await this.accountRepository.findById(
      command.targetAccountId!,
    );
    if (accountResult.isErr()) return err(accountResult.error);

    const account = accountResult.value;
    if (!account) {
      const reason = `Target account not found: ${command.targetAccountId}`;
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason,
      });
      return err(new AccountNotFoundError(command.targetAccountId!));
    }

    const previousBalance = account.balance;
    const creditResult = account.credit(command.amount);
    if (creditResult.isErr()) {
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason: creditResult.error.message,
      });
      return err(creditResult.error);
    }

    const saveResult = await this.accountRepository.save(account);
    if (saveResult.isErr()) return err(saveResult.error);

    await this.eventPublisher.publishBalanceUpdated({
      accountId: account.id,
      previousBalance,
      newBalance: account.balance,
      transactionId: command.transactionId,
    });

    await this.eventPublisher.publishTransactionResult({
      transactionId: command.transactionId,
      success: true,
    });

    return ok(undefined);
  }

  private async handleWithdrawal(
    command: ProcessTransactionCommand,
  ): Promise<Result<void, Error>> {
    const accountResult = await this.accountRepository.findById(
      command.sourceAccountId!,
    );
    if (accountResult.isErr()) return err(accountResult.error);

    const account = accountResult.value;
    if (!account) {
      const reason = `Source account not found: ${command.sourceAccountId}`;
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason,
      });
      return err(new AccountNotFoundError(command.sourceAccountId!));
    }

    const previousBalance = account.balance;
    const debitResult = account.debit(command.amount);
    if (debitResult.isErr()) {
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason: debitResult.error.message,
      });
      return err(debitResult.error);
    }

    const saveResult = await this.accountRepository.save(account);
    if (saveResult.isErr()) return err(saveResult.error);

    await this.eventPublisher.publishBalanceUpdated({
      accountId: account.id,
      previousBalance,
      newBalance: account.balance,
      transactionId: command.transactionId,
    });

    await this.eventPublisher.publishTransactionResult({
      transactionId: command.transactionId,
      success: true,
    });

    return ok(undefined);
  }

  private async handleTransfer(
    command: ProcessTransactionCommand,
  ): Promise<Result<void, Error>> {
    const sourceResult = await this.accountRepository.findById(
      command.sourceAccountId!,
    );
    if (sourceResult.isErr()) return err(sourceResult.error);

    const source = sourceResult.value;
    if (!source) {
      const reason = `Source account not found: ${command.sourceAccountId}`;
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason,
      });
      return err(new AccountNotFoundError(command.sourceAccountId!));
    }

    const targetResult = await this.accountRepository.findById(
      command.targetAccountId!,
    );
    if (targetResult.isErr()) return err(targetResult.error);

    const target = targetResult.value;
    if (!target) {
      const reason = `Target account not found: ${command.targetAccountId}`;
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason,
      });
      return err(new AccountNotFoundError(command.targetAccountId!));
    }

    const sourcePrevBalance = source.balance;
    const debitResult = source.debit(command.amount);
    if (debitResult.isErr()) {
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason: debitResult.error.message,
      });
      return err(debitResult.error);
    }

    const targetPrevBalance = target.balance;
    const creditResult = target.credit(command.amount);
    if (creditResult.isErr()) {
      await this.eventPublisher.publishTransactionResult({
        transactionId: command.transactionId,
        success: false,
        reason: creditResult.error.message,
      });
      return err(creditResult.error);
    }

    const saveSourceResult = await this.accountRepository.save(source);
    if (saveSourceResult.isErr()) return err(saveSourceResult.error);

    const saveTargetResult = await this.accountRepository.save(target);
    if (saveTargetResult.isErr()) return err(saveTargetResult.error);

    await this.eventPublisher.publishBalanceUpdated({
      accountId: source.id,
      previousBalance: sourcePrevBalance,
      newBalance: source.balance,
      transactionId: command.transactionId,
    });

    await this.eventPublisher.publishBalanceUpdated({
      accountId: target.id,
      previousBalance: targetPrevBalance,
      newBalance: target.balance,
      transactionId: command.transactionId,
    });

    await this.eventPublisher.publishTransactionResult({
      transactionId: command.transactionId,
      success: true,
    });

    return ok(undefined);
  }
}
