import { IsEnum, IsOptional } from 'class-validator';

import {
    ParameterType,
    ParameterStatus,
} from './create-parameter.dto.js';

export class FindParametersQueryDto {
    @IsOptional()
    @IsEnum(ParameterType)
    type?: ParameterType;

    @IsOptional()
    @IsEnum(ParameterStatus)
    status?: ParameterStatus;
}