import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { OfficeLayout } from '../../core/src/schemas.js';
import { HQ_STATE_FILE_NAME, LAYOUT_FILE_DIR, LAYOUT_FILE_NAME } from '../src/constants.js';
import {
  loadAgentMetaForBoot,
  loadLayoutForBoot,
  migrateHqStateFromLegacy,
  readHqState,
  seatsToHqAgents,
  updateHqAgents,
  updateHqLayout,
  writeHqState,
} from '../src/hqPersistence.js';

describe('hqPersistence', () => {
  let tempHome: string;
  let originalHome: string | undefined;

  const sampleLayout = {
    version: 1,
    cols: 4,
    rows: 3,
    tiles: Array(12).fill(0),
    furniture: [],
    departments: [
      {
        id: 'eng',
        name: 'Engineering',
        backendSource: 'claude-code',
        bounds: { col: 0, row: 0, cols: 4, rows: 3 },
        color: { h: 200, s: 50, b: 0, c: 0 },
      },
    ],
  } as OfficeLayout;

  beforeEach(() => {
    tempHome = fs.mkdtempSync(path.join(os.tmpdir(), 'pxl-hq-test-'));
    originalHome = process.env.HOME;
    process.env.HOME = tempHome;
  });

  afterEach(() => {
    if (originalHome === undefined) {
      delete process.env.HOME;
    } else {
      process.env.HOME = originalHome;
    }
    fs.rmSync(tempHome, { recursive: true, force: true });
  });

  function hqPath(): string {
    return path.join(tempHome, LAYOUT_FILE_DIR, HQ_STATE_FILE_NAME);
  }

  function layoutPath(): string {
    return path.join(tempHome, LAYOUT_FILE_DIR, LAYOUT_FILE_NAME);
  }

  it('seatsToHqAgents maps seat records to HQ agent records', () => {
    const agents = seatsToHqAgents({
      '1': { palette: 2, hueShift: 45, seatId: 'chair-1', backendSource: 'cursor' },
      '2': { palette: 0, hueShift: 0, seatId: null },
    });
    expect(agents[1]).toEqual({
      id: 1,
      backendSource: 'cursor',
      seatId: 'chair-1',
      palette: 2,
      hueShift: 45,
    });
    expect(agents[2].backendSource).toBeNull();
  });

  it('updateHqLayout writes layout to hq-state.json', () => {
    updateHqLayout(sampleLayout);
    const state = readHqState();
    expect(state?.layout.cols).toBe(4);
    expect(fs.existsSync(hqPath())).toBe(true);
  });

  it('updateHqAgents merges agent meta into hq-state', () => {
    writeHqState({ version: 1, layout: sampleLayout, agents: {} });
    updateHqAgents({
      '3': { palette: 1, hueShift: 90, seatId: 'seat-a', backendSource: 'grok-local' },
    });
    const state = readHqState();
    expect(state?.agents[3]).toEqual({
      id: 3,
      backendSource: 'grok-local',
      seatId: 'seat-a',
      palette: 1,
      hueShift: 90,
    });
  });

  it('migrateHqStateFromLegacy builds hq-state from layout.json + adapter seats', () => {
    const dir = path.join(tempHome, LAYOUT_FILE_DIR);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(layoutPath(), JSON.stringify(sampleLayout), 'utf-8');

    const migrated = migrateHqStateFromLegacy({
      '1': { palette: 0, hueShift: 0, seatId: 's1', backendSource: 'claude-code' },
    });

    expect(migrated?.layout.cols).toBe(4);
    expect(migrated?.agents[1].backendSource).toBe('claude-code');
    expect(fs.existsSync(hqPath())).toBe(true);
  });

  it('loadLayoutForBoot prefers hq-state over layout.json', () => {
    const dir = path.join(tempHome, LAYOUT_FILE_DIR);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(layoutPath(), JSON.stringify({ ...sampleLayout, cols: 99 }), 'utf-8');
    writeHqState({ version: 1, layout: sampleLayout, agents: {} });

    const layout = loadLayoutForBoot();
    expect(layout?.cols).toBe(4);
  });

  it('loadAgentMetaForBoot merges hq-state agents over adapter seats', () => {
    writeHqState({
      version: 1,
      layout: sampleLayout,
      agents: {
        1: {
          id: 1,
          backendSource: 'cursor',
          seatId: 'hq-seat',
          palette: 3,
          hueShift: 120,
        },
      },
    });

    const merged = loadAgentMetaForBoot({
      '1': { palette: 0, hueShift: 0, seatId: 'adapter-seat', backendSource: 'claude-code' },
      '2': { palette: 1, hueShift: 0, seatId: null },
    });

    expect(merged['1']).toEqual({
      palette: 3,
      hueShift: 120,
      seatId: 'hq-seat',
      backendSource: 'cursor',
    });
    expect(merged['2']).toEqual({ palette: 1, hueShift: 0, seatId: null });
  });
});
