import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import type {
  BackendSource,
  HQState,
  OfficeLayout,
  PersistedHqAgent,
} from '../../core/src/schemas.js';
import { HQ_STATE_FILE_NAME, LAYOUT_FILE_DIR } from './constants.js';
import { readLayoutFromFile } from './layoutPersistence.js';

function getHqStateFilePath(): string {
  return path.join(os.homedir(), LAYOUT_FILE_DIR, HQ_STATE_FILE_NAME);
}

function emptyHqState(layout: OfficeLayout): HQState {
  return { version: 1, layout, agents: {} };
}

export function readHqState(): HQState | null {
  const filePath = getHqStateFilePath();
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as HQState;
    if (raw.version !== 1 || !raw.layout || typeof raw.agents !== 'object') return null;
    return raw;
  } catch (err) {
    console.error('[Pixel HQ] Failed to read hq-state.json:', err);
    return null;
  }
}

export function writeHqState(state: HQState): void {
  const filePath = getHqStateFilePath();
  const dir = path.dirname(filePath);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const json = JSON.stringify(state, null, 2);
    const tmpPath = filePath + '.tmp';
    fs.writeFileSync(tmpPath, json, 'utf-8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    console.error('[Pixel HQ] Failed to write hq-state.json:', err);
  }
}

/** Build HQ agent records from webview seat assignments. */
export function seatsToHqAgents(
  seats: Record<
    string,
    { palette?: number; hueShift?: number; seatId?: string | null; backendSource?: BackendSource }
  >,
): Record<number, PersistedHqAgent> {
  const agents: Record<number, PersistedHqAgent> = {};
  for (const [idStr, seat] of Object.entries(seats)) {
    const id = Number(idStr);
    if (!Number.isFinite(id)) continue;
    agents[id] = {
      id,
      backendSource: seat.backendSource ?? null,
      seatId: seat.seatId ?? null,
      palette: seat.palette ?? 0,
      hueShift: seat.hueShift ?? 0,
    };
  }
  return agents;
}

/** Merge a new layout into hq-state (creates file from legacy sources when missing). */
export function updateHqLayout(layout: OfficeLayout): void {
  const existing = readHqState() ?? migrateHqStateFromLegacy();
  const base = existing ?? emptyHqState(layout);
  writeHqState({ ...base, layout });
}

/** Merge agent seat assignments into hq-state. */
export function updateHqAgents(
  seats: Record<
    string,
    { palette?: number; hueShift?: number; seatId?: string | null; backendSource?: BackendSource }
  >,
): void {
  const layout =
    readHqState()?.layout ??
    (readLayoutFromFile() as OfficeLayout | null) ??
    ({ version: 1, cols: 0, rows: 0, tiles: [], furniture: [] } as OfficeLayout);
  const existing = readHqState() ?? migrateHqStateFromLegacy() ?? emptyHqState(layout);
  writeHqState({
    ...existing,
    layout: existing.layout ?? layout,
    agents: { ...existing.agents, ...seatsToHqAgents(seats) },
  });
}

/**
 * One-time migration: assemble hq-state from layout.json + adapter seat file when
 * hq-state.json does not exist yet.
 */
export function migrateHqStateFromLegacy(
  adapterSeats?: Record<
    string,
    { palette?: number; hueShift?: number; seatId?: string | null; backendSource?: BackendSource }
  >,
): HQState | null {
  const layoutRaw = readLayoutFromFile();
  if (!layoutRaw || layoutRaw.version !== 1) return null;
  const layout = layoutRaw as unknown as OfficeLayout;
  const agents = adapterSeats ? seatsToHqAgents(adapterSeats) : {};
  const state: HQState = { version: 1, layout, agents };
  writeHqState(state);
  console.log('[Pixel HQ] Migrated legacy layout + seats → hq-state.json');
  return state;
}

/** Layout for boot: prefer hq-state, fall back to layout.json. */
export function loadLayoutForBoot(
  defaultLayout?: Record<string, unknown> | null,
): Record<string, unknown> | null {
  const fromHq = readHqState()?.layout;
  if (fromHq && fromHq.version === 1) {
    return fromHq as unknown as Record<string, unknown>;
  }
  return readLayoutFromFile() ?? defaultLayout ?? null;
}

/** Agent meta for existingAgents: hq-state agents merged over adapter seats. */
export function loadAgentMetaForBoot(
  adapterSeats: Record<
    string,
    { palette?: number; hueShift?: number; seatId?: string | null; backendSource?: BackendSource }
  >,
): Record<
  string,
  { palette?: number; hueShift?: number; seatId?: string | null; backendSource?: BackendSource }
> {
  let hq = readHqState();
  if (!hq) {
    hq = migrateHqStateFromLegacy(adapterSeats);
  }
  if (!hq) return adapterSeats;

  const merged = { ...adapterSeats };
  for (const [idStr, agent] of Object.entries(hq.agents) as Array<[string, PersistedHqAgent]>) {
    merged[idStr] = {
      palette: agent.palette,
      hueShift: agent.hueShift,
      seatId: agent.seatId,
      backendSource: agent.backendSource ?? undefined,
    };
  }
  return merged;
}
