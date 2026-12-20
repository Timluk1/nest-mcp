import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TaskMcpService } from '@/adapters/in/mcp/task.mcp.service';
import { MongooseTaskRepository } from '@/adapters/out/mongoose/task.repository';
import { TaskRecord, TaskSchema } from '@/adapters/out/mongoose/task.schema';
import { TASK_KEY, TASK_REPOSITORY_KEY } from '@/ports/task';
import { TaskService } from './task.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: TaskRecord.name, schema: TaskSchema }]),
  ],
  providers: [
    TaskMcpService,
    { provide: TASK_KEY, useClass: TaskService },
    { provide: TASK_REPOSITORY_KEY, useClass: MongooseTaskRepository },
  ],
  exports: [TASK_KEY],
})
export class TaskModule {}
