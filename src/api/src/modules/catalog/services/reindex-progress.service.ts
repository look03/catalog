import { Injectable } from '@nestjs/common';

export type ReindexProgressStatus = 'idle' | 'running' | 'done' | 'error';

export interface ReindexProgress {
  percent: number;
  status: ReindexProgressStatus;
}

@Injectable()
export class ReindexProgressService {
  private percent = 0;
  private status: ReindexProgressStatus = 'idle';

  /**
   * Возвращает текущий процент и статус переиндексации.
   */
  getProgress(): ReindexProgress {
    return {
      percent: this.percent,
      status: this.status,
    };
  }

  /**
   * Помечает переиндексацию как запущенную и сбрасывает процент.
   */
  start(): void {
    this.status = 'running';
    this.percent = 0;
  }

  /**
   * Обновляет процент выполнения в диапазоне 0–100.
   * @param percent — текущий процент
   */
  setPercent(percent: number): void {
    this.percent = Math.max(0, Math.min(100, Math.round(percent)));
  }

  /**
   * Помечает переиндексацию как успешно завершённую.
   */
  done(): void {
    this.status = 'done';
    this.percent = 100;
  }

  /**
   * Помечает переиндексацию как завершившуюся с ошибкой.
   */
  fail(): void {
    this.status = 'error';
  }

  /**
   * Проверяет, что переиндексация уже выполняется.
   */
  isRunning(): boolean {
    return this.status === 'running';
  }
}
