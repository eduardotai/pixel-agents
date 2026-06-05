/**
 * Pure department zone helpers.
 *
 * Departments are spatial regions (tile-space) of the single office grid.
 * An agent's department is DERIVED from which department's bounds contain its
 * seat tile — it is never stored independently, so it can never drift from the
 * agent's actual position.
 */

import type { BackendSource, Department, Seat } from '../types.js';

/** Whether a tile (col, row) falls inside a department's bounds (top-left inclusive, bottom-right exclusive). */
export function tileInDepartment(dept: Department, col: number, row: number): boolean {
  const { bounds } = dept;
  return (
    col >= bounds.col &&
    col < bounds.col + bounds.cols &&
    row >= bounds.row &&
    row < bounds.row + bounds.rows
  );
}

/** The id of the first department containing the tile, or null if none. */
export function departmentOfTile(
  departments: Department[],
  col: number,
  row: number,
): string | null {
  for (const dept of departments) {
    if (tileInDepartment(dept, col, row)) {
      return dept.id;
    }
  }
  return null;
}

/** The id of the department containing a seat's tile, or null (also null for a null seat). */
export function departmentOfSeat(departments: Department[], seat: Seat | null): string | null {
  if (!seat) {
    return null;
  }
  return departmentOfTile(departments, seat.seatCol, seat.seatRow);
}

/** All seats whose tile falls inside the given department. */
export function seatsInDepartment(seats: Seat[], dept: Department): Seat[] {
  return seats.filter((seat) => tileInDepartment(dept, seat.seatCol, seat.seatRow));
}

/** The department a backend's new sessions spawn into, or null (null backend / no match). */
export function departmentForBackend(
  departments: Department[],
  backendSource: BackendSource | null,
): Department | null {
  if (!backendSource) {
    return null;
  }
  return departments.find((d) => d.backendSource === backendSource) ?? null;
}
