import * as os from 'os';
import * as path from 'path';

import type { HookProvider } from '../../../../../core/src/provider.js';
import { HOOK_SCRIPTS_DIR } from '../../../constants.js';
import { formatToolStatus } from '../claude/claude.js';
import { normalizeClaudeStyleHookEvent } from '../shared/claudeStyleHookNormalize.js';
import { getProjectSessionDir, getSessionRoot } from '../shared/sessionDirHelpers.js';
import {
  areSettingsHooksInstalled,
  copyBundledHookScript,
  installSettingsHooks,
  uninstallSettingsHooks,
} from '../shared/settingsHookInstaller.js';
import {
  CURSOR_HOOK_EVENTS,
  CURSOR_HOOK_SCRIPT_NAME,
  CURSOR_TERMINAL_NAME_PREFIX,
  CURSOR_TOOL_DIR,
} from './constants.js';

const INSTALLER_CONFIG = {
  settingsPathParts: [CURSOR_TOOL_DIR, 'settings.json'],
  hookScriptMarker: CURSOR_HOOK_SCRIPT_NAME,
  hookEvents: CURSOR_HOOK_EVENTS,
  logLabel: 'Cursor',
};

function hookScriptPath(): string {
  return path.join(os.homedir(), HOOK_SCRIPTS_DIR, CURSOR_HOOK_SCRIPT_NAME);
}

export const cursorProvider: HookProvider = {
  kind: 'hook',
  id: 'cursor',
  displayName: 'Cursor',
  protocolVersion: 1,

  normalizeHookEvent: normalizeClaudeStyleHookEvent,

  installHooks: async () => {
    installSettingsHooks(INSTALLER_CONFIG, hookScriptPath());
  },
  uninstallHooks: async () => {
    uninstallSettingsHooks(INSTALLER_CONFIG);
  },
  areHooksInstalled: async () => areSettingsHooksInstalled(INSTALLER_CONFIG),

  formatToolStatus,
  permissionExemptTools: new Set(['Task', 'Agent']),
  subagentToolNames: new Set(['Task', 'Agent']),
  readingTools: new Set(['Read', 'Grep', 'Glob', 'WebFetch', 'WebSearch']),
  terminalNamePrefix: CURSOR_TERMINAL_NAME_PREFIX,

  getSessionDirs: (workspacePath) => [getProjectSessionDir(CURSOR_TOOL_DIR, workspacePath)],
  getAllSessionRoots: () => [getSessionRoot(CURSOR_TOOL_DIR)],
  sessionFilePattern: '*.jsonl',
};

export function copyCursorHookScript(extensionPath: string): void {
  copyBundledHookScript(extensionPath, CURSOR_HOOK_SCRIPT_NAME, HOOK_SCRIPTS_DIR);
}
