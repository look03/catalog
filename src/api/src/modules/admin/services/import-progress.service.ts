import { Injectable } from '@nestjs/common';

export type ImportProgressStatus = 'idle' | 'running' | 'done' | 'error';
export type ImportProgressStage = 'idle' | 'importing' | 'reindexing';

export interface ImportProgress {
  percent: number;
  status: ImportProgressStatus;
  stage: ImportProgressStage;
}

@Injectable()
export class ImportProgressService {
  private percent = 0;
  private status: ImportProgressStatus = 'idle';
  private stage: ImportProgressStage = 'idle';

  /**
   * Возвращает текущий процент, статус и этап импорта CSV.
   */
  getProgress(): ImportProgress {
    return {
      percent: this.percent,
      status: this.status,
      stage: this.stage,
    };
  }

  /**
   * Помечает импорт как запущенный и сбрасывает процент.
   */
  start(): void {
    this.status = 'running';
    this.stage = 'importing';
    this.percent = 0;
  }

  /**
   * Обновляет этап импорта.
   * @param stage — текущий этап
   */
  setStage(stage: ImportProgressStage): void {
    this.stage = stage;
  }

  /**
   * Обновляет процент выполнения в диапазоне 0–100.
   * @param percent — текущий процент
   */
  setPercent(percent: number): void {
    this.percent = Math.max(0, Math.min(100, Math.round(percent)));
  }

  /**
   * Помечает импорт как успешно завершённый.
   */
  done(): void {
    this.status = 'done';
    this.stage = 'idle';
    this.percent = 100;
  }

  /**
   * Помечает импорт как завершившийся с ошибкой.
   */
  fail(): void {
    this.status = 'error';
    this.stage = 'idle';
  }

  /**
   * Проверяет, что импорт CSV уже выполняется.
   */
  isRunning(): boolean {
    return this.status === 'running';
  }
}
