import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateServiceDto) {
    return this.prisma.db.orm.public.Service.create({
      fullName: dto.fullName,
      document: dto.document,
      plate: dto.plate,
      renavam: dto.renavam,
      chassi: dto.chassi,
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.db.orm.public.Service.orderBy((service) =>
      service.createdAt.desc(),
    ).all();
  }

  // READ ONE
  async findOne(id: number) {
    const service = await this.prisma.db.orm.public.Service.where({
      id,
    }).first();

    if (!service) {
      throw new NotFoundException(`Serviço com ID ${id} não encontrado.`);
    }

    return service;
  }

  // UPDATE
  async update(id: number, dto: UpdateServiceDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo para atualizar.',
      );
    }

    const updatedService = await this.prisma.db.orm.public.Service.where({
      id,
    }).updateFirst(dto);

    if (!updatedService) {
      throw new NotFoundException(`Serviço com ID ${id} não encontrado.`);
    }

    return updatedService;
  }

  // DELETE
  async remove(id: number) {
    const deletedService = await this.prisma.db.orm.public.Service.where({
      id,
    }).deleteFirst();

    if (!deletedService) {
      throw new NotFoundException(`Serviço com ID ${id} não encontrado.`);
    }

    return {
      message: 'Serviço excluído com sucesso.',
      data: deletedService,
    };
  }
}
