import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
  Matches,
} from 'class-validator';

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
  chassis?: string;
}
