import { Pool } from 'pg';
import { CoreConfig } from '../core/core.config';

export const databaseProviders = [
    {
        provide: 'PG_POOL',
        useFactory: async (coreConfig: CoreConfig) => {
            const databaseConfig = {
                host: coreConfig.postgresHost,
                port: coreConfig.postgresPort,
                user: coreConfig.postgresUser,
                password: coreConfig.postgresPassword,
                database: coreConfig.postgresDBName
            };
            const pool = new Pool(databaseConfig);
            await pool.connect();
            pool.on('error', (err) => {
                console.error('Unexpected PG client error', err);
                throw new Error(err.message); //throw 500 error
            });
            return pool;
        },
        inject: [CoreConfig]
    },
    {
        provide: 'REDIS_OPTIONS',
        useFactory: (coreConfig: CoreConfig) => ({
            host: coreConfig.redisHost,
            port: coreConfig.redisPort,
            password: coreConfig.redisPassword,
            db: coreConfig.redisDB
        }),
        inject: [CoreConfig]
    }
];
