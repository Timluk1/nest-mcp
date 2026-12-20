import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { McpModule } from '@nestjs/mcp';
import { MongooseModule } from '@nestjs/mongoose';

import { TaskModule } from './modules/task/task.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>(
          'MONGODB_URI',
          'mongodb://127.0.0.1:27017/task-mcp',
        ),
      }),
    }),
    TaskModule,
    McpModule.forRoot({
      name: 'task-mcp',
      title: 'Task MCP',
      instructions: [
        'Task MCP умеет создавать задачи и находить их по UUID.',
        'Для создания задачи вызови createTask. Возьми название из запроса и контекста. Если оно неясно, спроси «Как назвать задачу?». Описание необязательно.',
        'После создания сообщи название и UUID задачи.',
        'Для просмотра задачи или проверки статуса вызови getTaskByUuid. Если UUID нельзя определить из контекста, попроси его у пользователя.',
      ].join(' '),
      version: '1.0.0',
      include: [TaskModule],
    }),
  ],
})
export class AppModule {}
