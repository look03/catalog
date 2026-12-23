import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateSectionCommand } from '../impl/create-section.command';
import { InternalServerErrorException } from '@nestjs/common';
import { transliterate } from '../../../../common/utils/transliteration.util';
import { SectionService } from '../../services/section.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Section } from '../../entities/section.entity';
import { Repository } from 'typeorm';
import { getDetailsErrorUtil } from '../../../../common/utils/error.utils';

@CommandHandler(CreateSectionCommand)
export class CreateSectionHandler implements ICommandHandler<CreateSectionCommand> {
  constructor(
    @InjectRepository(Section)
    private readonly repo: Repository<Section>,
    private readonly sectionService: SectionService,
  ) {}

  /**
   * Создаёт секцию с code из title и родительской секцией, возвращает section_id.
   * @param command — команда с title и parent_section_id
   * @returns объект с section_id
   */
  async execute(command: CreateSectionCommand) {
    try {
      const code = command.code ?? transliterate(command.title) ?? undefined;
      const fields = {
        title: command.title,
        code,
        active: command.active ?? true,
      };

      const section = this.repo.create(fields);
      await this.sectionService.designParentSection(command.parent_section_id, code, section);
      const result = await this.repo.save(section);

      return {
        section_id: result.id,
      };
    } catch (error) {
      throw new InternalServerErrorException({
        success: false,
        message: 'Failed to create section',
        details: getDetailsErrorUtil(error),
      });
    }
  }
}
