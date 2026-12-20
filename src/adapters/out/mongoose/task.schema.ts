import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Task } from '@/ports/task';

@Schema({
  collection: 'tasks',
  timestamps: true,
})
export class TaskRecord implements Task {
  @Prop({ type: String, required: true, unique: true, sparse: true })
  uuid!: string;

  @Prop({ type: String, required: true, trim: true })
  title!: string;

  @Prop({ type: String, default: '' })
  description!: string;

  @Prop({ type: Boolean, default: false })
  completed!: boolean;
}

export const TaskSchema = SchemaFactory.createForClass(TaskRecord);
