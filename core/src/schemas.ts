/**
 * Shared data types used across extension, server, and webview.
 * Extracted from src/types.ts, webview-ui/src/office/types.ts, shared/assets/types.ts.
 */

// ── Agent State ──────────────────────────────────────────────

/** Persisted agent data (survives F5 reload / restart) */
export interface PersistedAgent {
  id: number;
  sessionId?: string;
  terminalName: string;
  isExternal?: boolean;
  jsonlFile: string;
  projectDir: string;
  folderName?: string;
  teamName?: string;
  agentName?: string;
  isTeamLead?: boolean;
  leadAgentId?: number;
  teamUsesTmux?: boolean;
}

/** AI backend that an agent originates from. Drives spawn routing to departments. */
export type BackendSource = 'claude-code' | 'cursor' | 'grok-local';

/** Agent seat assignment with visual identity */
export interface AgentMeta {
  palette: number;
  hueShift: number;
  seatId: string | null;
  /** Which backend spawned this agent. Department is derived from seatId, not stored here. */
  backendSource?: BackendSource;
}

// ── Layout ───────────────────────────────────────────────────

/** Color value for floor/wall/furniture colorization */
export interface ColorValue {
  h: number;
  s: number;
  b: number;
  c: number;
  colorize?: boolean;
}

/** A placed furniture item in the layout */
export interface PlacedFurniture {
  type: string;
  uid: string;
  col: number;
  row: number;
  color?: ColorValue;
}

/** Floor color for a specific tile */
export interface FloorColor {
  tileIndex: number;
  pattern: number;
  h: number;
  s: number;
  b: number;
  c: number;
  colorize?: boolean;
}

/**
 * A themed zone of the single office grid. Departments are spatial regions
 * (tile-space, NOT pixels). An agent's department is DERIVED from which
 * department's bounds contain its seat tile, never stored independently.
 */
export interface Department {
  /** Stable key, e.g. 'claude-code' */
  id: string;
  /** Display label, e.g. 'Claude Code' */
  name: string;
  /** Tile-space rectangle within the office grid */
  bounds: { col: number; row: number; cols: number; rows: number };
  /** Accent color for floor tint / label / drag highlight */
  color: ColorValue;
  /** New sessions from this backend spawn here. null = manual-only department. */
  backendSource: BackendSource | null;
}

/** Complete office layout data */
export interface OfficeLayout {
  version: number;
  cols: number;
  rows: number;
  tiles: number[];
  furniture: PlacedFurniture[];
  tileColors?: FloorColor[];
  /** Themed zones of the office. Optional for back-compat with pre-HQ layouts. */
  departments?: Department[];
}

// ── Pixel HQ Global State ────────────────────────────────────

/** Per-agent persisted state in an HQ snapshot. departmentId is derived from seatId. */
export interface PersistedHqAgent {
  id: number;
  backendSource: BackendSource | null;
  /** Seat uid; the department it belongs to is derived from the layout. null = unseated. */
  seatId: string | null;
  palette: number;
  hueShift: number;
}

/**
 * In-memory aggregate the webview reconstructs on boot: the office layout
 * (which carries departments) plus per-agent placement. For MVP this is
 * assembled from the existing layout + agent-meta persistence channels rather
 * than a single file.
 */
export interface HQState {
  version: 1;
  layout: OfficeLayout;
  agents: Record<number, PersistedHqAgent>;
}

// ── Sprites & Assets ─────────────────────────────────────────

/** 2D array of hex color strings: '' = transparent, '#RRGGBB' = opaque, '#RRGGBBAA' = semi-transparent */
export type SpriteData = string[][];

/** Furniture catalog entry (from furniture-catalog.json) */
export interface FurnitureCatalogEntry {
  id: string;
  name: string;
  label: string;
  category: string;
  footprintW: number;
  footprintH: number;
  isDesk: boolean;
  canPlaceOnWalls: boolean;
  groupId?: string;
  canPlaceOnSurfaces?: boolean;
  backgroundTiles?: number;
  orientation?: string;
  state?: string;
  mirrorSide?: boolean;
  rotationScheme?: string;
  animationGroup?: string;
  frame?: number;
}

// ── Hook Events ──────────────────────────────────────────────

/** Raw hook event received from any provider's hook script via HTTP server */
export interface HookEvent {
  hook_event_name: string;
  session_id: string;
  [key: string]: unknown;
}

// ── Disposable ───────────────────────────────────────────────

/** Generic disposable pattern (matches VS Code's Disposable) */
export interface Disposable {
  dispose(): void;
}
