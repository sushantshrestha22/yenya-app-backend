import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/api')
  healthCheck(): {
    status: string;
    message: string;
  } {
    return {
      status: '200',
      message: 'API is running successfully',
    };
  }
}
