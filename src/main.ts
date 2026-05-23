import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  app.use(
    helmet({
      contentSecurityPolicy: config.isProduction ? undefined : false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.disable('x-powered-by');

  const cors = config.cors;
  app.enableCors({
    origin: config.isProduction
      ? (origin, cb) => {
          if (!origin) {
            cb(null, true);
            return;
          }
          cb(null, cors.allowedOrigins.includes(origin));
        }
      : true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept', 'X-Requested-With'],
    credentials: cors.credentials,
  });

  app.setGlobalPrefix(config.api.prefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: config.api.version,
  });

  logger.log(`Swagger enabled: ${config.swagger.enabled}`);
  if (config.swagger.enabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(config.swagger.title)
      .setDescription(config.swagger.description)
      .setVersion(config.swagger.version)
      .addTag('Restaurants')
      .addTag('Users')
      .addTag('Follows')
      .addTag('Recommendations')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(config.swagger.path, app, document, {
      swaggerOptions: { persistAuthorization: true },
    });

    logger.log(
      `Swagger docs available at /${config.swagger.path}`,
    );
  }

  await app.listen(config.port);
  logger.log(
    `Restaurant Management API running on http://localhost:${config.port}/${config.api.prefix}/v${config.api.version}`,
  );
}

bootstrap();
