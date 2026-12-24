export type ImportProgressStatus = 'idle' | 'running' | 'done' | 'error';
export type ImportProgressStage = 'idle' | 'importing' | 'reindexing';

export interface ImportProgress {
  percent: number;
  status: ImportProgressStatus;
  stage: ImportProgressStage;
}
