import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OwnedCrudService } from '../common/crud/owned-crud.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoEntity } from './entities/todo.entity';

@Injectable()
export class TodoService extends OwnedCrudService<TodoEntity> {
  constructor(@InjectRepository(TodoEntity) repository: Repository<TodoEntity>) {
    super(repository, 'Todo');
  }

  createForUser(dto: CreateTodoDto, userId: number): Promise<TodoEntity> {
    return this.create({ ...dto, userId });
  }

  async updateForUser(id: number, dto: UpdateTodoDto, userId: number): Promise<TodoEntity> {
    await this.findOwned(id, userId);
    return this.update(id, dto);
  }

  async removeForUser(id: number, userId: number): Promise<void> {
    await this.findOwned(id, userId);
    await this.remove(id);
  }
}
