import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { ConflictException } from '@nestjs/common';
import { ImportCsvCommand } from '../impl/import-csv.command';
import { CsvImportService } from '../../services/csv-import.service';
import { ReIndexSearchCommand } from '../impl/reindex-search.command';
import { ReindexProgressService } from '../../../catalog/services/reindex-progress.service';
import type { CsvImportResult } from '../../interfaces/csv-import.interface';

@CommandHandler(ImportCsvCommand)
export class ImportCsvHandler implements ICommandHandler<ImportCsvCommand> {
  constructor(
    private readonly csvImportService: CsvImportService,
    private readonly commandBus: CommandBus,
    private readonly reindexProgressService: ReindexProgressService,
  ) {}

  /**
   * Импортирует CSV и запускает полную переиндексацию Elasticsearch.
   */
  async execute(command: ImportCsvCommand): Promise<CsvImportResult> {
    if (this.reindexProgressService.isRunning()) {
      throw new ConflictException('Reindex is already running');
    }

    const result = await this.csvImportService.importFromCsv(command.fileBuffer);
    await this.commandBus.execute(new ReIndexSearchCommand());
    return result;
  }
}
