export const CURSOR_HOOK_SCRIPT_NAME = 'cursor-hook.js';
export const CURSOR_TERMINAL_NAME_PREFIX = 'Cursor';
export const CURSOR_TOOL_DIR = '.cursor';

/** Same event set as Claude Code — Cursor Agent uses a compatible hooks API. */
export const CURSOR_HOOK_EVENTS = [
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
