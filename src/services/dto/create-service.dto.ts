import {
  IsNotEmpty,
  IsString,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  @IsString()
  @Matches(/^\d{11}$|^\d{14}$/)
  document: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(7)
  plate: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(11)
  renavam: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(17)
  chassi: string;
}