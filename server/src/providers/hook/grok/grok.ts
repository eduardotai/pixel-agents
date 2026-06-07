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
  GROK_HOOK_EVENTS,
  GROK_HOOK_SCRIPT_NAME,
  GROK_TERMINAL_NAME_PREFIX,
  GROK_TOOL_DIR,
} from './constants.js';

const INSTALLER_CONFIG = {
  settingsPathParts: [GROK_TOOL_DIR, 'settings.json'],
  hookScriptMarker: GROK_HOOK_SCRIPT_NAME,
  hookEvents: GROK_HOOK_EVENTS,
  logLabel: 'Grok',
};

function hookScriptPath(): string {
  return path.join(os.homedir(), HOOK_SCRIPTS_DIR, GROK_HOOK_SCRIPT_NAME);
}

export const grokProvider: HookProvider = {
  kind: 'hook',
  id: 'grok',
  displayName: 'Grok Local',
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
  terminalNamePrefix: GROK_TERMINAL_NAME_PREFIX,

  getSessionDirs: (workspacePath) => [getProjectSessionDir(GROK_TOOL_DIR, workspacePath)],
  getAllSessionRoots: () => [getSessionRoot(GROK_TOOL_DIR)],
  sessionFilePattern: '*.jsonl',
};

export function copyGrokHookScript(extensionPath: string): void {
  copyBundledHookScript(extensionPath, GROK_HOOK_SCRIPT_NAME, HOOK_SCRIPTS_DIR);
}
