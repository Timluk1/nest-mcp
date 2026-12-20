import type { Task } from './task.port';

export const TASK_REPOSITORY_KEY = Symbol('TASK_REPOSITORY_KEY');

export interface TaskRepositoryPort {
  insert(task: Task): Promise<void>;

  findByUuid(uuid: string): Promise<Task | null>;
}
