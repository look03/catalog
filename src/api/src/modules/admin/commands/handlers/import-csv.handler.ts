import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { ConflictException } from '@nestjs/common';
import { ImportCsvCommand } from '../impl/import-csv.command';
import { CsvImportService } from '../../services/csv-import.service';
import { ImportProgressService } from '../../services/import-progress.service';
import { ReIndexSearchCommand } from '../impl/reindex-search.command';
import { ReindexProgressService } from '../../../catalog/services/reindex-progress.service';
import type { CsvImportResult } from '../../interfaces/csv-import.interface';

@CommandHandler(ImportCsvCommand)
export class ImportCsvHandler implements ICommandHandler<ImportCsvCommand> {
  constructor(
    private readonly csvImportService: CsvImportService,
    private readonly commandBus: CommandBus,
    private readonly reindexProgressService: ReindexProgressService,
    private readonly importProgressService: ImportProgressService,
  ) {}

  /**
   * Импортирует CSV и запускает полную переиндексацию Elasticsearch.
   */
  async execute(command: ImportCsvCommand): Promise<CsvImportResult> {
    if (this.importProgressService.isRunning() || this.reindexProgressService.isRunning()) {
      throw new ConflictException('Import or reindex is already running');
    }

    this.importProgressService.start();

    try {
      const result = await this.csvImportService.importFromCsv(command.fileBuffer);
      await this.reindexWithProgress();
      this.importProgressService.done();
      return result;
    } catch (error) {
      this.importProgressService.fail();
      throw error;
    }
  }

  /**
   * Запускает переиндексацию и переносит её процент в общий прогресс импорта.
   */
  private async reindexWithProgress(): Promise<void> {
    this.importProgressService.setStage('reindexing');
    this.importProgressService.setPercent(85);

    const progressTimer = setInterval(() => {
      const reindexProgress = this.reindexProgressService.getProgress();
      if (reindexProgress.status === 'running' || reindexProgress.status === 'done') {
        this.importProgressService.setPercent(85 + Math.round(reindexProgress.percent * 0.15));
      }
    }, 200);

    try {
      await this.commandBus.execute(new ReIndexSearchCommand());
    } finally {
      clearInterval(progressTimer);
    }
  }
}
