import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreConfig } from '../core/core.config';
import { databaseProviders } from './database.providers';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            useFactory: (coreConfig: CoreConfig) => ({
                type: 'postgres',
                host: coreConfig.postgresHost,
                port: coreConfig.postgresPort,
                username: coreConfig.postgresUser,
                password: coreConfig.postgresPassword,
                database: coreConfig.postgresDBName,
                autoLoadEntities: true,
                synchronize: true, // false in production
                extra: {
                    max: 20,
                    idleTimeoutMillis: 30000,
                    connectionTimeoutMillis: 2000,
                    keepAlive: true,
                    keepAliveInitialDelayMillis: 10000
                }
            }),
            inject: [CoreConfig]
        })
    ],
    providers: [...databaseProviders],
    exports: [...databaseProviders]
})
export class DatabaseModule {}
