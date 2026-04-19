export function createPlatform(container, x, y, width, height, className = '') {
    const platform = document.createElement('div');
    platform.className = `platform ${className}`;
    platform.style.left = x + 'px';
    platform.style.top = y + 'px';
    platform.style.width = width + 'px';
    platform.style.height = height + 'px';
    // Add special effects for different platform types
    if (className === 'moving') {
        platform.dataset.moving = 'true';
        platform.dataset.startX = x;
        platform.dataset.direction = 1;
    }
    if (className === 'goal') {
        platform.innerHTML = '🏁';
        platform.style.fontSize = '24px';
        platform.style.textAlign = 'center';
        platform.style.lineHeight = height + 'px';
    }
    container.appendChild(platform);
    return { element: platform, x: x, y: y, width: width, height: height, type: className };
}

export function createBlock(container, x, y, width, height, type, content = null) {
    const block = document.createElement('div');
    block.className = `block ${type}`;
    block.style.left = x + 'px';
    block.style.top = y + 'px';
    block.style.width = width + 'px';
    block.style.height = height + 'px';
    // Add special effects for different block types
    if (type === 'question') {
        block.dataset.content = content;
        block.innerHTML = '❓';
        block.style.fontSize = '20px';
        block.style.textAlign = 'center';
        block.style.lineHeight = height + 'px';
    }
    if (type === 'goal') {
        block.innerHTML = '🏁';
        block.id = 'block goal';
        block.style.fontSize = '32px'; // Larger flag
        block.style.textAlign = 'center';
        block.style.lineHeight = height + 'px';
        block.style.backgroundColor = '#FFD700'; // Golden background
        block.style.border = '3px solid #FF8C00'; // Orange border
        // Add a floating arrow above the goal
        const arrow = document.createElement('div');
        arrow.id = 'arrow';
        arrow.className = 'arrow';
        arrow.innerHTML = '⬆️ FINISH!';
        arrow.style.position = 'absolute';
        arrow.style.left = (x - 30) + 'px';
        arrow.style.top = (y - 50) + 'px';
        arrow.style.fontSize = '18px';
        arrow.style.color = '#FFD700';
        arrow.style.fontWeight = 'bold';
        arrow.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        arrow.style.zIndex = '1000';
        container.appendChild(arrow);
        // Add a finish line effect
        const finishLine = document.createElement('div');
        finishLine.id = 'finishLine';
        finishLine.className = 'finishLine';
        finishLine.innerHTML = '🏁 FINISH LINE 🏁';
        finishLine.style.position = 'absolute';
        finishLine.style.left = (x - 100) + 'px';
        finishLine.style.top = (y - 80) + 'px';
        finishLine.style.fontSize = '24px';
        finishLine.style.color = '#FFD700';
        finishLine.style.fontWeight = 'bold';
        finishLine.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        finishLine.style.zIndex = '1000';
        finishLine.style.backgroundColor = 'rgba(0,0,0,0.7)';
        finishLine.style.padding = '10px';
        finishLine.style.borderRadius = '20px';
        container.appendChild(finishLine);
    }
    container.appendChild(block);
    return { element: block, x: x, y: y, width: width, height: height, type: type, content: content, hit: false };
}

export function createPipe(container, x, y, height, type) {
    const pipe = document.createElement('div');
    pipe.className = `pipe ${type}`;
    pipe.style.left = x + 'px';
    pipe.style.top = y + 'px';
    pipe.style.width = '64px';
    pipe.style.height = height + 'px';
    container.appendChild(pipe);
    return { element: pipe, x: x, y: y, width: 64, height: height, type: type };
}

export function createEnemy(container, x, y, direction, type) {
    const enemy = document.createElement('div');
    enemy.className = `enemy ${type}`;
    enemy.style.left = x + 'px';
    enemy.style.top = y + 'px';
    let enhealth;
    // Add enemy type indicator with proper Mario sprites
    if (type === 'koopa') {
        enemy.style.backgroundImage = 'url("/sprites/enemies/koopa.png")';
        enhealth = 2;
    } else if(type === 'bowser'){ // Default to goomba
        enemy.style.backgroundImage = 'url("/sprites/enemies/bowser.png")';
        enhealth = 1000;
    } else{
        enemy.style.backgroundImage = 'url("/sprites/enemies/goomba.png")';
        enhealth = 1;
    }
    enemy.style.backgroundSize = 'contain';
    enemy.style.backgroundRepeat = 'no-repeat';
    enemy.style.backgroundPosition = 'center';
    container.appendChild(enemy);
    return { element: enemy, x: x, y: y, velocityX: direction * 1.5, direction: direction, width: type === 'bowser' ? 180 : 24, height: type === 'bowser' ? 180 : 24, type: type, health: enhealth, shellMode: false };
}

export function createCollectible(container, x, y, type) {
    const collectible = document.createElement('div');
    collectible.className = `collectible ${type}`;
    collectible.style.left = x + 'px';
    collectible.style.top = y + 'px';
    if (type === 'coin') {
        collectible.style.backgroundImage='url("/sprites/items/coin.png")';
    }
    collectible.style.backgroundSize = 'contain';
    collectible.style.backgroundRepeat = 'no-repeat';
    collectible.style.backgroundPosition = 'center';
    container.appendChild(collectible);
    return { element: collectible, x: x, y: y, width: 20, height: 20, collected: false, type: type };
}

export function createPowerUp(container, x, y, type) {
    const powerUp = document.createElement('div');
    powerUp.className = `power-up ${type}`;
    powerUp.style.left = x + 'px';
    powerUp.style.top = y + 'px';
    if (type === 'mushroom') {
        powerUp.style.backgroundImage='url("/sprites/items/mushroom.png")';
    } else if (type === 'star') {
        powerUp.style.backgroundImage='url("/sprites/items/simple_star.png")';
    } else if (type === 'fireflower') {
        powerUp.style.backgroundImage='url("/sprites/items/fire_star.png")';
    } else if (type === 'pentogram') {
        powerUp.style.backgroundImage='url("/sprites/items/pentogram.png")';
    }
    powerUp.style.backgroundSize = 'contain';
    powerUp.style.backgroundRepeat = 'no-repeat';
    powerUp.style.backgroundPosition = 'center';
    container.appendChild(powerUp);
    return { element: powerUp, x: x, y: y, width: 20, height: 20, collected: false, type: type };
}

export function createBigCastle(engine){
    const bigCastlePosition = [
        {x: 3550, y: engine.worldHeight-640, size: 600}
    ]
    bigCastlePosition.forEach(pos =>{
        const bigCastle = document.createElement('div');
        bigCastle.className = 'bigCastle';
        bigCastle.style.left = pos.x + 'px';
        bigCastle.style.top = pos.y + 'px';
        bigCastle.style.width = pos.size*1.25 + 'px';
        bigCastle.style.height = pos.size + 'px';
        engine.backgroundContainer.appendChild(bigCastle);
        engine.backgroundElements.push(bigCastle);
    })
}