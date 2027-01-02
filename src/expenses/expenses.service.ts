import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { BigNumber } from '@prisma/orm-postgres/runtime';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { UpdateExpenseDto } from './dto/update-expense.dto.js';
import { FindExpensesQueryDto } from './dto/find-expenses-query.dto.js';

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  // Validação e conversão do valor monetário.
  private parseAmount(value: string): BigNumber {
    if (
      typeof value !== 'string' ||
      !/^\d{1,10}(\.\d{1,2})?$/.test(value)
    ) {
      throw new BadRequestException('Valor da despesa inválido.');
    }

    const amount = new BigNumber(value);

    if (!amount.isFinite() || !amount.gt(0)) {
      throw new BadRequestException(
        'O valor da despesa deve ser maior que zero.',
      );
    }

    return amount;
  }

  // Formata o valor para retornar como string.
  private formatExpense<
    T extends { amount: BigNumber },
  >(expense: T) {
    return {
      ...expense,
      amount: expense.amount.toFixed(2),
    };
  }

  // Verifica se o serviço existe.
  private async validateService(serviceId: number | null) {
    if (serviceId === null) return;

    const service = await this.prisma.db.orm.public.Service.where({
      id: serviceId,
    }).first();

    if (!service) {
      throw new NotFoundException(
        `Serviço com ID ${serviceId} não encontrado.`,
      );
    }
  }

  // CREATE
  async create(dto: CreateExpenseDto) {
    const serviceId = dto.serviceId ?? null;

    await this.validateService(serviceId);

    const expense = await this.prisma.db.orm.public.Expense.create({
      description: dto.description,
      amount: this.parseAmount(dto.amount),
      serviceId,
      ...(dto.date ? { date: new Date(dto.date) } : {}),
    });

    return this.formatExpense(expense);
  }

  // READ ALL
  async findAll(query: FindExpensesQueryDto) {
    const expenses =
      query.serviceId !== undefined
        ? await this.prisma.db.orm.public.Expense
            .where({
              serviceId: query.serviceId,
            })
            .orderBy((expense) => expense.date.desc())
            .all()
        : await this.prisma.db.orm.public.Expense
            .orderBy((expense) => expense.date.desc())
            .all();

    return expenses.map((expense) =>
      this.formatExpense(expense),
    );
  }

  // READ ONE
  async findOne(id: number) {
    const expense = await this.prisma.db.orm.public.Expense.where({
      id,
    }).first();

    if (!expense) {
      throw new NotFoundException(
        `Despesa com ID ${id} não encontrada.`,
      );
    }

    return this.formatExpense(expense);
  }

  // UPDATE
  async update(id: number, dto: UpdateExpenseDto) {
    const data: {
      description?: string;
      amount?: BigNumber;
      date?: Date;
      serviceId?: number | null;
    } = {};

    if (dto.description !== undefined) {
      data.description = dto.description;
    }

    if (dto.amount !== undefined) {
      data.amount = this.parseAmount(dto.amount);
    }

    if (dto.date !== undefined) {
      data.date = new Date(dto.date);
    }

    if (dto.serviceId !== undefined) {
      await this.validateService(dto.serviceId);
      data.serviceId = dto.serviceId;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo para atualizar.',
      );
    }

    const updatedExpense = await this.prisma.db.orm.public.Expense
      .where({
        id,
      })
      .updateFirst(data);

    if (!updatedExpense) {
      throw new NotFoundException(
        `Despesa com ID ${id} não encontrada.`,
      );
    }

    return this.formatExpense(updatedExpense);
  }

  // DELETE
  async remove(id: number) {
    const deletedExpense = await this.prisma.db.orm.public.Expense
      .where({
        id,
      })
      .deleteFirst();

    if (!deletedExpense) {
      throw new NotFoundException(
        `Despesa com ID ${id} não encontrada.`,
      );
    }

    return {
      message: 'Despesa excluída com sucesso.',
      data: this.formatExpense(deletedExpense),
    };
  }
}