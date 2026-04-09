import { Module } from '@nestjs/common';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { ClientesModule } from './clientes/infrastructure/nestjs/clientes.module';

@Module({
  imports: [
    DatabaseModule,
    ClientesModule,
  ],
})
export class AppModule {}
