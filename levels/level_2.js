import { createBlock, createEnemy, createCollectible, createPowerUp, createBigCastle } from "../creators/creators.js";
import { mountTileMap } from "../tilemap/tilemap.js";
import { map2 } from "../tilemap/maps/map_2.js";

export function createWorld1Level2(engine) {
    engine.clearLevel();
    mountTileMap(engine, map2);
    spawnEntities(engine, map2.entities);
    engine.isFinishLineActive = true;
    createBackgroundElementsUnderground(engine);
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

function createBackgroundElementsUnderground(engine) {
    const stalactites = [
        { x: 100, y: 100, size: 120 }, { x: 400, y: 80,  size: 100 },
        { x: 700, y: 120, size: 110 }, { x: 1000, y: 90, size: 130 },
        { x: 1300, y: 110, size: 95 }, { x: 1600, y: 70, size: 140 },
        { x: 1900, y: 100, size: 115 }, { x: 2200, y: 85, size: 125 },
        { x: 2500, y: 105, size: 105 },
    ];
    stalactites.forEach(pos => {
        const el = document.createElement('div');
        el.className = 'underground-element';
        el.style.left = pos.x + 'px';
        el.style.top = pos.y + 'px';
        el.style.width = pos.size + 'px';
        el.style.height = pos.size + 'px';
        el.style.backgroundColor = '#4A4A4A';
        el.style.borderRadius = '50% 50% 0 0';
        el.style.border = '2px solid #2A2A2A';
        engine.backgroundContainer.appendChild(el);
        engine.backgroundElements.push(el);
    });

    const crystals = [
        { x: 200, y: 150, size: 60 }, { x: 500, y: 130, size: 50 },
        { x: 800, y: 170, size: 70 }, { x: 1100, y: 140, size: 55 },
        { x: 1400, y: 160, size: 65 }, { x: 1700, y: 120, size: 45 },
        { x: 2000, y: 150, size: 75 }, { x: 2300, y: 135, size: 58 },
    ];
    crystals.forEach(pos => {
        const el = document.createElement('div');
        el.className = 'crystal';
        el.style.left = pos.x + 'px';
        el.style.top = pos.y + 'px';
        el.style.width = pos.size + 'px';
        el.style.height = pos.size + 'px';
        el.style.backgroundColor = '#87CEEB';
        el.style.border = '2px solid #4682B4';
        el.style.transform = 'rotate(45deg)';
        el.style.animation = 'crystalGlow 2s infinite alternate';
        engine.backgroundContainer.appendChild(el);
        engine.backgroundElements.push(el);
    });

    const clouds = [
        { x: 150, y: 40, size: 120 }, { x: 450, y: 60, size: 100 },
        { x: 750, y: 30, size: 140 }, { x: 1050, y: 50, size: 110 },
        { x: 1350, y: 20, size: 130 }, { x: 1650, y: 40, size: 100 },
        { x: 1950, y: 60, size: 120 }, { x: 2250, y: 30, size: 140 },
        { x: 2550, y: 50, size: 110 },
    ];
    clouds.forEach(pos => {
        const cloud = document.createElement('div');
        cloud.className = 'cloud clouds-2';
        cloud.style.left = pos.x + 'px';
        cloud.style.top = pos.y + 'px';
        cloud.style.width = pos.size + 'px';
        cloud.style.height = pos.size * 0.6 + 'px';
        cloud.style.opacity = '0.7';
        engine.backgroundContainer.appendChild(cloud);
        engine.backgroundElements.push(cloud);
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
