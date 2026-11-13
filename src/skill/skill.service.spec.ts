import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SkillEntity } from './entities/skill.entity';
import { SkillService } from './skill.service';

describe('SkillService', () => {
  const find = jest.fn();
  const service = new SkillService({ find } as unknown as Repository<SkillEntity>);

  it('ignore les doublons et ne requête pas la base pour une liste vide', async () => {
    await expect(service.findByIds([])).resolves.toEqual([]);
    expect(find).not.toHaveBeenCalled();

    find.mockResolvedValue([{ id: 1 }]);
    await expect(service.findByIds([1, 1])).resolves.toEqual([{ id: 1 }]);
  });

  it('lève une 404 avec les ids manquants', async () => {
    find.mockResolvedValue([{ id: 1 }]);
    await expect(service.findByIds([1, 5, 6])).rejects.toThrow(
      new NotFoundException('Skills introuvables : 5, 6.'),
    );
  });
});
