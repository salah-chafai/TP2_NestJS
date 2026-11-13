import { Repository } from 'typeorm';
import { SkillService } from '../skill/skill.service';
import { UserEntity } from '../user/entities/user.entity';
import { CvService } from './cv.service';
import { CvEntity } from './entities/cv.entity';

describe('CvService', () => {
  const admin = { id: 1, role: 'admin' } as UserEntity;
  const user = { id: 2, role: 'user' } as UserEntity;
  let repository: jest.Mocked<Pick<Repository<CvEntity>, 'find' | 'create' | 'save'>>;
  let skillService: jest.Mocked<Pick<SkillService, 'findByIds'>>;
  let service: CvService;

  beforeEach(() => {
    repository = {
      find: jest.fn().mockResolvedValue([]),
      create: jest.fn((dto) => dto) as never,
      save: jest.fn((cv) => Promise.resolve(cv)) as never,
    };
    skillService = { findByIds: jest.fn().mockResolvedValue([{ id: 3 }]) };
    service = new CvService(
      repository as unknown as Repository<CvEntity>,
      skillService as unknown as SkillService,
    );
  });

  it('affecte le cv au user connecté', async () => {
    const cv = await service.createForUser(
      {
        name: 'Ben Ali',
        firstname: 'Sami',
        age: 24,
        cin: 12345678,
        job: 'Dev',
        path: 'a.pdf',
        skillIds: [3],
      },
      user,
    );
    expect(cv).toMatchObject({ userId: 2, skills: [{ id: 3 }] });
    expect(cv).not.toHaveProperty('skillIds');
  });

  it('renvoie tous les cvs à un admin et seulement les siens à un user', async () => {
    await service.findAllForUser(admin);
    expect(repository.find).toHaveBeenLastCalledWith();

    await service.findAllForUser(user);
    expect(repository.find).toHaveBeenLastCalledWith({ where: { userId: 2 } });
  });
});
