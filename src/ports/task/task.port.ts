export const TASK_KEY = Symbol('TASK_KEY');

export interface CreateTaskDto {
  title: string;
  description?: string;
}

export interface Task {
  uuid: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface TaskPort {
  createTask(dto: CreateTaskDto): Promise<Task>;

  getByUuid(uuid: string): Promise<Task | null>;
}
