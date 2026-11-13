import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OwnedCrudService } from '../common/crud/owned-crud.service';
import { SkillService } from '../skill/skill.service';
import { UserEntity } from '../user/entities/user.entity';
import { isAdmin } from '../user/roles';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { CvEntity } from './entities/cv.entity';

@Injectable()
export class CvService extends OwnedCrudService<CvEntity> {
  constructor(
    @InjectRepository(CvEntity) repository: Repository<CvEntity>,
    private readonly skillService: SkillService,
  ) {
    super(repository, 'Cv');
  }

  async createForUser(
    { skillIds, ...fields }: CreateCvDto,
    user: Pick<UserEntity, 'id'>,
  ): Promise<CvEntity> {
    const skills = await this.skillService.findByIds(skillIds ?? []);
    return this.create({ ...fields, skills, userId: user.id });
  }

  findAllForUser(user: UserEntity): Promise<CvEntity[]> {
    if (isAdmin(user)) return this.findAll();
    return this.repository.find({ where: { userId: user.id } });
  }

  findOneForUser(id: number, user: UserEntity): Promise<CvEntity> {
    return isAdmin(user) ? this.findOne(id) : this.findOwned(id, user.id);
  }

  async updateForUser(
    id: number,
    { skillIds, ...fields }: UpdateCvDto,
    user: UserEntity,
  ): Promise<CvEntity> {
    await this.findOwned(id, user.id);
    const skills = skillIds === undefined ? undefined : await this.skillService.findByIds(skillIds);
    return this.update(id, { ...fields, ...(skills && { skills }) });
  }

  async removeForUser(id: number, user: UserEntity): Promise<void> {
    await this.findOwned(id, user.id);
    await this.remove(id);
  }
}
