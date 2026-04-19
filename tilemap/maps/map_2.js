// Map 2 — Underground. Medium level: low brick ceiling, pit gaps in the
// floor, multiple underworld pipes of varying heights, brick pillars that
// force tighter jumps.
//
// The grid is authored row-by-row using small helpers (`row`, `fill`,
// `pipe`) so that each row is guaranteed to have exactly `COLUMNS`
// characters. The tiles array matches what you see on screen:
// top-left = (0,0), bottom = ground.

import { createTileMap } from '../tilemap.js';

const COLUMNS = 90;
const ROWS = 25;

// Tile IDs (from tileset.js)
const EMPTY   = 0;
const U_GRND  = 4;
const U_BRICK = 5;
const U_BR2   = 6;
const UPIPE_TL = 13, UPIPE_TR = 14, UPIPE_BL = 15, UPIPE_BR = 16;

// Build a blank grid, then stamp features onto it.
const grid = Array.from({ length: ROWS }, () => new Array(COLUMNS).fill(EMPTY));

// Brick ceiling across the whole top row.
for (let c = 0; c < COLUMNS; c++) grid[0][c] = U_BRICK;

// Brick pillars dropping from the ceiling at regular intervals.
const pillarCols = [10, 25, 40, 55, 70];
for (const c of pillarCols) {
    grid[7][c] = U_BRICK;
    grid[8][c] = U_BRICK;
    grid[9][c] = U_BR2;
}

// Floating brick platforms at mid-height.
const stamps = [
    // [col0, row0, col1, row1, id]
    [11, 11, 13, 11, U_BRICK],
    [42, 11, 44, 11, U_BRICK],
    [65, 11, 67, 11, U_BRICK],
    [19, 13, 21, 13, U_BRICK],
    [36, 13, 38, 13, U_BRICK],
    [63, 13, 64, 13, U_BRICK],
    [76, 13, 78, 13, U_BRICK],
];
for (const [c0, r0, c1, r1, id] of stamps) {
    for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) grid[r][c] = id;
}

// Pipes: 2 cols wide. args: (col, topRow, bodyRows).
function pipe(col, topRow, bodyRows) {
    grid[topRow][col]     = UPIPE_TL;
    grid[topRow][col + 1] = UPIPE_TR;
    for (let k = 1; k <= bodyRows; k++) {
        grid[topRow + k][col]     = UPIPE_BL;
        grid[topRow + k][col + 1] = UPIPE_BR;
    }
}
pipe(8,  17, 5);  // left tall pipe
pipe(19, 18, 4);  // mid-left short
pipe(36, 19, 3);  // mid very short
pipe(43, 17, 5);  // mid-right tall
pipe(61, 18, 4);  // right short
pipe(76, 17, 5);  // end tall

// Ground with two pit gaps.
for (let r = 23; r <= 24; r++) {
    for (let c = 0; c < COLUMNS; c++) grid[r][c] = U_GRND;
    // Pit 1: cols 19..23
    for (let c = 19; c <= 23; c++) grid[r][c] = EMPTY;
    // Pit 2: cols 50..55
    for (let c = 50; c <= 55; c++) grid[r][c] = EMPTY;
}

const tiles = grid.flat();

const entities = {
    blocks: [
        { x:  4 * 32, y: 16 * 32, type: 'question', content: 'mushroom' },
        { x:  5 * 32, y: 16 * 32, type: 'underworld_brick_1' },
        { x: 20 * 32, y: 14 * 32, type: 'question', content: 'coin' },
        { x: 35 * 32, y: 14 * 32, type: 'question', content: 'star' },
        { x: 50 * 32, y: 14 * 32, type: 'question', content: 'fireflower' },
        { x: 64 * 32, y: 14 * 32, type: 'question', content: 'coin' },
        { x: 86 * 32, y: 20 * 32, width: 128, type: 'goal' },
    ],
    enemies: [
        { x:  6 * 32, y: 22 * 32, direction:  1, type: 'goomba' },
        { x: 15 * 32, y: 22 * 32, direction: -1, type: 'koopa' },
        { x: 30 * 32, y: 22 * 32, direction:  1, type: 'goomba' },
        { x: 40 * 32, y: 22 * 32, direction: -1, type: 'koopa' },
        { x: 59 * 32, y: 22 * 32, direction:  1, type: 'goomba' },
        { x: 70 * 32, y: 22 * 32, direction: -1, type: 'koopa' },
        { x: 80 * 32, y: 22 * 32, direction:  1, type: 'goomba' },
    ],
    coins: [
        { x: 12 * 32, y: 10 * 32 }, { x: 13 * 32, y: 10 * 32 }, { x: 14 * 32, y: 10 * 32 },
        { x: 21 * 32, y: 12 * 32 }, { x: 22 * 32, y: 12 * 32 },
        { x: 37 * 32, y: 12 * 32 }, { x: 38 * 32, y: 12 * 32 },
        { x: 52 * 32, y: 10 * 32 }, { x: 53 * 32, y: 10 * 32 },
        { x: 65 * 32, y: 12 * 32 }, { x: 66 * 32, y: 12 * 32 },
        { x: 75 * 32, y: 12 * 32 }, { x: 76 * 32, y: 12 * 32 },
        { x: 20 * 32, y: 22 * 32 }, { x: 21 * 32, y: 22 * 32 }, { x: 22 * 32, y: 22 * 32 },
        { x: 52 * 32, y: 22 * 32 }, { x: 53 * 32, y: 22 * 32 }, { x: 54 * 32, y: 22 * 32 },
    ],
    powerUps: [
        { x: 50 * 32, y: 13 * 32, type: 'fireflower' },
    ],
};

export const map2 = createTileMap({
    columns: COLUMNS,
    rows: ROWS,
    theme: 'underground',
    tiles,
    entities,
});
