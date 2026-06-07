export const GROK_HOOK_SCRIPT_NAME = 'grok-hook.js';
export const GROK_TERMINAL_NAME_PREFIX = 'Grok';
export const GROK_TOOL_DIR = '.grok';

export const GROK_HOOK_EVENTS = [
  'SessionStart',
  'SessionEnd',
  'Stop',
  'PermissionRequest',
  'Notification',
  'UserPromptSubmit',
  'PreToolUse',
  'PostToolUse',
  'PostToolUseFailure',
] as const;
