import { Module } from '@nestjs/common';
import { UsersController } from './api/users.controller';
import { PassportModule } from '@nestjs/passport';
import { LocalStrategy } from './guards/local/local.strategy';
import { JwtStrategy } from './guards/bearer/jwt.strategy';
import { NotificationsModule } from '../notifications/notifications.module';
import { CryptoService } from './application/crypto.service';
import { AuthService } from './application/auth.service';
import { JwtModule, /*JwtModule,*/ JwtService } from '@nestjs/jwt';
import { AuthController } from './api/auth.controller';
import { AuthQueryRepository } from './infrastructure/auth.query-repository';
import { CreateUserUseCase } from './application/usecases/admins/create-user.usecase';
import { UsersFactory } from './application/factories/users.factory';
import { DeleteUserUseCase } from './application/usecases/admins/delete-user.usecase';
import { RegisterUserUseCase } from './application/usecases/users/register-user.usecase';
import { GetUserByIdQueryHandler } from './application/queries/get-user-by-id.query';
import { LoginUserUseCase } from './application/usecases/login-user.usecase';
import { ConfirmRegistrationUserUseCase } from './application/usecases/users/confirm-registration-user.usecase';
import { EmailResendingUserUseCase } from './application/usecases/users/email-resending-user.usecase';
import { PasswordRecoveryUserUseCase } from './application/usecases/users/password-recovery-user.usecase';
import { NewPasswordUserUseCase } from './application/usecases/users/new-password-user.usecase';
import { GetAllUsersQueryHandler } from './application/queries/get-all-users.query';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { GetDeviceInfoInterceptor } from './interceptors/get-device-info.interceptor';
import { RefreshTokenUserUseCase } from './application/usecases/refresh-token-user.usecase';
import { RefreshStrategy } from './guards/bearer/refresh.strategy';
import { GetAllDevicesQueryHandler } from './application/queries/get-devices-for-user.usecase';
import { SecurityDevicesController } from './api/security-devices.controller';
import { DeleteAllDevicesUseCase } from './application/usecases/security-devices/delete-all-except-current-device.usecase';
import { DeleteDeviceUseCase } from './application/usecases/security-devices/delete-device.usecase';
import { IatFactory } from './application/factories/Iat.factory';
import { LogoutUserUseCase } from './application/usecases/logout-user.usecase';
import {
    ACCESS_TOKEN_STRATEGY_INJECT_TOKEN,
    REFRESH_TOKEN_STRATEGY_INJECT_TOKEN
} from './constants/auth-tokens.inject-constants';
import { UserAccountsConfig } from './config/user-accounts.config';
import { UsersSqlQueryRepository } from './infrastructure/users.sql.query-repository';
import { UsersSqlRepository } from './infrastructure/users-sql.repository';
import { DatabaseModule } from '../../database/database.modules';
import { SecurityDevicesSqlRepository } from './infrastructure/security-devices.sql.repository';
import { SecurityDevicesSqlQueryRepository } from './infrastructure/security-devices.sql.query-repository';
import { UsersExtSqlQRepository } from './infrastructure/external-query/users.external-sql-query-repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './domain/user.entity';
import { EmailConfirmation } from './domain/emailConfirmation.schema';
import { PasswordRecovery } from './domain/passwordRecovery.schema';
import { SecurityDevice } from './domain/device.entity';
import { BasicAuthGuard } from './guards/basic/basic-auth.guard';
import { JwtAuthGuard } from './guards/bearer/jwt-auth.guard';
import { JwtOptionalAuthGuard } from './guards/bearer/jwt-optional-auth.guard';
import { RefreshGuard } from './guards/bearer/refresh.guard';
import { LocalAuthGuard } from './guards/local/local-auth.guard';

const commandHandlers = [
    DeleteUserUseCase,
    CreateUserUseCase,
    RegisterUserUseCase,
    LoginUserUseCase,
    LogoutUserUseCase,
    ConfirmRegistrationUserUseCase,
    EmailResendingUserUseCase,
    PasswordRecoveryUserUseCase,
    NewPasswordUserUseCase,
    RefreshTokenUserUseCase,
    DeleteDeviceUseCase,
    DeleteAllDevicesUseCase
];
const queryHandlers = [GetUserByIdQueryHandler, GetAllUsersQueryHandler, GetAllDevicesQueryHandler];
@Module({
    imports: [
        JwtModule,
        DatabaseModule,
        NotificationsModule,
        PassportModule,
        TypeOrmModule.forFeature([User, EmailConfirmation, PasswordRecovery, SecurityDevice])
    ],
    controllers: [UsersController, AuthController, SecurityDevicesController],
    providers: [
        {
            provide: APP_INTERCEPTOR,
            useClass: GetDeviceInfoInterceptor
        },
        UsersSqlRepository,
        UsersSqlQueryRepository,
        UsersExtSqlQRepository,
        CryptoService,
        AuthService,
        AuthQueryRepository,
        {
            provide: ACCESS_TOKEN_STRATEGY_INJECT_TOKEN,
            useFactory: (userAccountConfig: UserAccountsConfig): JwtService => {
                return new JwtService({
                    secret: userAccountConfig.accessTokenSecret,
                    signOptions: { expiresIn: userAccountConfig.accessTokenExpireIn }
                });
            },
            inject: [UserAccountsConfig]
        },
        {
            provide: REFRESH_TOKEN_STRATEGY_INJECT_TOKEN,
            useFactory: (userAccountConfig: UserAccountsConfig): JwtService => {
                return new JwtService({
                    secret: userAccountConfig.refreshTokenSecret,
                    signOptions: { expiresIn: userAccountConfig.refreshTokenExpireIn }
                });
            },
            inject: [UserAccountsConfig]
        },
        LocalStrategy,
        JwtStrategy,
        RefreshStrategy,
        LocalAuthGuard,
        JwtAuthGuard,
        JwtOptionalAuthGuard,
        RefreshGuard,
        BasicAuthGuard,
        ...commandHandlers, //не забывать регстрировать команды
        ...queryHandlers,
        UsersFactory, //не забывать регистрировать фабрики
        IatFactory,
        SecurityDevicesSqlRepository,
        SecurityDevicesSqlQueryRepository,
        UserAccountsConfig
    ],
    exports: [
        UsersExtSqlQRepository,
        UserAccountsConfig,
        BasicAuthGuard,
        JwtAuthGuard,
        JwtOptionalAuthGuard,
        RefreshGuard,
        LocalAuthGuard
    ]
})
export class UsersAccountsModule {}
