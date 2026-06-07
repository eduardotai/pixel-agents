import type { BackendSource } from '../../core/src/messages.js';
import type { AgentState } from './types.js';

const PROVIDER_TO_BACKEND: Record<string, BackendSource> = {
  claude: 'claude-code',
  'claude-code': 'claude-code',
  cursor: 'cursor',
  grok: 'grok-local',
  'grok-local': 'grok-local',
};

/**
 * Map a provider id (set on AgentState, e.g. 'claude') to the Pixel HQ
 * BackendSource used for department spawn routing. Unknown providers return
 * undefined so the webview falls back to normal seat assignment.
 */
export function backendSourceFromProviderId(
  providerId: string | undefined,
): BackendSource | undefined {
  if (!providerId) {
    return undefined;
  }
  return PROVIDER_TO_BACKEND[providerId];
}

/** Infer provider id from a transcript file path (file-watcher heuristic). */
export function providerIdFromJsonlPath(jsonlFile: string | undefined): string | undefined {
  if (!jsonlFile) {
    return undefined;
  }
  const normalized = jsonlFile.replace(/\\/g, '/').toLowerCase();
  if (normalized.includes('/.claude/')) {
    return 'claude';
  }
  if (normalized.includes('/.cursor/')) {
    return 'cursor';
  }
  if (normalized.includes('/.grok/')) {
    return 'grok';
  }
  return undefined;
}

export function backendSourceFromJsonlPath(
  jsonlFile: string | undefined,
): BackendSource | undefined {
  return backendSourceFromProviderId(providerIdFromJsonlPath(jsonlFile));
}

/** Resolve backend for spawn routing: explicit providerId wins, then path inference. */
export function resolveBackendSource(agent: {
  providerId?: string;
  jsonlFile?: string;
}): BackendSource | undefined {
  return (
    backendSourceFromProviderId(agent.providerId) ?? backendSourceFromJsonlPath(agent.jsonlFile)
  );
}

/** Apply providerId on a new agent when not already set. */
export function applyInferredProviderId(agent: AgentState, explicitProviderId?: string): void {
  if (agent.providerId) {
    return;
  }
  agent.providerId = explicitProviderId ?? providerIdFromJsonlPath(agent.jsonlFile) ?? 'claude';
}

/** Fields broadcast to the webview on agentCreated. */
export function agentCreatedFields(agent: AgentState): {
  backendSource?: BackendSource;
} {
  const backendSource = resolveBackendSource(agent);
  return backendSource ? { backendSource } : {};
}
