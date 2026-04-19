import { createBlock, createEnemy, createCollectible, createPowerUp, createBigCastle } from "../creators/creators.js";
import { mountTileMap } from "../tilemap/tilemap.js";
import { map1 } from "../tilemap/maps/map_1.js";

export function createWorld1Level1(engine) {
    engine.clearLevel();
    mountTileMap(engine, map1);
    spawnEntities(engine, map1.entities);
    engine.isFinishLineActive = true;
    createBackgroundElementsOverworld(engine);
}

function spawnEntities(engine, entities) {
    for (const b of entities.blocks) {
        const w = b.width ?? 32;
        const h = b.height ?? 32;
        engine.blocks.push(createBlock(engine.platformsContainer, b.x, b.y, w, h, b.type, b.content));
    }
    for (const e of entities.enemies) {
        engine.enemies.push(createEnemy(engine.enemiesContainer, e.x, e.y, e.direction, e.type));
    }
    for (const c of entities.coins) {
        engine.collectibles.push(createCollectible(engine.collectiblesContainer, c.x, c.y, 'coin'));
    }
    for (const p of entities.powerUps) {
        engine.powerUps.push(createPowerUp(engine.collectiblesContainer, p.x, p.y, p.type));
    }
}

function createBackgroundElementsOverworld(engine) {
    const cloudPositions = [
        { x: 100, y: 80, size: 180, type: "small" },
        { x: 400, y: 60, size: 240, type: "big" },
        { x: 700, y: 100, size: 210, type: "small" },
        { x: 1000, y: 70, size: 195, type: "small" },
        { x: 1300, y: 90, size: 224, type: "big" },
        { x: 1600, y: 50, size: 255, type: "big" },
        { x: 1900, y: 80, size: 210, type: "small" },
        { x: 2200, y: 60, size: 225, type: "big" },
        { x: 2500, y: 100, size: 195, type: "small" }
    ];
    cloudPositions.forEach(pos => {
        const cloud = document.createElement('div');
        cloud.className = pos.type === 'big' ? 'cloud cloud-big' : 'cloud cloud-small';
        cloud.style.left = pos.x + 'px';
        cloud.style.top = pos.y + 'px';
        cloud.style.width = pos.size + 'px';
        cloud.style.height = pos.size * 0.6 + 'px';
        engine.backgroundContainer.appendChild(cloud);
        engine.backgroundElements.push(cloud);
    });
    const hillPositions = [
        { x: 300, y: engine.worldHeight - 120, size: 100 },
        { x: 800, y: engine.worldHeight - 100, size: 120 },
        { x: 1200, y: engine.worldHeight - 110, size: 90 },
        { x: 1800, y: engine.worldHeight - 130, size: 110 },
        { x: 2400, y: engine.worldHeight - 115, size: 95 }
    ];
    hillPositions.forEach(pos => {
        const hill = document.createElement('div');
        hill.className = 'hill';
        hill.style.left = pos.x + 'px';
        hill.style.top = pos.y + 'px';
        hill.style.width = pos.size + 'px';
        hill.style.height = pos.size + 'px';
        engine.backgroundContainer.appendChild(hill);
        engine.backgroundElements.push(hill);
    });
    const castle = document.createElement('div');
    castle.className = 'castle';
    castle.style.left = '2700px';
    castle.style.top = (engine.worldHeight - 300) + 'px';
    castle.style.width = '300px';
    castle.style.height = '300px';
    engine.backgroundContainer.appendChild(castle);
    engine.backgroundElements.push(castle);

    const boss = document.createElement('div');
    boss.className = 'boss';
    boss.style.left = '3100px';
    boss.style.top = (engine.worldHeight - 330) + 'px';
    boss.style.width = (250 * 1.2) + 'px';
    boss.style.height = '250px';
    engine.backgroundContainer.appendChild(boss);
    engine.backgroundElements.push(boss);

    const princess = document.createElement('div');
    princess.className = 'princess';
    princess.style.left = '3450px';
    princess.style.top = (engine.worldHeight - 176) + 'px';
    princess.style.width = '48px';
    princess.style.height = '96px';
    engine.backgroundContainer.appendChild(princess);
    engine.backgroundElements.push(princess);

    createBigCastle(engine);
}
