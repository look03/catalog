import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IndexDocumentCommand } from '../impl/index-document.command';
import { ElasticService, elasticDocumentId } from '../../services/elastic.service';

@CommandHandler(IndexDocumentCommand)
export class IndexDocumentHandler implements ICommandHandler<IndexDocumentCommand> {
  constructor(private readonly elasticService: ElasticService) {}

  /**
   * Индексирует документ в Elasticsearch (update или create по id).
   * @param command — команда с документом
   */
  async execute(command: IndexDocumentCommand) {
    await this.elasticService.updateOrCreate(
      elasticDocumentId(command.document.type, command.document.id),
      command.document,
    );
  }
}
