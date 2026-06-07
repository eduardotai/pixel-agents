/**
 * Provider registry: re-exports all bundled providers.
 */

export { claudeProvider } from './hook/claude/claude.js';
export { copyHookScript } from './hook/claude/claudeHookInstaller.js';
export { copyCursorHookScript, cursorProvider } from './hook/cursor/cursor.js';
export { copyGrokHookScript, grokProvider } from './hook/grok/grok.js';
export type { ProviderRegistry } from './registry.js';
export { createProviderRegistry, resolveProvider } from './registry.js';

import { claudeProvider } from './hook/claude/claude.js';
import { copyHookScript } from './hook/claude/claudeHookInstaller.js';
import { copyCursorHookScript, cursorProvider } from './hook/cursor/cursor.js';
import { copyGrokHookScript, grokProvider } from './hook/grok/grok.js';

/** Install all bundled hook scripts to ~/.pixel-agents/hooks/ */
export function copyAllHookScripts(extensionPath: string): void {
  copyHookScript(extensionPath);
  copyCursorHookScript(extensionPath);
  copyGrokHookScript(extensionPath);
}

/** Install hooks into each provider's settings file. */
export async function installAllProviderHooks(serverUrl: string, authToken: string): Promise<void> {
  await claudeProvider.installHooks(serverUrl, authToken);
  await cursorProvider.installHooks(serverUrl, authToken);
  await grokProvider.installHooks(serverUrl, authToken);
}

export async function uninstallAllProviderHooks(): Promise<void> {
  await claudeProvider.uninstallHooks();
  await cursorProvider.uninstallHooks();
  await grokProvider.uninstallHooks();
}
