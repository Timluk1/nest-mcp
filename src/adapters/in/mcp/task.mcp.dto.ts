import { z } from 'zod';

import type { CreateTaskDto } from '@/ports/task';

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .describe(
      'Название задачи на языке пользователя без слов команды. Например, «Изучить MCP».',
    ),
  description: z
    .string()
    .optional()
    .describe(
      'Дополнительные детали из запроса пользователя. Пропусти поле, если деталей нет.',
    ),
}) satisfies z.ZodType<CreateTaskDto>;

export const getTaskByUuidSchema = z.object({
  uuid: z
    .uuid()
    .describe(
      'UUID задачи из результата createTask или сообщения пользователя.',
    ),
});

export type GetTaskByUuidDto = z.infer<typeof getTaskByUuidSchema>;
