import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { type AllConfigs, ConfigModule } from './infrastructure/index.js';
import { createServer, createUsersService } from '@sorokchat-messenger/microservices';
import { ConsoleLogger } from '@nestjs/common';
import { DomainExceptionFilter } from './presentation/index.js';

const logger = new ConsoleLogger("Users gRPC", { colors: true });

async function bootstrap() {
  const context = await NestFactory.createApplicationContext(ConfigModule);
  const config = context.get<ConfigService<AllConfigs>>(ConfigService);
  const host = config.getOrThrow("grpc.host", { infer: true });
  const port = config.getOrThrow("grpc.port", { infer: true });
  await context.close();
  const url: string = `${host}:${port}`;
  const application = await createServer(AppModule, createUsersService(url));
  application.useLogger(logger);
  application.enableShutdownHooks();
  application.useGlobalFilters(new DomainExceptionFilter());
  logger.log("Starting...");
  await application.listen();
  logger.log(`Started on ${url}`)
}
bootstrap().catch(error => {
  logger.error("Failed to start: ", error instanceof Error ? error.stack : error);
  process.exit(1);
});
