import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateParameterDto } from './dto/create-parameter.dto.js';
import { UpdateParameterDto } from './dto/update-parameter.dto.js';
import { FindParametersQueryDto } from './dto/find-parameters-query.dto.js';

@Injectable()
export class ParametersService {
    constructor(private readonly prisma: PrismaService) { }

    // CREATE
    async create(dto: CreateParameterDto) {
        const existingParameter = await this.prisma.db.orm.public.Parameter
            .where({
                key: dto.key,
            })
            .first();

        if (existingParameter) {
            throw new ConflictException(
                `O parâmetro "${dto.key}" já está cadastrado.`,
            );
        }

        return this.prisma.db.orm.public.Parameter.create({
            key: dto.key,
            value: dto.value,
            type: dto.type ?? 'STRING',
            status: dto.status ?? 'ACTIVE',
        });
    }

    // READ ALL
    async findAll(query: FindParametersQueryDto) {
        let parameters = this.prisma.db.orm.public.Parameter;

        if (query.type !== undefined) {
            parameters = parameters.where({
                type: query.type,
            });
        }

        if (query.status !== undefined) {
            parameters = parameters.where({
                status: query.status,
            });
        }

        return parameters
            .orderBy((parameter) => parameter.createdAt.desc())
            .all();
    }

    // READ ONE
    async findOne(id: number) {
        const parameter = await this.prisma.db.orm.public.Parameter
            .where({
                id,
            })
            .first();

        if (!parameter) {
            throw new NotFoundException(
                `Parâmetro com ID ${id} não encontrado.`,
            );
        }

        return parameter;
    }

    // UPDATE
    async update(id: number, dto: UpdateParameterDto) {
        if (Object.keys(dto).length === 0) {
            throw new BadRequestException(
                'Informe pelo menos um campo para atualizar.',
            );
        }

        const existingParameter = await this.findOne(id);

        if (
            dto.key !== undefined &&
            dto.key !== existingParameter.key
        ) {
            const duplicatedParameter =
                await this.prisma.db.orm.public.Parameter
                    .where({
                        key: dto.key,
                    })
                    .first();

            if (duplicatedParameter) {
                throw new ConflictException(
                    `O parâmetro "${dto.key}" já está cadastrado.`,
                );
            }
        }

        const updatedParameter =
            await this.prisma.db.orm.public.Parameter
                .where({
                    id,
                })
                .updateFirst(dto);

        if (!updatedParameter) {
            throw new NotFoundException(
                `Parâmetro com ID ${id} não encontrado.`,
            );
        }

        return updatedParameter;
    }

    // DELETE
    async remove(id: number) {
        const deletedParameter =
            await this.prisma.db.orm.public.Parameter
                .where({
                    id,
                })
                .deleteFirst();

        if (!deletedParameter) {
            throw new NotFoundException(
                `Parâmetro com ID ${id} não encontrado.`,
            );
        }

        return {
            message: 'Parâmetro excluído com sucesso.',
            data: deletedParameter,
        };
    }
}