import { Transform } from 'class-transformer';
import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export enum ParameterType {
    INTEGER = 'INTEGER',
    DECIMAL = 'DECIMAL',
    STRING = 'STRING',
    LINK = 'LINK',
    BOOLEAN = 'BOOLEAN',
}

export enum ParameterStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

export class CreateParameterDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    key!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(1000)
    value!: string;

    @IsOptional()
    @IsEnum(ParameterType)
    type?: ParameterType;

    @IsOptional()
    @IsEnum(ParameterStatus)
    status?: ParameterStatus;
}