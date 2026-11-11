import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { TimestampEntity } from '../../common/entities/timestamp.entity';
import { TodoStatus } from './todo-status.enum';

@Entity('todos')
export class TodoEntity extends TimestampEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column()
  description: string;

  @Column({ type: 'enum', enum: TodoStatus, default: TodoStatus.Waiting })
  status: TodoStatus;

  @Column()
  userId: number;
}
