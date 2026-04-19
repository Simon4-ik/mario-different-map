// Map 3 — Water. Hard level: land islands separated by water, with brick
// platforms hovering over the surface. The water surface (water_top) is
// solid — the player can stand on it — so routing across is a mix of
// brick-platform hops, island landings, and short walks on water.
//
// Distinct from maps 1/2: overworld palette for islands, water palette
// for the middle, no continuous ground.

import { createTileMap } from '../tilemap.js';

const COLUMNS = 100;
const ROWS = 25;

const EMPTY    = 0;
const GROUND   = 1;
const BRICK    = 2;
const BRICK2   = 3;
const WATER_T  = 7;  // solid water surface
const WATER_B  = 8;  // non-solid decorative water body
const PIPE_TL = 9, PIPE_TR = 10, PIPE_BL = 11, PIPE_BR = 12;

const grid = Array.from({ length: ROWS }, () => new Array(COLUMNS).fill(EMPTY));

// Water body fills rows 18..24 across the whole map.
for (let r = 18; r <= 24; r++)
    for (let c = 0; c < COLUMNS; c++) grid[r][c] = WATER_B;

// Water surface at row 17 across the whole map (will be overwritten by islands).
for (let c = 0; c < COLUMNS; c++) grid[17][c] = WATER_T;

// Land islands — each is a rectangle of ground tiles that also clears the
// water tiles beneath it (so the player can't fall through the "water body").
function island(col0, col1, rowTop) {
    for (let r = rowTop; r <= 24; r++)
        for (let c = col0; c <= col1; c++) grid[r][c] = GROUND;
    // Remove water_top on this island's span.
    for (let c = col0; c <= col1; c++) grid[17][c] = EMPTY;
}
island(0,  8,  20);   // spawn island (taller)
island(22, 28, 21);
island(48, 54, 21);
island(74, 80, 21);
island(92, 99, 20);   // goal island

// Floating brick platforms above the water — reachable hops between islands.
function brickRow(col0, col1, row, alt = false) {
    for (let c = col0; c <= col1; c++) grid[row][c] = alt ? BRICK2 : BRICK;
}
brickRow(12, 15, 15);
brickRow(17, 19, 13, true);
brickRow(32, 35, 14);
brickRow(38, 40, 12, true);
brickRow(42, 45, 15);
brickRow(58, 61, 13);
brickRow(64, 66, 11, true);
brickRow(68, 70, 14);
brickRow(82, 85, 13);
brickRow(87, 89, 15, true);

// A single pipe on an island for flavor.
function pipe(col, topRow, bodyRows) {
    grid[topRow][col]     = PIPE_TL;
    grid[topRow][col + 1] = PIPE_TR;
    for (let k = 1; k <= bodyRows; k++) {
        grid[topRow + k][col]     = PIPE_BL;
        grid[topRow + k][col + 1] = PIPE_BR;
    }
}
pipe(3,  16, 3); // on spawn island
pipe(95, 16, 3); // on goal island

const tiles = grid.flat();

const entities = {
    blocks: [
        { x:  3 * 32, y: 18 * 32, type: 'question', content: 'mushroom' },
        { x: 13 * 32, y: 11 * 32, type: 'question', content: 'coin' },
        { x: 33 * 32, y: 10 * 32, type: 'question', content: 'star' },
        { x: 59 * 32, y:  9 * 32, type: 'question', content: 'fireflower' },
        { x: 83 * 32, y:  9 * 32, type: 'question', content: 'coin' },
        { x: 93 * 32, y: 19 * 32, width: 128, type: 'goal' },
    ],
    enemies: [
        { x:  5 * 32, y: 19 * 32, direction:  1, type: 'goomba' },
        { x: 25 * 32, y: 20 * 32, direction: -1, type: 'koopa' },
        { x: 50 * 32, y: 20 * 32, direction:  1, type: 'goomba' },
        { x: 77 * 32, y: 20 * 32, direction: -1, type: 'koopa' },
        { x: 95 * 32, y: 17 * 32, direction: -1, type: 'bowser' },
    ],
    coins: [
        { x: 13 * 32, y: 14 * 32 }, { x: 14 * 32, y: 14 * 32 },
        { x: 33 * 32, y: 13 * 32 }, { x: 34 * 32, y: 13 * 32 },
        { x: 43 * 32, y: 14 * 32 }, { x: 44 * 32, y: 14 * 32 },
        { x: 58 * 32, y: 12 * 32 }, { x: 59 * 32, y: 12 * 32 },
        { x: 68 * 32, y: 13 * 32 }, { x: 69 * 32, y: 13 * 32 },
        { x: 83 * 32, y: 12 * 32 }, { x: 84 * 32, y: 12 * 32 },
        { x: 24 * 32, y: 20 * 32 }, { x: 25 * 32, y: 20 * 32 },
        { x: 50 * 32, y: 20 * 32 }, { x: 51 * 32, y: 20 * 32 },
    ],
    powerUps: [
        { x: 59 * 32, y:  8 * 32, type: 'fireflower' },
        { x: 96 * 32, y: 19 * 32, type: 'pentogram' },
    ],
};

export const map3 = createTileMap({
    columns: COLUMNS,
    rows: ROWS,
    theme: 'water',
    tiles,
    entities,
});
