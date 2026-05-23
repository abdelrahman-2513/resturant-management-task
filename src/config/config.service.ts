import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  private _api: ReturnType<ConfigService['getApiConfig']> | null = null;
  private _swagger: ReturnType<ConfigService['getSwaggerConfig']> | null = null;
  private _mongodb: ReturnType<ConfigService['getMongoDbConfig']> | null = null;
  private _cors: ReturnType<ConfigService['getCorsConfig']> | null = null;

  constructor(private readonly configService: NestConfigService) {}

  get port(): number {
    return this.configService.get<number>('PORT', 3000);
  }

  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development');
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  get api() {
    if (!this._api) {
      this._api = this.getApiConfig();
    }
    return this._api;
  }

  get swagger() {
    if (!this._swagger) {
      this._swagger = this.getSwaggerConfig();
    }
    return this._swagger;
  }

  get mongodb() {
    if (!this._mongodb) {
      this._mongodb = this.getMongoDbConfig();
    }
    return this._mongodb;
  }

  get cors() {
    if (!this._cors) {
      this._cors = this.getCorsConfig();
    }
    return this._cors;
  }

  private getApiConfig() {
    const version = this.configService.get<string>('API_VERSION', 'v1');
    return {
      version: version.startsWith('v') ? version.substring(1) : version,
      prefix: this.configService.get<string>('API_PREFIX', 'api'),
    };
  }

  private getSwaggerConfig() {
    const enabledEnv = this.configService.get<string>('SWAGGER_ENABLED');
    const enabled = !this.isProduction || enabledEnv === 'true';
    return {
      title: this.configService.get<string>('SWAGGER_TITLE', 'Restaurant Management API'),
      description: this.configService.get<string>(
        'SWAGGER_DESCRIPTION',
        'APIs for restaurants, users, follows and recommendations.',
      ),
      version: this.configService.get<string>('SWAGGER_VERSION', '1.0'),
      path: this.configService.get<string>('SWAGGER_PATH', 'api-docs'),
      enabled,
    };
  }

  private getMongoDbConfig() {
    return {
      uri: this.configService.get<string>(
        'MONGODB_URI',
        'mongodb://localhost:27017/restaurant_management',
      ),
    };
  }

  private getCorsConfig() {
    const raw = this.configService.get<string>('CORS_ALLOWED_ORIGINS', '');
    const allowedOrigins = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const credentials =
      this.configService.get<string>('CORS_CREDENTIALS', 'true') !== 'false';
    return { allowedOrigins, credentials };
  }
}
