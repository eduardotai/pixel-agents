import type * as vscode from 'vscode';

import type { AgentStateStore } from './agentStateStore.js';
import type { AgentState } from './types.js';

function getTerminal(agent: AgentState): vscode.Terminal | undefined {
  return agent.terminalRef;
}

export function pauseAgent(agent: AgentState, store: AgentStateStore): boolean {
  const terminal = getTerminal(agent);
  if (!terminal) return false;
  terminal.sendText('\x03', false);
  agent.paused = true;
  store.broadcast({ type: 'agentStatus', id: agent.id, status: 'paused' });
  return true;
}

export function resumeAgent(agent: AgentState, store: AgentStateStore): boolean {
  const terminal = getTerminal(agent);
  if (!terminal) return false;
  terminal.show();
  agent.paused = false;
  store.broadcast({ type: 'agentStatus', id: agent.id, status: 'active' });
  return true;
}

export function delegateToAgent(
  agent: AgentState,
  prompt: string,
  store: AgentStateStore,
): boolean {
  const terminal = getTerminal(agent);
  if (!terminal || !prompt.trim()) return false;
  terminal.show();
  terminal.sendText(prompt.trim(), false);
  agent.paused = false;
  store.broadcast({ type: 'agentStatus', id: agent.id, status: 'active' });
  return true;
}
