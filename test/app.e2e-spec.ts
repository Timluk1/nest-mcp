import { INestApplication } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { z } from 'zod';

import { AppModule } from '../src/app.module';
import { TaskRecord } from '../src/adapters/out/mongoose/task.schema';
import type { Task } from '../src/ports/task';

describe('Task MCP', () => {
  let app: INestApplication<App>;
  const tasks = new Map<string, Task>();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(getConnectionToken())
      .useValue({ close: jest.fn() })
      .overrideProvider(getModelToken(TaskRecord.name))
      .useValue({
        create: (task: Task) => tasks.set(task.uuid, task),
        findOne: ({ uuid }: Pick<Task, 'uuid'>) => ({
          lean: () => ({
            exec: () => Promise.resolve(tasks.get(uuid) ?? null),
          }),
        }),
      })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function rpc(method: string, params: Record<string, unknown> = {}) {
    const response = await request(app.getHttpServer())
      .post('/mcp')
      .set('Host', 'localhost')
      .set('Accept', 'application/json, text/event-stream')
      .set('MCP-Protocol-Version', '2025-11-25')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method,
        params,
      })
      .expect(200);

    const data = response.text.match(/^data: *(.+)$/m)?.[1] ?? response.text;
    const message: unknown = JSON.parse(data);
    return z.object({ result: z.unknown() }).parse(message).result;
  }

  async function callTool(name: string, args: Record<string, string>) {
    const result = await rpc('tools/call', { name, arguments: args });

    return z
      .object({
        isError: z.boolean().optional(),
        content: z.array(z.object({ text: z.string() })),
      })
      .parse(result);
  }

  it('advertises Russian task commands and required fields to MCP clients', async () => {
    const result = await rpc('tools/list');
    const tool = z.object({
      name: z.string(),
      description: z.string(),
      inputSchema: z.object({
        required: z.array(z.string()),
        properties: z.record(
          z.string(),
          z.object({ description: z.string().min(1) }),
        ),
      }),
    });
    const { tools } = z.object({ tools: z.array(tool) }).parse(result);
    const create = tools.find(({ name }) => name === 'createTask');

    expect(create?.description).toContain('создай задачу');
    expect(create?.inputSchema.required).toEqual(['title']);
    expect(create?.inputSchema.properties).toHaveProperty('title');
  });

  it('creates a task and retrieves it by UUID', async () => {
    const created = await callTool('createTask', { title: '  Изучить MCP  ' });
    const task = z
      .object({ uuid: z.uuid() })
      .parse(JSON.parse(created.content[0].text));

    expect(JSON.parse(created.content[0].text)).toEqual({
      uuid: task.uuid,
      title: 'Изучить MCP',
      description: '',
      completed: false,
    });

    const found = await callTool('getTaskByUuid', { uuid: task.uuid });
    expect(found).toEqual(created);
  });

  it('rejects invalid input', async () => {
    expect((await callTool('createTask', { title: ' ' })).isError).toBe(true);
    expect((await callTool('getTaskByUuid', { uuid: 'bad' })).isError).toBe(
      true,
    );
  });

  it('reports missing tasks', async () => {
    const result = await callTool('getTaskByUuid', {
      uuid: '10000000-0000-4000-8000-000000000000',
    });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe('Task not found');
  });
});
