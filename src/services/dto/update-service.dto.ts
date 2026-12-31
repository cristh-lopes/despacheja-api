import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
  Matches,
  IsEnum,
} from 'class-validator';

enum ServiceStatus {
  DELIVERED = 'DELIVERED',
  DONE = 'DONE',
  PENDING = 'PENDING',
  INSPECTION = 'INSPECTION',
  REGISTERING = 'REGISTERING',
  REJECTED = 'REJECTED',
  STARTED = 'STARTED',
}

export class UpdateServiceDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^(\d{11}|\d{14})$/)
  document?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(7)
  plate?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(11)
  renavam?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(17)
  chassi?: string;

  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;
}
