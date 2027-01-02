import { Module } from '@nestjs/common';

import { ParametersController } from './parameters.controller.js';
import { ParametersService } from './parameters.service.js';

@Module({
    controllers: [ParametersController],
    providers: [ParametersService],
    exports: [ParametersService],
})
export class ParametersModule { }