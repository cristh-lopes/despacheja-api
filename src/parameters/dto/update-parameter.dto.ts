import { Transform } from 'class-transformer';
import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import {
    ParameterType,
    ParameterStatus,
} from './create-parameter.dto.js';

export class UpdateParameterDto {
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    key?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(1000)
    value?: string;

    @IsOptional()
    @IsEnum(ParameterType)
    type?: ParameterType;

    @IsOptional()
    @IsEnum(ParameterStatus)
    status?: ParameterStatus;
}