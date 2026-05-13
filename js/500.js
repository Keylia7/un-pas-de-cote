const ORBIT_CONFIG = {
    radiusX: 320,       
    radiusY: 90,       
    rotationSpeed: (2 * Math.PI) / (240 * 60), 
    baseCardW: 180,      
    baseCardH: 110,    
    scaleMin: 0.55,    
    scaleMax: 1.15,  
};


const ORBIT_ITEMS = [
    { 
        img: 'assets/images/sites/website_500.webp',     
        url: 'https://keylia7.github.io/500/',              
        alt: 'Projet 500',
        title: 'Projet 500',
        desc: 'Support de présentation des lieux candidats' 
    },
    { 
        img: 'assets/images/sites/website_nextplorer.webp',    
        url: 'https://keylia7.github.io/nextplorer/',       
        alt: 'Nextplorer',
        title: 'Nextplorer Premium',
        desc: 'Invitation premium pour un voyage expérimental avec Nextplorer'         
    },
    { 
        img: 'assets/images/sites/website_lamauvaisegraine.webp',    
        url: 'https://keylia7.github.io/lamauvaisegraine/', 
        alt: 'La Mauvaise Graine',
        title: 'La Mauvaise Graine',
        desc: 'Bienvenue au café associatif du village de Meille'   
    },
    { 
        img: 'assets/images/sites/website_aida.webp',    
        url: 'https://keylia7.github.io/aida/',             
        alt: 'AIDA',
        title: 'AIDA',
        desc: 'Système de sélection des 500'    
    },
];

let angle = 0;
let rafId = null;
let targetAngle = null;
let isSnapping = false;
let snapTargetIndex = null;

const NETWORK_CONFIG = {
    maxNodes: 200,
    spawnInterval: 600,   
    connectionDistance: 150, 
    selectedRatio: 0.2,   
    driftSpeed: 0.001,     
    diamondSize: 5,     
};

//const SELECTED_COLOR = { r: 100, g: 160, b: 210 }; // Option B — bleu acier
//const SELECTED_COLOR = { r: 220, g: 210, b: 190 }; // Option A — ivoire
const SELECTED_COLOR = { r: 120, g: 180, b: 130 }; // Option C — vert pâle

const networkNodes = [];
let networkRAF = null;
let networkSpawnTimeout = null;

const canvas = document.getElementById('orbit-canvas');
const ctx = canvas.getContext('2d');
const orbitImages = document.getElementById('orbit-images');

let selectedIndex = null;

const cards = ORBIT_ITEMS.map((item, i) => {
    const card = document.createElement('div');
    card.className = 'orbit-card';

    const img = document.createElement('img');
    img.src = item.img;
    img.alt = item.alt;
    card.appendChild(img);

    const veil = document.createElement('div');
    veil.className = 'orbit-veil';
    veil.innerHTML = `
        <div class="veil-title">${item.title}</div>
        <div class="veil-desc">${item.desc}</div>
    `;
    card.appendChild(veil);

    card.addEventListener('click', () => {
        if (selectedIndex === i) {
            // Deuxième clic — navigation
            window.open(item.url, '_blank');
        } else {
            // Premier clic — snap au premier plan
            selectedIndex = i;
            snapTargetIndex = i;
            orbitImages.classList.add('has-hover');
            snapToCard(i);
        }
    });

    orbitImages.appendChild(card);
    return card;
});

document.getElementById('world-500').addEventListener('click', (e) => {
    if (!e.target.closest('.orbit-card')) {
        selectedIndex = null;
        snapTargetIndex = null;
        isSnapping = false;
        targetAngle = null;
        orbitImages.classList.remove('has-hover');
    }
});

function getCenter() {
    return {
        cx: window.innerWidth / 2,
        cy: window.innerHeight / 2
    };
}

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const minDim = Math.min(window.innerWidth, window.innerHeight);
    ORBIT_CONFIG.radiusX = minDim * 0.38;
    ORBIT_CONFIG.radiusY = minDim * 0.20;
    ORBIT_CONFIG.baseCardW = minDim * 0.30;
    ORBIT_CONFIG.baseCardH = minDim * 0.19;
}

const networkCanvas = document.getElementById('network-canvas');
networkCanvas.width = window.innerWidth;
networkCanvas.height = window.innerHeight;

for (let i = 0; i < 10; i++) {
    const node = createNetworkNode();
    node.life = Math.random() * 0.8;
    node.phase = node.life >= 1 ? 'stable' : 'in';
    networkNodes.push(node);
}

networkLoop(networkCanvas);
scheduleNetworkSpawn();

function drawEllipse() {
    const { cx, cy } = getCenter();
    const { radiusX, radiusY } = ORBIT_CONFIG;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220, 205, 175, 0.08)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
}

function drawCentralOval(ctx) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const rx = ORBIT_CONFIG.radiusX;
    const ry = ORBIT_CONFIG.radiusY;

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    gradient.addColorStop(0,   'rgba(30, 18, 8, 0.92)');
    gradient.addColorStop(0.5, 'rgba(20, 12, 5, 0.88)');
    gradient.addColorStop(0.8, 'rgba(12, 8, 3, 0.75)');
    gradient.addColorStop(1,   'rgba(12, 15, 10, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();

    const glowGradient = ctx.createRadialGradient(cx, cy, rx * 0.6, cx, cy, rx * 1.05);
    glowGradient.addColorStop(0,   'rgba(184, 115, 51, 0)');
    glowGradient.addColorStop(0.75, 'rgba(184, 115, 51, 0.07)');
    glowGradient.addColorStop(1,   'rgba(184, 115, 51, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = glowGradient;
    ctx.fill();
    ctx.restore();
}

function getPositionOnOrbit(itemAngle) {
    const { cx, cy } = getCenter();
    const { radiusX, radiusY, scaleMin, scaleMax } = ORBIT_CONFIG;

    const x = cx + Math.cos(itemAngle) * radiusX;
    const y = cy + Math.sin(itemAngle) * radiusY;

    const t = (Math.sin(itemAngle) + 1) / 2;
    const scale = scaleMin + (scaleMax - scaleMin) * t;

    // z-index simulé — plus grand = devant
    const zIndex = Math.round(t * 40);

    return { x, y, scale, zIndex };
}

function updateCards() {
    const count = ORBIT_ITEMS.length;

    const order = ORBIT_ITEMS.map((_, i) => {
        const itemAngle = angle + (i / count) * Math.PI * 2;
        const { scale } = getPositionOnOrbit(itemAngle);
        return { i, scale };
    }).sort((a, b) => a.scale - b.scale);

    order.forEach(({ i }) => {
        const card = cards[i];
        const itemAngle = angle + (i / count) * Math.PI * 2;
        const { x, y, scale, zIndex } = getPositionOnOrbit(itemAngle);

        const w = ORBIT_CONFIG.baseCardW * scale;
        const h = ORBIT_CONFIG.baseCardH * scale;

        const isSelected = selectedIndex === i || (isSnapping && snapTargetIndex === i);
        const hoverScale = isSelected ? 1.25 : 1;
        const finalW = w * hoverScale;
        const finalH = h * hoverScale;

        card.classList.toggle('selected', isSelected);
        card.style.cssText = `
            width: ${finalW}px;
            height: ${finalH}px;
            left: ${x - finalW / 2}px;
            top: ${y - finalH / 2}px;
            z-index: ${isSelected ? 50 : zIndex};
            transition: width 0.3s ease, height 0.3s ease,
                        left 0.3s ease, top 0.3s ease,
                        opacity 0.3s ease,
                        border-color 0.3s ease;
            border: 0.8px solid rgba(220, 205, 175, ${0.1 + scale * 0.2});
            overflow: hidden;
            position: absolute;
            cursor: pointer;
        `;
    });
}

function snapToCard(cardIndex) {
    const count = ORBIT_ITEMS.length;
    const cardAngle = angle + (cardIndex / count) * Math.PI * 2;
    const targetCardAngle = Math.PI / 2;
    let diff = targetCardAngle - (cardAngle % (Math.PI * 2));
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    targetAngle = angle + diff;
    isSnapping = true;
}

function loop() {
    if (isSnapping && targetAngle !== null) {
        const diff = targetAngle - angle;
        if (Math.abs(diff) < 0.001) {
            angle = targetAngle;
            isSnapping = false;
            targetAngle = null;
        } else {
            angle += diff * 0.06;
        }
    } else if (selectedIndex === null) {
        snapTargetIndex = null;
        angle += ORBIT_CONFIG.rotationSpeed;
    }

    drawEllipse();
    updateCards();
    rafId = requestAnimationFrame(loop);
}

function isInCentralZone(x, y) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const rx = ORBIT_CONFIG.radiusX; 
    const ry = ORBIT_CONFIG.radiusY; 
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
}

function createNetworkNode() {
    const { W, H } = { W: window.innerWidth, H: window.innerHeight };
    const margin = 60;
    const isSelected = Math.random() < NETWORK_CONFIG.selectedRatio;
    const speed = NETWORK_CONFIG.driftSpeed * (0.5 + Math.random() * 0.5);
    const driftAngle = Math.random() * Math.PI * 2;
    let x, y;

    let attempts = 0;
    do {
        x = margin + Math.random() * (W - margin * 2);
        y = margin + Math.random() * (H - margin * 2);
        attempts++;
    } while (isInCentralZone(x, y) && attempts < 20);

    return {
        x: x,
        y: y,
        vx: Math.cos(driftAngle) * speed,
        vy: Math.sin(driftAngle) * speed,
        isSelected,
        life: 0,
        phase: 'in',
        size: NETWORK_CONFIG.diamondSize * (0.7 + Math.random() * 0.6),
        birthTime: performance.now()
    };
}

function drawDiamond(ctx, x, y, size, opacity, isSelected) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - size);      
    ctx.lineTo(x + size * 0.6, y);  
    ctx.lineTo(x, y + size);        
    ctx.lineTo(x - size * 0.6, y); 
    ctx.closePath();

    if (isSelected) {
        ctx.fillStyle = `rgba(${SELECTED_COLOR.r}, ${SELECTED_COLOR.g}, ${SELECTED_COLOR.b}, ${opacity * 0.9})`;
        ctx.fill();
        ctx.shadowColor = `rgba(${SELECTED_COLOR.r}, ${SELECTED_COLOR.g}, ${SELECTED_COLOR.b}, 0.6)`;
        ctx.shadowBlur = 8;
        ctx.fillStyle = `rgba(${SELECTED_COLOR.r}, ${SELECTED_COLOR.g}, ${SELECTED_COLOR.b}, ${opacity * 0.5})`;
        ctx.fill();
        ctx.shadowBlur = 0;
    } else {
        ctx.fillStyle = `rgba(184, 115, 51, ${opacity * 0.25})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(184, 115, 51, ${opacity * 0.35})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }
    ctx.restore();
}

function drawNetworkConnections(ctx) {
    const minConnections = 2;
    const maxConnections = 4;

    networkNodes.forEach((a, i) => {
        if (a.life < 0.3) return;

        const neighbors = networkNodes
            .map((b, j) => {
                if (j === i) return null;
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                return { node: b, dist: Math.sqrt(dx * dx + dy * dy), j };
            })
            .filter(Boolean)
            .sort((a, b) => a.dist - b.dist);

        const count = minConnections + Math.floor(Math.random() * (maxConnections - minConnections + 1));
        neighbors.slice(0, count).forEach(({ node: b, dist }) => {
            if (b.life < 0.3) return;

            if (networkNodes.indexOf(b) < i) return;

            const proximity = Math.max(0, 1 - dist / (NETWORK_CONFIG.connectionDistance * 1.5));
            const minLife = Math.min(a.life, b.life);
            const bothSelected = a.isSelected && b.isSelected;
            const oneSelected = a.isSelected || b.isSelected;

            let opacity;
            if (bothSelected) opacity = minLife * 0.55;
            else if (oneSelected) opacity = minLife * 0.20;
            else opacity = minLife * 0.07;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            if (bothSelected) {
                ctx.strokeStyle = `rgba(${SELECTED_COLOR.r}, ${SELECTED_COLOR.g}, ${SELECTED_COLOR.b}, ${opacity})`;
            } else if (oneSelected) {
                ctx.strokeStyle = `rgba(${SELECTED_COLOR.r}, ${SELECTED_COLOR.g}, ${SELECTED_COLOR.b}, ${opacity * 0.5})`;
            } else {
                ctx.strokeStyle = `rgba(184, 115, 51, ${opacity})`;
            }
            ctx.lineWidth = bothSelected ? 0.8 : 0.4;
            ctx.stroke();
        });
    });
}

function networkLoop(canvas) {
    const ctx = canvas.getContext('2d');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const edgeFade = 60;

    function draw() {
        ctx.clearRect(0, 0, W, H);

        drawNetworkConnections(ctx);
        drawCentralOval(ctx);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        for (let i = networkNodes.length - 1; i >= 0; i--) {
            const node = networkNodes[i];
            node.x += node.vx;
            node.y += node.vy;

            const dx = node.x - cx;
            const dy = node.y - cy;
            const rx = 220, ry = 120;
            const inZone = (dx / rx) ** 2 + (dy / ry) ** 2 < 1.2;

            if (inZone) {
                node.vx += dx * 0.0008;
                node.vy += dy * 0.0008;
            }

            if (node.x < edgeFade || node.x > W - edgeFade) node.vx *= -1;
            if (node.y < edgeFade || node.y > H - edgeFade) node.vy *= -1;

            if (node.phase === 'in') {
                node.life = Math.min(node.life + 0.008, 1);
                if (node.life >= 1) node.phase = 'stable';
            }

            drawDiamond(ctx, node.x, node.y, node.size, node.life, node.isSelected);
        }

        networkRAF = requestAnimationFrame(draw);
    }

    networkRAF = requestAnimationFrame(draw);

    window.addEventListener('resize', () => {
        resize();
        networkCanvas.width = window.innerWidth;
        networkCanvas.height = window.innerHeight;
    });
}

function scheduleNetworkSpawn() {
    networkSpawnTimeout = setTimeout(() => {
        if (networkNodes.length < NETWORK_CONFIG.maxNodes) {
            networkNodes.push(createNetworkNode());
        }
        scheduleNetworkSpawn();
    }, NETWORK_CONFIG.spawnInterval);
}


resize();
loop();
window.addEventListener('resize', () => {
    resize();
    networkCanvas.width = window.innerWidth;
    networkCanvas.height = window.innerHeight;
});