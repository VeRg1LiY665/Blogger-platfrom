import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DatabaseModule } from '../../database/database.modules';

@Module({
    imports: [
        DatabaseModule,
        BullModule.forRootAsync({
            imports: [DatabaseModule],
            useFactory: (redisOptions: any) => ({
                connection: redisOptions,
                prefix: 'bull:'
            }),
            inject: ['REDIS_OPTIONS']
        })
    ]
})
export class BullmqModule {}
