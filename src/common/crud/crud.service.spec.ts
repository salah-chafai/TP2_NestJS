import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CrudService } from './crud.service';
import { OwnedCrudService } from './owned-crud.service';

interface Item {
  id: number;
  userId: number;
}

class ItemService extends OwnedCrudService<Item> {
  constructor(repository: Repository<Item>) {
    super(repository, 'Item');
  }
}

describe('CrudService', () => {
  let repository: jest.Mocked<
    Pick<Repository<Item>, 'findOne' | 'preload' | 'save' | 'delete' | 'restore'>
  >;
  let service: CrudService<Item> & ItemService;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      preload: jest.fn(),
      save: jest.fn((entity) => Promise.resolve(entity)) as never,
      delete: jest.fn(),
      restore: jest.fn(),
    };
    service = new ItemService(repository as unknown as Repository<Item>);
  });

  it('lève une 404 si l’entité est introuvable', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne(1)).rejects.toThrow(new NotFoundException('Item 1 introuvable.'));
  });

  it('met à jour via preload et lève une 404 si l’id n’existe pas', async () => {
    repository.preload.mockResolvedValue({ id: 1, userId: 2 });
    await expect(service.update(1, { userId: 2 })).resolves.toEqual({ id: 1, userId: 2 });

    repository.preload.mockResolvedValue(undefined);
    await expect(service.update(9, {})).rejects.toThrow(NotFoundException);
  });

  it('lève une 404 si rien n’a été supprimé', async () => {
    repository.delete.mockResolvedValue({ affected: 0, raw: [] });
    await expect(service.remove(3)).rejects.toThrow(NotFoundException);
  });

  it('refuse l’accès à une entité qui appartient à un autre utilisateur', async () => {
    repository.findOne.mockResolvedValue({ id: 1, userId: 2 });
    await expect(service.findOwned(1, 2)).resolves.toEqual({ id: 1, userId: 2 });
    await expect(service.findOwned(1, 3)).rejects.toThrow(ForbiddenException);
  });
});
