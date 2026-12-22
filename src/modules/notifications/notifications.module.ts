import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

@Module({
    imports: [
        MailerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const user = configService.get<string>('MAIL_USER');
                const password = configService.get<string>('MAIL_PASSWORD');

                return {
                    transport: {
                        host: configService.get<string>('MAIL_HOST'),
                        port: Number(configService.get('MAIL_PORT')),
                        secure: configService.get('MAIL_SECURE') === 'true',
                        auth: user && password ? { user, pass: password } : undefined
                    },
                    defaults: {
                        from: configService.get<string>('MAIL_FROM')
                    }
                };
            }
        })
    ],
    providers: [EmailService],
    exports: [EmailService]
})
export class NotificationsModule {}
