import { Inject, Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';

import { TASK_KEY, type CreateTaskDto, type TaskPort } from '@/ports/task';

import {
  createTaskSchema,
  getTaskByUuidSchema,
  type GetTaskByUuidDto,
} from './task.mcp.dto';

@Injectable()
export class TaskMcpService {
  constructor(@Inject(TASK_KEY) private readonly taskPort: TaskPort) {}

  @Tool({
    name: 'createTask',
    title: 'Создать задачу',
    description: [
      'Создаёт и сохраняет новую задачу.',
      'Используй для просьб «создай задачу», «добавь задачу», «запиши в список дел».',
      'Пример команды «Создай задачу изучить MCP» — передай {"title":"Изучить MCP"}.',
      'Если название неизвестно, уточни его перед вызовом. Каждый вызов создаёт отдельную задачу и возвращает её UUID.',
    ].join(' '),
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: createTaskSchema,
  })
  createTask(dto: CreateTaskDto) {
    return this.taskPort.createTask(dto);
  }

  @Tool({
    name: 'getTaskByUuid',
    title: 'Найти задачу по UUID',
    description:
      'Показывает название, описание и статус существующей задачи по UUID. Используй для просьб «покажи задачу» или «проверь статус задачи». Если UUID неизвестен, уточни его.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: getTaskByUuidSchema,
  })
  async getTaskByUuid({ uuid }: GetTaskByUuidDto) {
    const task = await this.taskPort.getByUuid(uuid);

    return (
      task ?? {
        isError: true,
        content: [{ type: 'text', text: 'Task not found' }],
      }
    );
  }
}
