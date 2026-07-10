import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUsuarioDto) {
    const rolExiste = await this.prisma.rol.findUnique({
      where: { id: Number(dto.rolId) },
    });

    if (!rolExiste) {
      throw new NotFoundException(
        'El rol no existe. Primero crea un rol.',
      );
    }

    const password = await bcrypt.hash(dto.password, 10);

    return this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        apellido: dto.apellido,
        correo: dto.correo,
        password,
        telefono: dto.telefono,
        direccion: dto.direccion,
        numeroDocumento: dto.numeroDocumento,
        rolId: Number(dto.rolId),
      },
      include: {
        rol: true,
      },
    });
  }

  findAll() {
    return this.prisma.usuario.findMany({
      include: {
        rol: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      include: {
        rol: true,
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    await this.findOne(id);

    let password: string | undefined = undefined;

    if ((dto as any).password) {
      password = await bcrypt.hash((dto as any).password, 10);
    }

    return this.prisma.usuario.update({
      where: { id },
      data: {
        nombre: dto.nombre,
        apellido: dto.apellido,
        correo: dto.correo,
        telefono: dto.telefono,
        direccion: dto.direccion,
        numeroDocumento: dto.numeroDocumento,
        rolId: dto.rolId ? Number(dto.rolId) : undefined,
        ...(password && { password }),
      },
      include: {
        rol: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.usuario.update({
      where: { id },
      data: {
        estado: false,
      },
    });
  }

  async findByCorreo(correo: string) {
    return this.prisma.usuario.findUnique({
      where: {
        correo,
      },
      include: {
        rol: true,
      },
    });
  }
}