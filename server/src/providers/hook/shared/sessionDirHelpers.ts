import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { normalizeProjectPath } from '../../../../../core/src/normalizeProjectPath.js';

/** Session dir for a workspace under ~/.<tool>/projects/<hash>/ */
export function getProjectSessionDir(toolDirName: string, workspacePath: string): string {
  const dirName = normalizeProjectPath(workspacePath);
  const projectDir = path.join(os.homedir(), toolDirName, 'projects', dirName);

  if (fs.existsSync(projectDir)) return projectDir;

  const projectsRoot = path.join(os.homedir(), toolDirName, 'projects');
  try {
    if (fs.existsSync(projectsRoot)) {
      const lowerDirName = dirName.toLowerCase();
      const match = fs.readdirSync(projectsRoot).find((c) => c.toLowerCase() === lowerDirName);
      if (match) return path.join(projectsRoot, match);
    }
  } catch {
    /* ignore */
  }

  return projectDir;
}

export function getSessionRoot(toolDirName: string): string {
  return path.join(os.homedir(), toolDirName, 'projects');
}
