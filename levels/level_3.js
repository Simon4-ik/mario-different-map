import { createBlock, createEnemy, createCollectible, createPowerUp, createBigCastle } from "../creators/creators.js";
import { mountTileMap } from "../tilemap/tilemap.js";
import { map3 } from "../tilemap/maps/map_3.js";

export function createWorld1Level3(engine) {
    engine.clearLevel();
    mountTileMap(engine, map3);
    spawnEntities(engine, map3.entities);

    // Level 3 win condition: the goal block is hidden until bowser is defeated.
    document.getElementById('block goal').classList.add('hidden');
    document.getElementById('finishLine').classList.add('hidden');
    document.getElementById('arrow').classList.add('hidden');
    engine.isFinishLineActive = false;

    createBackgroundElementsWater(engine);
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

function createBackgroundElementsWater(engine) {
    const bubbles = [
        { x: 100, y: 100, size: 80 },  { x: 300, y: 80,  size: 60 },
        { x: 500, y: 120, size: 70 },  { x: 700, y: 90,  size: 65 },
        { x: 900, y: 110, size: 75 },  { x: 1100, y: 85, size: 55 },
        { x: 1300, y: 105, size: 70 }, { x: 1500, y: 95, size: 60 },
        { x: 1700, y: 115, size: 80 }, { x: 1900, y: 100, size: 65 },
        { x: 2100, y: 110, size: 70 }, { x: 2300, y: 90,  size: 55 },
        { x: 2500, y: 105, size: 75 },
    ];
    bubbles.forEach(pos => {
        const el = document.createElement('div');
        el.className = 'water-bubble';
        el.style.left = pos.x + 'px';
        el.style.top = pos.y + 'px';
        el.style.width = pos.size + 'px';
        el.style.height = pos.size + 'px';
        el.style.backgroundColor = 'rgba(135, 206, 235, 0.6)';
        el.style.borderRadius = '50%';
        el.style.border = '2px solid rgba(70, 130, 180, 0.8)';
        el.style.animation = 'bubbleFloat 3s infinite ease-in-out';
        engine.backgroundContainer.appendChild(el);
        engine.backgroundElements.push(el);
    });

    const plants = [
        { x: 150, y: 200, size: 100 }, { x: 450, y: 180, size: 120 },
        { x: 750, y: 220, size: 90 },  { x: 1050, y: 190, size: 110 },
        { x: 1350, y: 210, size: 95 }, { x: 1650, y: 185, size: 115 },
        { x: 1950, y: 200, size: 105 },{ x: 2250, y: 175, size: 125 },
        { x: 2550, y: 195, size: 100 },
    ];
    plants.forEach(pos => {
        const el = document.createElement('div');
        el.className = 'underwater-plant';
        el.style.left = pos.x + 'px';
        el.style.top = pos.y + 'px';
        el.style.width = pos.size + 'px';
        el.style.height = pos.size + 'px';
        el.style.backgroundColor = '#228B22';
        el.style.borderRadius = '0 0 50% 50%';
        el.style.border = '2px solid #006400';
        el.style.animation = 'plantSway 4s infinite ease-in-out';
        engine.backgroundContainer.appendChild(el);
        engine.backgroundElements.push(el);
    });

    const clouds = [
        { x: 120, y: 30, size: 100 },  { x: 420, y: 50, size: 80 },
        { x: 720, y: 20, size: 120 },  { x: 1020, y: 40, size: 90 },
        { x: 1320, y: 60, size: 110 }, { x: 1620, y: 10, size: 130 },
        { x: 1920, y: 30, size: 100 }, { x: 2220, y: 50, size: 80 },
        { x: 2520, y: 20, size: 120 },
    ];
    clouds.forEach(pos => {
        const cloud = document.createElement('div');
        cloud.className = 'cloud clouds-3';
        cloud.style.left = pos.x + 'px';
        cloud.style.top = pos.y + 'px';
        cloud.style.width = pos.size + 'px';
        cloud.style.height = pos.size * 0.6 + 'px';
        cloud.style.opacity = '0.8';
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
