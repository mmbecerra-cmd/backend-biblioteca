export class CreateUsuarioDto {
  nombre!: string;
  apellido!: string;
  correo!: string;
  telefono?: string;
  direccion?: string;
  numeroDocumento!: string;
  rolId!: number;
}