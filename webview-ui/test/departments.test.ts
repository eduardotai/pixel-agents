/**
 * Unit tests for the pure department zone helpers.
 *
 * Departments are spatial regions of the single office grid; an agent's
 * department is DERIVED from which department's bounds contain its seat tile.
 *
 * Run with: npm test
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  departmentForBackend,
  departmentOfSeat,
  departmentOfTile,
  dropSeatCandidates,
  seatsInDepartment,
  tileInDepartment,
} from '../src/office/layout/departments.ts';
import type { Department, Seat } from '../src/office/types.ts';
import { Direction } from '../src/office/types.ts';

const claude: Department = {
  id: 'claude-code',
  name: 'Claude Code',
  bounds: { col: 0, row: 0, cols: 5, rows: 5 },
  color: { h: 200, s: 50, b: 50, c: 0 },
  backendSource: 'claude-code',
};

const cursor: Department = {
  id: 'cursor',
  name: 'Cursor',
  bounds: { col: 5, row: 0, cols: 5, rows: 5 },
  color: { h: 100, s: 50, b: 50, c: 0 },
  backendSource: 'cursor',
};

const departments = [claude, cursor];

function makeSeat(col: number, row: number): Seat {
  return {
    uid: `${col},${row}`,
    seatCol: col,
    seatRow: row,
    facingDir: Direction.DOWN,
    assigned: false,
  };
}

test('tileInDepartment: true for a tile inside the bounds', () => {
  assert.equal(tileInDepartment(claude, 2, 3), true);
});

test('tileInDepartment: true on the top-left corner (inclusive)', () => {
  assert.equal(tileInDepartment(claude, 0, 0), true);
});

test('tileInDepartment: true on the bottom-right corner (inclusive)', () => {
  assert.equal(tileInDepartment(claude, 4, 4), true);
});

test('tileInDepartment: false one tile past the right edge (exclusive)', () => {
  assert.equal(tileInDepartment(claude, 5, 0), false);
});

test('tileInDepartment: false for a tile outside the bounds', () => {
  assert.equal(tileInDepartment(claude, 7, 7), false);
});

test('departmentOfTile: returns the id of the containing department', () => {
  assert.equal(departmentOfTile(departments, 2, 2), 'claude-code');
  assert.equal(departmentOfTile(departments, 6, 2), 'cursor');
});

test('departmentOfTile: returns null when no department contains the tile', () => {
  assert.equal(departmentOfTile(departments, 20, 20), null);
});

test('departmentOfSeat: derives the department from the seat tile', () => {
  assert.equal(departmentOfSeat(departments, makeSeat(1, 1)), 'claude-code');
  assert.equal(departmentOfSeat(departments, makeSeat(8, 1)), 'cursor');
});

test('departmentOfSeat: returns null for a null seat', () => {
  assert.equal(departmentOfSeat(departments, null), null);
});

test('seatsInDepartment: returns only seats whose tile is inside the department', () => {
  const seats = [makeSeat(1, 1), makeSeat(2, 2), makeSeat(6, 1), makeSeat(20, 20)];
  const result = seatsInDepartment(seats, claude);
  assert.deepEqual(
    result.map((s) => s.uid),
    ['1,1', '2,2'],
  );
});

test('departmentForBackend: returns the department whose backendSource matches', () => {
  assert.equal(departmentForBackend(departments, 'cursor')?.id, 'cursor');
  assert.equal(departmentForBackend(departments, 'claude-code')?.id, 'claude-code');
});

test('departmentForBackend: returns null for null backend or no match', () => {
  assert.equal(departmentForBackend(departments, null), null);
  assert.equal(departmentForBackend(departments, 'grok-local'), null);
});

test('dropSeatCandidates: prefers an explicit free seat under the cursor', () => {
  const seats = [
    { ...makeSeat(1, 1), uid: 'a', assigned: false },
    { ...makeSeat(2, 2), uid: 'b', assigned: false },
    { ...makeSeat(6, 1), uid: 'c', assigned: false },
  ];
  assert.deepEqual(dropSeatCandidates(departments, seats, 'a', 1, 1, null), ['a']);
});

test('dropSeatCandidates: skips occupied seat at cursor and falls back within department', () => {
  const seats = [
    { ...makeSeat(1, 1), uid: 'a', assigned: true },
    { ...makeSeat(2, 2), uid: 'b', assigned: false },
  ];
  assert.deepEqual(dropSeatCandidates(departments, seats, 'a', 1, 1, null), ['b']);
});

test('dropSeatCandidates: returns empty when only candidate is the current seat', () => {
  const seats = [{ ...makeSeat(2, 2), uid: 'b', assigned: false }];
  assert.deepEqual(dropSeatCandidates(departments, seats, 'b', 2, 2, 'b'), []);
});

test('dropSeatCandidates: falls back to free seats in the hovered department', () => {
  const seats = [
    { ...makeSeat(1, 1), uid: 'a', assigned: true },
    { ...makeSeat(2, 2), uid: 'b', assigned: false },
    { ...makeSeat(6, 1), uid: 'c', assigned: false },
  ];
  const result = dropSeatCandidates(departments, seats, null, 3, 3, 'a');
  assert.deepEqual(result, ['b']);
});
