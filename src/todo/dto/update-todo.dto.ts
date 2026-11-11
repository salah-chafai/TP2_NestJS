import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { TodoStatus } from '../entities/todo-status.enum';
import { CreateTodoDto } from './create-todo.dto';
import { validationMessages as messages } from './validation-messages';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {
  @IsOptional()
  @IsEnum(TodoStatus, { message: messages.status })
  status?: TodoStatus;
}
