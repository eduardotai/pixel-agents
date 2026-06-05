import type { BackendSource } from '../../core/src/messages.js';

/**
 * Map a provider id (set on AgentState, e.g. 'claude') to the Pixel HQ
 * BackendSource used for department spawn routing. Unknown providers return
 * undefined so the webview falls back to normal seat assignment.
 */
export function backendSourceFromProviderId(
  providerId: string | undefined,
): BackendSource | undefined {
  switch (providerId) {
    case 'claude':
      return 'claude-code';
    default:
      return undefined;
  }
}
