import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';

import {
  TASK_REPOSITORY_KEY,
  type CreateTaskDto,
  type Task,
  type TaskPort,
  type TaskRepositoryPort,
} from '@/ports/task';

@Injectable()
export class TaskService implements TaskPort {
  constructor(
    @Inject(TASK_REPOSITORY_KEY)
    private readonly repository: TaskRepositoryPort,
  ) {}

  async createTask(dto: CreateTaskDto): Promise<Task> {
    const title = dto.title.trim();

    if (!title) {
      throw new Error('Task title cannot be empty');
    }

    const task: Task = {
      uuid: randomUUID(),
      title,
      description: dto.description ?? '',
      completed: false,
    };

    await this.repository.insert(task);
    return task;
  }

  getByUuid(uuid: string): Promise<Task | null> {
    return this.repository.findByUuid(uuid);
  }
}
