import * as path from 'path';

/**
 * Проверяет, что resolved-путь остаётся внутри корневой директории.
 * @param rootDir — разрешённый корень
 * @param targetPath — проверяемый путь
 * @returns абсолютный путь внутри корня
 */
export function resolveInsideRoot(rootDir: string, targetPath: string): string {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetPath);

  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Path is outside of the allowed directory');
  }

  return resolvedTarget;
}
