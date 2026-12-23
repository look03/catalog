import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CommandBus } from '@nestjs/cqrs';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { ReIndexSearchCommand } from '../impl/reindex-search.command';
import { IndexSearchService } from '../../services/index-search.service';
import { ReIndexCommand } from '../../../catalog/commands/impl/re-index.command';
import { ReindexProgressService } from '../../../catalog/services/reindex-progress.service';
import { getDetailsErrorUtil } from '../../../../common/utils/error.utils';

@CommandHandler(ReIndexSearchCommand)
export class ReIndexSearchHandler implements ICommandHandler<ReIndexSearchCommand> {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly reIndexSearchService: IndexSearchService,
    private readonly reindexProgressService: ReindexProgressService,
  ) {}

  /**
   * Получает данные секций и продуктов и запускает переиндексацию в Elasticsearch.
   * @returns сообщение или результат команды
   */
  async execute() {
    if (this.reindexProgressService.isRunning()) {
      throw new ConflictException('Reindex is already running');
    }

    this.reindexProgressService.start();

    try {
      this.reindexProgressService.setPercent(5);
      const response = await this.reIndexSearchService.getIndexData();
      this.reindexProgressService.setPercent(15);

      if (!response.sections.length || !response.products.length) {
        this.reindexProgressService.done();
        return {
          message: 'There are no products in the catalog.',
        };
      }

      await this.commandBus.execute(new ReIndexCommand(response.products, response.sections));
      this.reindexProgressService.done();
    } catch (error) {
      this.reindexProgressService.fail();
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException({
        success: false,
        message: 'Failed to update product',
        details: getDetailsErrorUtil(error),
      });
    }
  }
}
