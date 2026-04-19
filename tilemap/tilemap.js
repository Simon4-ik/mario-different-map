// Tile map engine — no frameworks, no canvas, no tile editors.
//
// A map is the shape described in the project brief:
//   { columns, rows, size, tiles: [...], getTile(col, row), theme, entities }
//
// Rendering is DOM-based. All tiles share one tileset image
// (sprites/tileset.png) and the correct sub-tile is selected via
// background-position. Only tiles inside the current viewport are present
// in the DOM; tiles scrolling off-screen are removed and tiles scrolling
// on are created, keyed by "col,row" so unchanged tiles stay put.
//
// Collision is left untouched: for every solid tile we push one AABB rect
// into engine.platforms, so the existing collision loop in game.js keeps
// working verbatim.

import { TILE_SIZE, TILESET_URL, TILES } from './tileset.js';

const VIEWPORT_MARGIN_TILES = 2; // tiles of slack on each side of the camera

// Create a tile-map object in the exact shape the brief specifies.
// `tiles` must be a flat array of length columns * rows.
export function createTileMap({ columns, rows, size = TILE_SIZE, theme = '', tiles, entities = [] }) {
    if (tiles.length !== columns * rows) {
        throw new Error(`tile map: expected ${columns * rows} tiles, got ${tiles.length}`);
    }
    return {
        columns,
        rows,
        size,
        theme,
        entities,
        tiles,
        getTile(col, row) {
            if (col < 0 || col >= this.columns || row < 0 || row >= this.rows) return 0;
            return this.tiles[row * this.columns + col];
        },
        get pixelWidth()  { return this.columns * this.size; },
        get pixelHeight() { return this.rows    * this.size; },
    };
}

// Install a map into the engine: register collision rects, create the
// DOM tile-layer, and paint the initial viewport.
export function mountTileMap(engine, map) {
    engine.tileMap = map;
    engine.worldWidth = map.pixelWidth;
    engine.worldHeight = Math.max(engine.worldHeight || 0, map.pixelHeight);

    for (let row = 0; row < map.rows; row++) {
        for (let col = 0; col < map.columns; col++) {
            const id = map.getTile(col, row);
            const def = TILES[id];
            if (!def || !def.solid) continue;
            engine.platforms.push({
                x: col * map.size,
                y: row * map.size,
                width: map.size,
                height: map.size,
                type: def.type,
            });
        }
    }

    let layer = document.getElementById('tile-layer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'tile-layer';
        const gameWorld = document.getElementById('game-world');
        // Insert before #enemies so enemies/collectibles render in front.
        const enemiesEl = document.getElementById('enemies');
        if (enemiesEl) {
            gameWorld.insertBefore(layer, enemiesEl);
        } else {
            gameWorld.appendChild(layer);
        }
    } else {
        // Level transition: wipe previous tiles.
        layer.replaceChildren();
    }
    engine._tileLayer = layer;
    engine._tileDivs = new Map(); // key "col,row" -> HTMLDivElement
    engine._tileRange = null;     // last visible [startCol, endCol]

    renderVisibleTiles(engine);
}

// Incrementally sync the DOM to the current camera position. Cheap:
// no-op when the visible tile-column range hasn't changed.
export function renderVisibleTiles(engine) {
    const map = engine.tileMap;
    if (!map || !engine._tileLayer) return;

    const camX = engine.cameraX || 0;
    const viewportW = window.innerWidth;
    const startCol = Math.max(0, Math.floor(camX / map.size) - VIEWPORT_MARGIN_TILES);
    const endCol   = Math.min(map.columns - 1,
        Math.ceil((camX + viewportW) / map.size) + VIEWPORT_MARGIN_TILES);

    const prev = engine._tileRange;
    if (prev && prev[0] === startCol && prev[1] === endCol) return;
    engine._tileRange = [startCol, endCol];

    // Drop tiles whose columns fell out of range.
    for (const [key, el] of engine._tileDivs) {
        const col = parseInt(key, 10);
        if (col < startCol || col > endCol) {
            el.remove();
            engine._tileDivs.delete(key);
        }
    }

    // Add tiles in the new range that aren't already mounted.
    for (let col = startCol; col <= endCol; col++) {
        for (let row = 0; row < map.rows; row++) {
            const id = map.getTile(col, row);
            if (id === 0) continue;
            const def = TILES[id];
            if (!def) continue;
            const key = col + ',' + row;
            if (engine._tileDivs.has(key)) continue;
            engine._tileDivs.set(key, createTileDiv(engine._tileLayer, col, row, map.size, def));
        }
    }
}

function createTileDiv(parent, col, row, size, def) {
    const el = document.createElement('div');
    el.className = 'tile';
    el.style.left = (col * size) + 'px';
    el.style.top  = (row * size) + 'px';
    el.style.width  = size + 'px';
    el.style.height = size + 'px';
    el.style.backgroundImage = `url('${TILESET_URL}')`;
    el.style.backgroundPosition =
        `-${def.col * size}px -${def.row * size}px`;
    parent.appendChild(el);
    return el;
}
