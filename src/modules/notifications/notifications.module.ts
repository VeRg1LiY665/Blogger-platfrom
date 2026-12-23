import { Module } from '@nestjs/common';
import { MailerService, MailerTransportFactory } from '@nestjs-modules/mailer';
import { EmailService } from './email.service';
import { NotificationsConfig } from './config/notifications.config';

@Module({
    providers: [
        EmailService,
        NotificationsConfig,
        {
            // Регистрируем MailerService вручную вместо MailerModule.forRootAsync:
            // forRootAsync резолвит inject в контексте MailerCoreModule, куда NotificationsConfig
            // не виден (UnknownDependenciesException). Здесь factory живёт в контексте
            // NotificationsModule, поэтому inject: [NotificationsConfig] разрешается без ошибок.
            provide: MailerService,
            useFactory: (notificationsConfig: NotificationsConfig) => {
                const user = notificationsConfig.user;
                const password = notificationsConfig.password;

                const options = {
                    transport: {
                        host: notificationsConfig.host,
                        port: notificationsConfig.port,
                        secure: notificationsConfig.secure,
                        auth: user && password ? { user, pass: password } : undefined
                    },
                    defaults: {
                        from: notificationsConfig.from
                    }
                };

                // Второй параметр конструктора (MAILER_TRANSPORT_FACTORY) в рантайме помечен
                // @Optional(): при undefined MailerService сам создаёт MailerTransportFactory
                // из options. В .d.ts optional не объявлен — поэтому каст.
                return new MailerService(options, undefined as unknown as MailerTransportFactory);
            },
            inject: [NotificationsConfig]
        }
    ],
    exports: [EmailService]
})
export class NotificationsModule {}
