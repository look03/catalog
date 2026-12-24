export type ReindexProgressStatus = 'idle' | 'running' | 'done' | 'error';

export interface ReindexProgress {
  percent: number;
  status: ReindexProgressStatus;
}
