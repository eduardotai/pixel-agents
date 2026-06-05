import { describe, expect, it } from 'vitest';

import { backendSourceFromProviderId } from '../src/backendSource.js';

describe('backendSourceFromProviderId', () => {
  it('maps the claude provider to the claude-code backend', () => {
    expect(backendSourceFromProviderId('claude')).toBe('claude-code');
  });

  it('returns undefined for an unknown provider', () => {
    expect(backendSourceFromProviderId('codex')).toBeUndefined();
  });

  it('returns undefined when providerId is undefined', () => {
    expect(backendSourceFromProviderId(undefined)).toBeUndefined();
  });
});
