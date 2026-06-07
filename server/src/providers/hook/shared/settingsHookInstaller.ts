import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

/** Shared Claude-style hooks config shape used by several AI CLIs. */
interface HookEntry {
  matcher: string;
  hooks: Array<{
    type: string;
    command: string;
    timeout?: number;
  }>;
}

interface SettingsWithHooks {
  hooks?: Record<string, HookEntry[]>;
  [key: string]: unknown;
}

export interface SettingsHookInstallerConfig {
  /** e.g. ['.cursor', 'settings.json'] */
  settingsPathParts: string[];
  hookScriptMarker: string;
  hookEvents: readonly string[];
  logLabel: string;
}

function getSettingsPath(parts: string[]): string {
  return path.join(os.homedir(), ...parts);
}

function readSettings(parts: string[]): SettingsWithHooks {
  const settingsPath = getSettingsPath(parts);
  try {
    if (fs.existsSync(settingsPath)) {
      return JSON.parse(fs.readFileSync(settingsPath, 'utf-8')) as SettingsWithHooks;
    }
  } catch (e) {
    console.error(`[Pixel Agents] Failed to read ${settingsPath}: ${e}`);
  }
  return {};
}

function writeSettings(parts: string[], settings: SettingsWithHooks): void {
  const settingsPath = getSettingsPath(parts);
  const dir = path.dirname(settingsPath);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = settingsPath + '.pixel-agents-tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(settings, null, 2), 'utf-8');
    fs.renameSync(tmpPath, settingsPath);
  } catch (e) {
    console.error(`[Pixel Agents] Failed to write ${settingsPath}: ${e}`);
  }
}

function isOurHookEntry(entry: HookEntry, marker: string): boolean {
  return entry.hooks.some((h) => h.command.includes(marker));
}

function makeHookEntry(scriptPath: string): HookEntry {
  return {
    matcher: '',
    hooks: [{ type: 'command', command: `node "${scriptPath}"`, timeout: 5 }],
  };
}

export function areSettingsHooksInstalled(config: SettingsHookInstallerConfig): boolean {
  const settings = readSettings(config.settingsPathParts);
  if (!settings.hooks) return false;
  return config.hookEvents.every((event) => {
    const entries = settings.hooks?.[event];
    return (
      Array.isArray(entries) && entries.some((e) => isOurHookEntry(e, config.hookScriptMarker))
    );
  });
}

export function installSettingsHooks(
  config: SettingsHookInstallerConfig,
  hookScriptPath: string,
): void {
  const settings = readSettings(config.settingsPathParts);
  if (!settings.hooks) settings.hooks = {};

  let changed = false;
  for (const event of config.hookEvents) {
    if (!Array.isArray(settings.hooks[event])) {
      settings.hooks[event] = [];
    }
    const entries = settings.hooks[event];
    const filtered = entries.filter((e) => !isOurHookEntry(e, config.hookScriptMarker));
    filtered.push(makeHookEntry(hookScriptPath));
    if (JSON.stringify(filtered) !== JSON.stringify(entries)) {
      settings.hooks[event] = filtered;
      changed = true;
    }
  }

  if (changed) {
    writeSettings(config.settingsPathParts, settings);
    console.log(`[Pixel Agents] Hooks installed for ${config.logLabel}`);
  }
}

export function uninstallSettingsHooks(config: SettingsHookInstallerConfig): void {
  const settings = readSettings(config.settingsPathParts);
  if (!settings.hooks) return;

  let changed = false;
  for (const event of Object.keys(settings.hooks)) {
    const entries = settings.hooks[event];
    if (!Array.isArray(entries)) continue;
    const filtered = entries.filter((e) => !isOurHookEntry(e, config.hookScriptMarker));
    if (filtered.length !== entries.length) {
      settings.hooks[event] = filtered;
      changed = true;
    }
    if (settings.hooks[event].length === 0) {
      delete settings.hooks[event];
    }
  }
  if (Object.keys(settings.hooks).length === 0) {
    delete settings.hooks;
  }

  if (changed) {
    writeSettings(config.settingsPathParts, settings);
    console.log(`[Pixel Agents] Hooks removed for ${config.logLabel}`);
  }
}

export function copyBundledHookScript(
  extensionPath: string,
  scriptFileName: string,
  destSubdir: string,
): void {
  const src = path.join(extensionPath, 'dist', 'hooks', scriptFileName);
  const dst = path.join(os.homedir(), destSubdir, scriptFileName);
  const dstDir = path.dirname(dst);
  try {
    if (!fs.existsSync(dstDir)) {
      fs.mkdirSync(dstDir, { recursive: true, mode: 0o700 });
    }
    if (!fs.existsSync(src)) {
      console.warn(`[Pixel Agents] Hook script not found at ${src}`);
      return;
    }
    fs.copyFileSync(src, dst);
    fs.chmodSync(dst, 0o700);
    console.log(`[Pixel Agents] Hook script installed at ${dst}`);
  } catch (e) {
    console.error(`[Pixel Agents] Failed to copy hook script: ${e}`);
  }
}
