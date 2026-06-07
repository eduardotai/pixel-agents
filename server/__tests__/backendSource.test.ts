import { describe, expect, it } from 'vitest';

import {
  agentCreatedFields,
  backendSourceFromJsonlPath,
  backendSourceFromProviderId,
  providerIdFromJsonlPath,
  resolveBackendSource,
} from '../src/backendSource.js';
import type { AgentState } from '../src/types.js';

describe('backendSourceFromProviderId', () => {
  it('maps the claude provider to the claude-code backend', () => {
    expect(backendSourceFromProviderId('claude')).toBe('claude-code');
  });

  it('maps cursor and grok providers', () => {
    expect(backendSourceFromProviderId('cursor')).toBe('cursor');
    expect(backendSourceFromProviderId('grok')).toBe('grok-local');
  });

  it('returns undefined for an unknown provider', () => {
    expect(backendSourceFromProviderId('codex')).toBeUndefined();
  });

  it('returns undefined when providerId is undefined', () => {
    expect(backendSourceFromProviderId(undefined)).toBeUndefined();
  });
});

describe('providerIdFromJsonlPath', () => {
  it('infers claude from ~/.claude/projects paths', () => {
    expect(providerIdFromJsonlPath('/home/user/.claude/projects/foo/bar.jsonl')).toBe('claude');
  });

  it('infers cursor from ~/.cursor/projects paths', () => {
    expect(providerIdFromJsonlPath('C:\\Users\\x\\.cursor\\projects\\foo\\bar.jsonl')).toBe(
      'cursor',
    );
  });

  it('infers grok from ~/.grok/projects paths', () => {
    expect(providerIdFromJsonlPath('/home/user/.grok/projects/foo/bar.jsonl')).toBe('grok');
  });
});

describe('resolveBackendSource', () => {
  it('prefers explicit providerId over path inference', () => {
    const agent = {
      providerId: 'cursor',
      jsonlFile: '/home/user/.claude/projects/foo/bar.jsonl',
    };
    expect(resolveBackendSource(agent)).toBe('cursor');
  });

  it('falls back to jsonl path when providerId is missing', () => {
    expect(resolveBackendSource({ jsonlFile: '/home/user/.cursor/projects/foo/bar.jsonl' })).toBe(
      'cursor',
    );
  });
});

describe('agentCreatedFields', () => {
  it('includes backendSource when resolvable', () => {
    const agent = { providerId: 'grok' } as AgentState;
    expect(agentCreatedFields(agent)).toEqual({ backendSource: 'grok-local' });
  });

  it('returns empty when backend is unknown', () => {
    const agent = { providerId: 'codex' } as AgentState;
    expect(agentCreatedFields(agent)).toEqual({});
  });
});

describe('backendSourceFromJsonlPath', () => {
  it('maps cursor paths to the cursor backend', () => {
    expect(backendSourceFromJsonlPath('/home/user/.cursor/projects/x/s.jsonl')).toBe('cursor');
  });
});
