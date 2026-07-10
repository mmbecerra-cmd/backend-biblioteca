import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @IsString()
  @IsNotEmpty()
  apellido!: string;

  @IsEmail()
  correo!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsOptional()
  telefono?: string;

  @IsOptional()
  direccion?: string;

  @IsString()
  @IsNotEmpty()
  numeroDocumento!: string;

  @IsNotEmpty()
  rolId!: number;
}