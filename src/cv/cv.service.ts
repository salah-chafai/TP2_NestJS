import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrudService } from '../common/crud/crud.service';
import { SkillService } from '../skill/skill.service';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { CvEntity } from './entities/cv.entity';

@Injectable()
export class CvService extends CrudService<CvEntity> {
  constructor(
    @InjectRepository(CvEntity) repository: Repository<CvEntity>,
    private readonly skillService: SkillService,
  ) {
    super(repository, 'Cv');
  }

  async createWithSkills({ skillIds, ...fields }: CreateCvDto): Promise<CvEntity> {
    const skills = await this.skillService.findByIds(skillIds ?? []);
    return this.create({ ...fields, skills });
  }

  async updateWithSkills(id: number, { skillIds, ...fields }: UpdateCvDto): Promise<CvEntity> {
    const skills = skillIds === undefined ? undefined : await this.skillService.findByIds(skillIds);
    return this.update(id, { ...fields, ...(skills && { skills }) });
  }
}
