import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';

import { UnprocessableEntityException } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

export interface DaeExtractedData {
  fullName: string;
  document: string;
  plate: string;
  renavam: string;
  chassi: string;
}

export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateServiceDto, file?: UploadedFile) {
    return this.prisma.db.orm.public.Service.create({
      fullName: dto.fullName,
      document: dto.document,
      plate: dto.plate,
      renavam: dto.renavam,
      chassi: dto.chassi,
      dae: file ? new Uint8Array(file.buffer) : undefined,
      daeName: file?.originalname,
      daeType: file?.mimetype,
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.db.orm.public.Service.orderBy((service) =>
      service.createdAt.desc(),
    ).select('id', 'fullName', 'document', 'plate', 'renavam', 'chassi', 'daeName', 'status', 'createdAt', 'updatedAt').all();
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

  async extractDae(pdfBuffer: Buffer): Promise<DaeExtractedData> {
    const parser = new PDFParse({
      data: pdfBuffer,
    });

    let text: string;

    try {
      const result = await parser.getText();
      text = result.text ?? '';
    } catch {
      throw new UnprocessableEntityException(
        'Não foi possível interpretar o conteúdo do PDF.',
      );
    } finally {
      await parser.destroy();
    }

    if (!text.trim()) {
      throw new UnprocessableEntityException(
        'O PDF não possui texto extraível. Documentos digitalizados podem exigir OCR.',
      );
    }

    const normalizedText = text
      .normalize('NFC')
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Separa as informações do veículo e do proprietário atual.
    const vehicleSection = this.extractDaeSection(
      normalizedText,
      /IDENTIFICAÇÃO DO VEÍCULO/i,
      /DADOS DO PROPRIETÁRIO/i,
    );

    const ownerSection = this.extractDaeSection(
      normalizedText,
      /DADOS DO PROPRIETÁRIO(?!\s+ANTERIOR)/i,
      /ENDEREÇO DO PROPRIETÁRIO/i,
    );

    const data: DaeExtractedData = {
      fullName: this.extractDaeField(
        ownerSection,
        /NOME\s+DO\s+PROPRIETÁRIO\s*:\s*(.*?)\s+CPF\s*\/\s*CNPJ\s*:/i,
      ),

      document: this.extractDaeField(
        ownerSection,
        /CPF\s*\/\s*CNPJ\s*:\s*([\d./-]+)/i,
      ).replace(/\D/g, ''),

      plate: this.extractDaeField(
        vehicleSection,
        /\bPLACA\s*:\s*([A-Z0-9]{7})\b/i,
      ).toUpperCase(),

      renavam: this.extractDaeField(
        vehicleSection,
        /\bRENAVAM\s*:\s*(\d{9,11})\b/i,
      ),

      chassi: this.extractDaeField(
        vehicleSection,
        /\bCHASSI\s*:\s*([A-Z0-9]{11,20})\b/i,
      ).toUpperCase(),
    };

    const missingFields = Object.entries(data)
      .filter(([, value]) => !value)
      .map(([field]) => field);

    if (missingFields.length > 0) {
      throw new UnprocessableEntityException({
        message: 'Não foi possível extrair todos os dados do DAE.',
        missingFields,
      });
    }

    return data;
  }

  private extractDaeSection(
    text: string,
    startPattern: RegExp,
    endPattern: RegExp,
  ): string {
    const startMatch = startPattern.exec(text);

    if (!startMatch || startMatch.index === undefined) {
      return '';
    }

    const contentStart = startMatch.index + startMatch[0].length;
    const remainingText = text.slice(contentStart);

    const endMatch = endPattern.exec(remainingText);

    if (!endMatch || endMatch.index === undefined) {
      return '';
    }

    return remainingText.slice(0, endMatch.index).trim();
  }

  private extractDaeField(text: string, pattern: RegExp): string {
    return pattern.exec(text)?.[1]?.trim() ?? '';
  }
}
