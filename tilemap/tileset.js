// Tileset manifest — maps tile IDs (used in map arrays) to their position
// in sprites/tileset.png. The tileset is a single image, 512x32 pixels,
// arranged as 16 columns x 1 row of 32x32 tiles.
//
// Tile ID 0 is reserved for "empty" (no render, no collision).
// All other IDs are 1-based column indices into the atlas.
//
// Keep this file and tools/build_tileset.go in sync: if the atlas layout
// changes, update both.

export const TILE_SIZE = 32;
export const TILESET_URL = 'sprites/tileset.png';

// Each entry: { col, row, solid, type }
//   col/row — position inside the tileset image
//   solid   — whether the tile participates in AABB collision
//   type    — semantic label, passed through to engine.platforms[].type
export const TILES = {
    0: null, // empty
    1:  { col: 0,  row: 0, solid: true,  type: 'ground'  },
    2:  { col: 1,  row: 0, solid: true,  type: 'brick'   },
    3:  { col: 2,  row: 0, solid: true,  type: 'brick'   },
    4:  { col: 3,  row: 0, solid: true,  type: 'ground'  },
    5:  { col: 4,  row: 0, solid: true,  type: 'brick'   },
    6:  { col: 5,  row: 0, solid: true,  type: 'brick'   },
    7:  { col: 6,  row: 0, solid: true,  type: 'water'   },
    8:  { col: 7,  row: 0, solid: false, type: 'water'   },
    9:  { col: 8,  row: 0, solid: true,  type: 'pipe'    },
    10: { col: 9,  row: 0, solid: true,  type: 'pipe'    },
    11: { col: 10, row: 0, solid: true,  type: 'pipe'    },
    12: { col: 11, row: 0, solid: true,  type: 'pipe'    },
    13: { col: 12, row: 0, solid: true,  type: 'pipe'    },
    14: { col: 13, row: 0, solid: true,  type: 'pipe'    },
    15: { col: 14, row: 0, solid: true,  type: 'pipe'    },
    16: { col: 15, row: 0, solid: true,  type: 'pipe'    },
};

// Human-readable aliases — map files use these instead of raw numbers.
export const T = {
    _:       0,  // empty
    GROUND:  1,
    BRICK:   2,
    BRICK2:  3,
    U_GROUND:4,
    U_BRICK: 5,
    U_BRICK2:6,
    WATER_T: 7,  // water surface (solid — player stands on it)
    WATER_B: 8,  // water body (non-solid — purely decorative underneath)
    PIPE_TL: 9,  PIPE_TR: 10, PIPE_BL: 11, PIPE_BR: 12,
    UPIPE_TL:13, UPIPE_TR:14, UPIPE_BL:15, UPIPE_BR:16,
};
