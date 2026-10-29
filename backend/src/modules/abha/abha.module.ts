import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AbhaController } from './abha.controller.js';
import { AbhaService } from './abha.service.js';
import { ABDM_CLIENT } from './interfaces/abdm-client.interface.js';
import { AbdmClientService } from './services/abdm-client.service.js';
import { AbdmClientMockService } from './services/abdm-client.mock.js';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [AbhaController],
  providers: [
    AbhaService,
    AbdmClientService,
    AbdmClientMockService,
    {
      provide: ABDM_CLIENT,
      useFactory: (
        config: ConfigService,
        realService: AbdmClientService,
        mockService: AbdmClientMockService,
      ) => {
        // Switch between mock and live sandbox based on environment config
        const isMockEnabled =
          config.get<string>('ABDM_MOCK_ENABLED', 'true').toLowerCase() ===
            'true' || !config.get<string>('ABDM_CLIENT_ID');
        return isMockEnabled ? mockService : realService;
      },
      inject: [ConfigService, AbdmClientService, AbdmClientMockService],
    },
  ],
  exports: [AbhaService],
})
export class AbhaModule {}
