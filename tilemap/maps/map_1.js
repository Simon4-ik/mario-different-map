// Map 1 — Overworld. Easy level: flat ground, a few floating brick
// platforms, two pipes, a brick staircase up to the goal.
//
// The `layout` array is ASCII-art: each character is one tile, each string
// is one row. The visual layout of the source matches what renders on
// screen (top-left = (0,0), bottom-right = (columns-1, rows-1)).
//
// Legend (see tileset.js for numeric IDs):
//   .  empty sky
//   G  overworld ground
//   B  overworld brick
//   b  overworld brick (alt)
//   L  pipe top-left      R  pipe top-right
//   l  pipe body-left     r  pipe body-right
//
// Every row must have exactly `columns` characters.

import { createTileMap } from '../tilemap.js';

const LEGEND = {
    '.': 0,
    'G': 1, 'B': 2, 'b': 3,
    'L': 9, 'R': 10, 'l': 11, 'r': 12,
};

const layout = [
    //         0         1         2         3         4         5         6         7         8
    //         012345678901234567890123456789012345678901234567890123456789012345678901234567890123
    /*  0 */  ".....................................................................................",
    /*  1 */  ".....................................................................................",
    /*  2 */  ".....................................................................................",
    /*  3 */  ".....................................................................................",
    /*  4 */  ".....................................................................................",
    /*  5 */  ".....................................................................................",
    /*  6 */  ".....................................................................................",
    /*  7 */  ".....................................................................................",
    /*  8 */  ".....................................................................................",
    /*  9 */  ".....................................................................................",
    /* 10 */  ".....................................................................................",
    /* 11 */  ".....................................................................................",
    /* 12 */  ".....................................................................................",
    /* 13 */  ".....................................................................................",
    /* 14 */  "............BBB........................BBB.............BBB...........................",
    /* 15 */  ".....................................................................................",
    /* 16 */  "......BBb.......................BBb..........................bBB.....................",
    /* 17 */  ".....................................................................................",
    /* 18 */  "...................LR.........................LR..............................B......",
    /* 19 */  "...................lr.........................lr.............................BB......",
    /* 20 */  "...................lr.........................lr............................BBB......",
    /* 21 */  "...................lr.........................lr...........................BBBB......",
    /* 22 */  "...................lr.........................lr..........................BBBBB......",
    /* 23 */  "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    /* 24 */  "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
];

const columns = layout[0].length;
const rows = layout.length;
const tiles = layout.flatMap(row => [...row].map(ch => LEGEND[ch] ?? 0));

// Non-tile entities — handed back to the existing creators in level_1.js.
// Positions are in pixels (col*32 / row*32).
const entities = {
    // Question blocks / decorative solid blocks — created via createBlock.
    blocks: [
        { x:  6*32, y: 13*32, type: 'question',   content: 'mushroom' },
        { x:  7*32, y: 13*32, type: 'question',   content: 'coin' },
        { x:  8*32, y: 13*32, type: 'question',   content: 'star' },
        { x: 33*32, y: 13*32, type: 'question',   content: 'coin' },
        { x: 34*32, y: 13*32, type: 'question',   content: 'mushroom' },
        { x: 58*32, y: 13*32, type: 'question',   content: 'coin' },
        { x: 59*32, y: 13*32, type: 'question',   content: 'fireflower' },
        { x: 78*32, y: 20*32, width: 128, type: 'goal' },
    ],
    enemies: [
        { x: 12*32, y: 22*32, direction:  1, type: 'goomba' },
        { x: 30*32, y: 22*32, direction: -1, type: 'goomba' },
        { x: 45*32, y: 22*32, direction:  1, type: 'goomba' },
        { x: 65*32, y: 22*32, direction: -1, type: 'goomba' },
    ],
    coins: [
        { x: 12*32, y: 12*32 }, { x: 13*32, y: 12*32 }, { x: 14*32, y: 12*32 },
        { x: 38*32, y: 12*32 }, { x: 39*32, y: 12*32 }, { x: 40*32, y: 12*32 },
        { x: 56*32, y: 12*32 }, { x: 57*32, y: 12*32 }, { x: 58*32, y: 12*32 },
        { x:  7*32, y: 15*32 }, { x:  8*32, y: 15*32 },
        { x: 33*32, y: 15*32 }, { x: 34*32, y: 15*32 },
        { x: 64*32, y: 15*32 }, { x: 65*32, y: 15*32 },
        { x: 24*32, y: 21*32 }, { x: 25*32, y: 21*32 },
        { x: 52*32, y: 21*32 }, { x: 53*32, y: 21*32 },
        { x: 70*32, y: 21*32 }, { x: 71*32, y: 21*32 },
    ],
    powerUps: [
        { x: 59*32, y: 12*32, type: 'fireflower' },
    ],
};

export const map1 = createTileMap({
    columns, rows,
    theme: 'overworld',
    tiles,
    entities,
});
