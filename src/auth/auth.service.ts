import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { PrismaService } from '../prisma/prisma.service';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  // ==========================
  // LOGIN
  // ==========================

  async login(loginDto: LoginDto) {
    const usuario = await this.usuariosService.findByCorreo(
      loginDto.correo,
    );

    if (!usuario) {
      throw new UnauthorizedException(
        'Credenciales incorrectas',
      );
    }

    if (!usuario.password) {
      throw new UnauthorizedException(
        'El usuario no tiene contraseña',
      );
    }

    const passwordValida = await bcrypt.compare(
      loginDto.password,
      usuario.password,
    );

    if (!passwordValida) {
      throw new UnauthorizedException(
        'Credenciales incorrectas',
      );
    }

    const payload = {
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol.nombre,
    };

    return {
      access_token: this.jwtService.sign(payload),

      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol.nombre,
      },
    };
  }

  // ==========================
  // REGISTER
  // ==========================

  async register(dto: RegisterDto) {
    const existe = await this.prisma.usuario.findUnique({
      where: {
        correo: dto.correo,
      },
    });

    if (existe) {
      throw new BadRequestException(
        'El correo ya existe',
      );
    }

    const rol = await this.prisma.rol.findFirst({
      where: {
        nombre: 'Lector',
      },
    });

    if (!rol) {
      throw new BadRequestException(
        'No existe el rol Lector'
      );
    }

    const password = await bcrypt.hash(
      dto.password,
      10,
    );

    const usuario = await this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        apellido: dto.apellido,
        correo: dto.correo,
        password,
        numeroDocumento: dto.numeroDocumento,
        telefono: dto.telefono,
        direccion: dto.direccion,
        rolId: rol.id,
      },
    });

    return {
      message: 'Usuario registrado correctamente',
      usuario,
    };
  }
}