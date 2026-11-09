import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrudService } from '../common/crud/crud.service';
import { SkillEntity } from './entities/skill.entity';

@Injectable()
export class SkillService extends CrudService<SkillEntity> {
  constructor(@InjectRepository(SkillEntity) repository: Repository<SkillEntity>) {
    super(repository, 'Skill');
  }
}
