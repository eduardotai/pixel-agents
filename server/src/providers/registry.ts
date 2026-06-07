import type { HookProvider } from '../../../core/src/provider.js';
import { claudeProvider } from './hook/claude/claude.js';
import { cursorProvider } from './hook/cursor/cursor.js';
import { grokProvider } from './hook/grok/grok.js';

export interface ProviderRegistry {
  /** Default provider for team features and unknown hook URL segments. */
  primary: HookProvider;
  byId: ReadonlyMap<string, HookProvider>;
  all: readonly HookProvider[];
}

export function createProviderRegistry(): ProviderRegistry {
  const all = [claudeProvider, cursorProvider, grokProvider] as const;
  return {
    primary: claudeProvider,
    all,
    byId: new Map(all.map((p) => [p.id, p])),
  };
}

export function resolveProvider(
  registry: ProviderRegistry,
  providerId: string | undefined,
): HookProvider {
  if (providerId && registry.byId.has(providerId)) {
    return registry.byId.get(providerId)!;
  }
  return registry.primary;
}
