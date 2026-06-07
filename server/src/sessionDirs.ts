import * as os from 'os';
import * as path from 'path';

/** Session transcript roots for each supported AI backend (global discovery). */
export function getAllBackendSessionRoots(): string[] {
  const home = os.homedir();
  return [
    path.join(home, '.claude', 'projects'),
    path.join(home, '.cursor', 'projects'),
    path.join(home, '.grok', 'projects'),
  ];
}

/**
 * Given a Claude (or any backend) project hash dir, register the parallel
 * session dirs for other backends that use the same workspace hash.
 */
export function siblingBackendSessionDirs(projectDir: string): string[] {
  const hash = path.basename(projectDir);
  const home = os.homedir();
  return [
    projectDir,
    path.join(home, '.cursor', 'projects', hash),
    path.join(home, '.grok', 'projects', hash),
  ];
}
