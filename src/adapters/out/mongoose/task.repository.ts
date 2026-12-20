import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import type { Task, TaskRepositoryPort } from '@/ports/task';
import { TaskRecord } from './task.schema';

@Injectable()
export class MongooseTaskRepository implements TaskRepositoryPort {
  constructor(
    @InjectModel(TaskRecord.name)
    private readonly model: Model<TaskRecord>,
  ) {}

  async insert(task: Task): Promise<void> {
    await this.model.create(task);
  }

  findByUuid(uuid: string): Promise<Task | null> {
    return this.model
      .findOne(
        { uuid },
        { _id: 0, uuid: 1, title: 1, description: 1, completed: 1 },
      )
      .lean()
      .exec();
  }
}
