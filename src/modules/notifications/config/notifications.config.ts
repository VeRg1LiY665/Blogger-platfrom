import { Injectable } from '@nestjs/common';
import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ConfigService } from '@nestjs/config';
import { configValidationUtility } from '../../../setup/config-validation.utility';

@Injectable()
export class NotificationsConfig {
    @IsNotEmpty({
        message: 'Set Env variable MAIL_HOST'
    })
    host: string;

    @IsNotEmpty({
        message: 'Set Env variable MAIL_PORT'
    })
    port: number;

    @IsBoolean({
        message: 'Set Env variable MAIL_SECURE, available values: true, false'
    })
    secure: boolean;

    // MailHog (docker-compose) не требует авторизации, поэтому user/password необязательны —
    // при пустых значениях mailer просто не передаёт auth (см. notifications.module.ts)
    user: string;

    password: string;

    @IsNotEmpty({
        message: 'Set Env variable MAIL_FROM'
    })
    from: string;

    constructor(private configService: ConfigService<any, true>) {
        // Initialize properties in the constructor
        this.host = this.configService.get<string>('MAIL_HOST');
        this.port = +this.configService.get('MAIL_PORT');
        this.secure = configValidationUtility.convertToBoolean(this.configService.get('MAIL_SECURE')) as boolean;
        this.user = this.configService.get<string>('MAIL_USER');
        this.password = this.configService.get<string>('MAIL_PASSWORD');
        this.from = this.configService.get<string>('MAIL_FROM');

        //then validate props
        configValidationUtility.validateConfig(this);
    }
}
