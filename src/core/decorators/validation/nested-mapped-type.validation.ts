import {
    registerDecorator,
    ValidationArguments,
    ValidationOptions,
    ValidatorConstraint,
    ValidatorConstraintInterface
} from 'class-validator';
import { SortDirection } from '../../dto/base.query-params.input-dto';

@ValidatorConstraint({ async: false })
export class MappedTypeConstraint implements ValidatorConstraintInterface {
    validate(value: Record<string, unknown>, validationArguments?: ValidationArguments): boolean {
        if (typeof value !== 'object' || value === null) return false;

        const allowedKeys = (validationArguments?.constraints?.[0] ?? []) as string[];
        const keys = Object.keys(value);

        if (keys.length === 0) return true;

        for (const key of keys) {
            if (!allowedKeys.includes(key)) {
                return false;
            }

            if (!Object.values(SortDirection).includes(value[key] as SortDirection)) {
                return false;
            }
        }

        return true;
    }
    defaultMessage() {
        return 'Wrong query params';
    }
}

export function IsValidMappedType(allowedKeys: string[], validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [allowedKeys],
            validator: MappedTypeConstraint
        });
    };
}
