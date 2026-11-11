import { ForbiddenException } from '@nestjs/common';
import { ObjectLiteral } from 'typeorm';
import { CrudService } from './crud.service';

export abstract class OwnedCrudService<
  T extends ObjectLiteral & { id: number; userId: number },
> extends CrudService<T> {
  async findOwned(id: number, userId: number): Promise<T> {
    const entity = await this.findOne(id);
    if (entity.userId !== userId) {
      throw new ForbiddenException(`${this.label} ${id} appartient à un autre utilisateur.`);
    }
    return entity;
  }
}
