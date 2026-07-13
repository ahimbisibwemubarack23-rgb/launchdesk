import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ToolsController } from './tools.controller';
import { ToolsService } from './tools.service';
import { Tool } from './entities/tool.entity';
import { ToolCategory } from './entities/tool-category.entity';
import { ToolExecution } from './entities/tool-execution.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tool, ToolCategory, ToolExecution])],
  controllers: [ToolsController],
  providers: [ToolsService],
  exports: [ToolsService],
})
export class ToolsModule {}