import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
} from '@nestjs/common';

import { ParametersService } from './parameters.service.js';

import { CreateParameterDto } from './dto/create-parameter.dto.js';
import { UpdateParameterDto } from './dto/update-parameter.dto.js';
import { FindParametersQueryDto } from './dto/find-parameters-query.dto.js';

@Controller('parameters')
export class ParametersController {
    constructor(
        private readonly parametersService: ParametersService,
    ) { }

    @Post()
    create(@Body() dto: CreateParameterDto) {
        return this.parametersService.create(dto);
    }

    @Get()
    findAll(@Query() query: FindParametersQueryDto) {
        return this.parametersService.findAll(query);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.parametersService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateParameterDto,
    ) {
        return this.parametersService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.parametersService.remove(id);
    }
}