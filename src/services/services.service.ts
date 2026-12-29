
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateServiceDto) {
    return this.prisma.db.orm.public.Service.create({
      fullName: dto.fullName,
      document: dto.document,
      plate: dto.plate,
      renavam: dto.renavam,
      chassi: dto.chassi,
    });
  }
}
