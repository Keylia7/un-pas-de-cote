const GAP = 100;
const UN_PAS_W = 72;

let clicked = false;

const world = document.getElementById('world');
const vTop = document.getElementById('vline-top');
const vBot = document.getElementById('vline-bot');
const lCentralBlock = document.getElementById('bloc-central');

const armsHost = document.getElementById('arms-host');
const wordsHost = document.getElementById('words-host');

let activeMenu = null;
let menuItems = [];

const armDefs = [
    { id:'w-curiosite', 
        label:'curiosité', 
        posY: 0.28, 
        length: 150, 
        side:'left',  
        delay: 500,
        destinations: [
            { label: 'Chroniques', url: 'pages/chroniques.html' }
        ],
        onShow: showCuriosity,
        onHide: hideCuriosity
    },
    { 
        id:'w-deni',      
        label:'déni',     
        posY: 0.52, 
        length: 110, 
        side:'right', 
        delay: 1000,
        destinations: [
            { label: 'Univers 500', url: 'pages/500.html' }
        ],
        onShow: showDeni,
        onHide: hideDeni
    },
    { 
        id:'w-univers',   
        label:'univers',   
        posY: 0.72, 
        length: 170, 
        side:'right', 
        delay: 1500,
        destinations: [
            { label: 'Univers 500', url: 'pages/500.html' }
        ],
        onShow: showUniverse,
        onHide: hideUniverse
    },
];

const vines = [
    {
        type: "rounded",
        inverse: true,
        loops: 30,
        amplitude: 2,
        start: () => 0,
        end: () => (window.innerHeight - GAP) / 2,
        color: 'rgba(80, 160, 60, 0.65)',
        width: '1.2',
        duration: 6,
        delay: 0
    },
    {
        type: "rounded",
        loops: 30,
        amplitude: 2,
        start: () => 0,
        end: () => (window.innerHeight - GAP) / 2,
        color: 'rgba(40, 100, 35, 0.55)',
        width: '1.8',
        duration: 4,
        delay: 200
    },
    {
        type: "angular",
        loops: 30,
        amplitude: 2,
        start: () => window.innerHeight,
        end: () => (window.innerHeight + GAP) / 2,
        color: 'rgba(140, 80, 40, 0.65)',
        width: '1.2',
        duration: 6,
        delay: 0
    },
    {
        type: "angular",
        loops: 30,
        amplitude: 2,
        end: () => window.innerHeight,
        start: () => (window.innerHeight + GAP) / 2,
        color: 'rgba(90, 45, 20, 0.50)',
        width: '1.2',
        duration:6,
        delay: 0
    }
];

let rafDeni = null;

const CURIOSITY_PALETTE = [
    { r: 210, g: 150, b: 70  },  
    { r: 180, g: 80,  b: 120 }, 
    { r: 90,  g: 140, b: 200 },  
    { r: 80,  g: 170, b: 130 },  
    { r: 160, g: 90,  b: 200 }, 
    { r: 200, g: 80,  b: 80  }, 
    { r: 70,  g: 160, b: 180 },  
    { r: 220, g: 180, b: 80  },  
    { r: 130, g: 180, b: 90  },  
    { r: 180, g: 120, b: 180 },  
];
const curiositySymbols = [];
let curiosityRAF = null;
let curiositySpawnTimeout = null;

const UNIVERSE_CONFIG = {
    maxStars: 80,
    spawnInterval: 400,     
    connectionDistance: 120,  
    maxConnections: 3,     
    brightnessThreshold: 0.65
};
let universeRAF = null;
let universeSpawnTimeout = null;
const universeStars = [];

function placeLabel(el, x, y) {
  el.style.transform = `translate(${x}px, ${y}px)`;
}

function getSize() {
  return {
    W: window.innerWidth,
    H: window.innerHeight
  };
}

function onFirstClick() {
    if (clicked) return;
    clicked = true;

    world.addEventListener('click', (e) => {
        if (!clicked) return;
        const onWord = armDefs.some(d => document.getElementById(d.id) === e.target);
        const onMenu = menuItems.some(el => el === e.target);
        if (!onWord && !onMenu) hideMenu();
    });

    world.style.cursor = 'default';
    placeLabelandLines();
    
    setTimeout(() => {
        deployArms();
        vines.forEach(vine => {
            deployVine(vine);
        });
    }, 2000);
}

function placeLabelandLines(){
    const { W, H } = getSize();
    const topH = (H - GAP) / 2;
    const botH = (H - GAP) / 2;

    vTop.style.height = topH + 'px';
    vBot.style.height = botH + 'px';

    const targetX = Math.max(-(W * 0.37), -250);
    const targetY = -50;
    placeLabel(lCentralBlock, targetX, targetY);
}

function buildWords() {
  armDefs.forEach(def => {
    const el = document.createElement('div');
    el.className = 'floating-word';
    el.id = def.id;
    el.textContent = def.label;
    wordsHost.appendChild(el);
  });
}


function getArmLength(def, W) {
    const isMobile = W < 600;
    const ratio = isMobile ? 0.5 : 1;
    return Math.min(def.length * ratio, W * 0.35);
}

function deployArms() {
    const { W, H } = getSize();
    const topH = (H - GAP) / 2;
    const centerX = W / 2;

    armDefs.forEach(def => {
        const arm = document.createElement('div');
        arm.className = 'arm';

        const armLength = getArmLength(def, W);
        arm.style.width = armLength + 'px';

        if (def.side === 'left') {
        arm.style.transformOrigin = 'right top';
        arm.style.transform = 'rotate(90deg)';
        } else {
        arm.style.transformOrigin = 'left top';
        arm.style.transform = 'rotate(-90deg)';
        }

        armsHost.appendChild(arm);
        const y = placeArm(arm, def, centerX, topH, armLength);

        setTimeout(() => {
        arm.style.transform = 'rotate(0deg)';
        }, def.delay + 50);

        setTimeout(() => {
            placeWord(def, y, centerX, armLength);
            const el = document.getElementById(def.id);
            if (!el) return;
            el.classList.add('show');
            el.addEventListener('mouseenter', () => showMenu(def));
            el.addEventListener('click', () => showMenu(def));
        }, def.delay + 950);
    });
}

function deployVine(options) {
    const { W, H } = getSize();
    const cx = W / 2;
    const segmentH = (options.start() - options.end()) / options.loops;

    let d = `M ${cx} ${options.start()}`;

    for (let i = 0; i < options.loops; i++) {
        const y1 = options.start() - i * segmentH;  
        const y3 = options.start() - (i + 1) * segmentH;
        const inverse = options.inverse ? 1 : 0;     
        const side = (i + inverse) % 2 === 0 ? 1 : -1;

        if(options.type === 'rounded'){
            const cp1y = y1 - segmentH * 0.25;
            const cp2y = y1 - segmentH * 0.75;
            d += ` C ${cx + side * options.amplitude * 2.5} ${cp1y},
                    ${cx + side * options.amplitude * 2.5} ${cp2y},
                    ${cx} ${y3}`;
        }else{
            const y2 = options.start() - (i + 0.5) * segmentH;     
            d += ` L ${cx + side * options.amplitude * 2.5} ${y2}`;
            d += ` L ${cx} ${y3}`;
        }
    }

    const svg = document.getElementById('vine-svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    // 1. Définir le path
    path.setAttribute('d', d);
    path.style.fill = 'none';
    path.style.stroke = options.color;
    path.style.strokeWidth = options.width;
    path.style.strokeLinecap = 'round';
    path.style.strokeLinejoin = 'round';

    // 2. Ajouter au DOM
    svg.appendChild(path);

    // 3. Lire la longueur maintenant que le path est dans le DOM
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;

    // 4. Forcer le reflow
    path.getBoundingClientRect();

    // 5. Déclencher la transition
    path.style.transition = `stroke-dashoffset ${options.duration}s cubic-bezier(0.2, 0, 0.8, 1) ${options.delay}ms`;
    path.style.strokeDashoffset = 0;
}

function placeArm(arm, def, centerX, topH, armLength) {
    armLength = armLength || def.length;
    const y = topH * def.posY;
    arm.style.top = y + 'px';
    if (def.side === 'left') {
        arm.style.left = (centerX - armLength) + 'px';
    } else {
        arm.style.left = centerX + 'px';
    }
    return y; 
}

function placeWord(def, y, centerX, armLength) {
    armLength = armLength || def.length;
    const el = document.getElementById(def.id);
    if (!el) return;
    el.style.top = y + 'px';
    if (def.side === 'left') {
        el.style.left = (centerX - armLength - 8) + 'px';
    } else {
        el.style.left = (centerX + armLength + 8) + 'px';
    }
}

function createMenuItem(label, url, index, total) {
    const { W, H } = getSize();
    const botStart = H;
    const botEnd = (H + GAP) / 2 + 50;
    const botHeight = botStart - botEnd;

    const step = 50; 
    const targetY = botEnd + 20 + index * step;

    const el = document.createElement('div');
    el.className = 'menu-item';
    el.textContent = label;
    el.style.left = (W / 2) + 'px';
    el.style.top = botStart + 'px';
    el.style.transform = 'translate(-50%, -50%)';
    el.style.opacity = '0';

    document.getElementById('words-host').appendChild(el);
    el.getBoundingClientRect();

    el.style.transition = `top 1s cubic-bezier(0.2, 0, 0.4, 1) ${index * 200}ms,
                           opacity 0.6s ease ${index * 200}ms`;
    requestAnimationFrame(() => {
        el.style.top = targetY + 'px';
        el.style.opacity = '1';
    });

    el.addEventListener('click', (e) => {
        e.stopPropagation();
        window.location.href = url;
    });

    return el;
}

function fragmentMenuItem(el) {
    const rect = el.getBoundingClientRect();
    const { W } = getSize();
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: ${1 + Math.random() * 2}px;
            height: ${1 + Math.random() * 2}px;
            background: rgba(210, 150, 70, ${0.4 + Math.random() * 0.5});
            border-radius: 50%;
            left: ${rect.left + Math.random() * rect.width}px;
            top: ${rect.top + Math.random() * rect.height}px;
            pointer-events: none;
            transition: transform ${0.6 + Math.random() * 0.8}s ease-in,
                        opacity ${0.4 + Math.random() * 0.4}s ease-in
                        ${Math.random() * 0.3}s;
        `;
        document.body.appendChild(particle);
        particle.getBoundingClientRect();

        const driftX = (Math.random() - 0.5) * 40;
        const fallY = 60 + Math.random() * 80;
        particle.style.transform = `translate(${driftX}px, ${fallY}px)`;
        particle.style.opacity = '0';

        setTimeout(() => {
            if (particle.parentNode) particle.parentNode.removeChild(particle);
        }, 5000);
    }

    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s ease';
    setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
    }, 300);
}

function clearMenu(callback) {
    if (menuItems.length === 0) {
        if (callback) callback();
        return;
    }

    menuItems.forEach(el => fragmentMenuItem(el));
    menuItems = [];

    setTimeout(() => {
        if (callback) callback();
    }, 500);
}

function showMenu(def) {
    if (activeMenu === def.id) return;

    const prevDef = armDefs.find(d => d.id === activeMenu);
    if (prevDef?.onHide) prevDef.onHide();

    activeMenu = def.id;
    if (def.onShow) def.onShow();

    clearMenu(() => {
        def.destinations.forEach((dest, index) => {
            const el = createMenuItem(dest.label, dest.url, index, def.destinations.length);
            menuItems.push(el);
        });
    });
}

function hideMenu() {
    if (!activeMenu) return;
    const def = armDefs.find(d => d.id === activeMenu);
    if (def?.onHide) def.onHide();

    activeMenu = null;
    clearMenu();
}

function redraw() {
    if (!clicked) return;

    placeLabelandLines();

    const { W, H } = getSize();
    const topH = (H - GAP) / 2;

    // Repositionne les bras et les mots
    const centerX = W / 2;
    document.querySelectorAll('.arm').forEach((arm, i) => {
        const def = armDefs[i];
        if (!def) return;
            const armLength = getArmLength(def, W);
            arm.style.width = armLength + 'px';
            const y = placeArm(arm, def, centerX, topH, armLength);
            placeWord(def, y, centerX, armLength);
    });

    const svg = document.getElementById('vine-svg');
    svg.innerHTML = '';
    vines.forEach(vine => {
                vine.duration = 0;
                vine.delay = 0;
                deployVine(vine);
            });

    if (menuItems.length > 0 && activeMenu) {
        const botEnd = (H + GAP) / 2 + 50;
        const botStart = H;
        const botHeight = botStart - botEnd;
        const total = menuItems.length;

        menuItems.forEach((el, index) => {
            const step = 50;
            const targetY = botEnd + 20 + index * step;
            el.style.left = (W / 2) + 'px';
            el.style.top = targetY + 'px';
        });
    }
}

function showDeni() {
    const canvas = document.getElementById('deni-canvas');
    canvas.style.display = 'block';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const tracesCanvas = document.getElementById('deni-traces-canvas');
    tracesCanvas.style.display = 'block';
    tracesCanvas.width = window.innerWidth;
    tracesCanvas.height = window.innerHeight;
    const tracesCtx = tracesCanvas.getContext('2d');

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const teethCount = 10;
    const teethHeight = 18;
    const midY = H / 2;

    function buildFracturePath() {
        const points = [];
        const segW = W / teethCount;
        const tilt = H * 0.4;

        points.push({ x: 0, y: midY - tilt });

        for (let i = 0; i < teethCount; i++) {
            const progress = i / teethCount;
            const baseY = midY - tilt + progress * tilt * 2;

            const xRatio = 0.3 + Math.random() * 0.4;
            const x1 = i * segW + segW * xRatio;
            const x2 = (i + 1) * segW;

            const h = teethHeight * (0.5 + Math.random() * 5.0);
            const dir = i % 2 === 0 ? 1 : -1;

            const yReturn = baseY + (Math.random() - 0.5) * 6;

            points.push({ x: x1, y: baseY + dir * h });
            points.push({ x: x2, y: yReturn });
        }
        return points;
    }

    const points = buildFracturePath();
    const fragments = [];
    const accumulated = [];
    const dust = [];

    function createFragment() {
        const idx = 1 + Math.floor(Math.random() * (points.length - 2));
        const pA = points[idx];
        const pB = points[idx + 1] || points[idx];
        const t = Math.random();
        const point = {
            x: pA.x + (pB.x - pA.x) * t,
            y: pA.y + (pB.y - pA.y) * t
        };

        const fromTop = Math.random() < 0.5;

        const size = 3 + Math.random() * 6;
        const shape = [];
        const vertexCount = 4 + Math.floor(Math.random() * 4);
        for (let i = 0; i < vertexCount; i++) {
            const angle = (i / vertexCount) * Math.PI * 2;
            const r = size * (0.5 + Math.random() * 0.5);
            shape.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
        }

        fragments.push({
            x: point.x,
            y: point.y + (fromTop ? -size : size),
            vy: 0.5 + Math.random() * 1.5,
            shape,
            fromTop,
            color: fromTop
                ? `rgba(160, 90, 45, ${0.7 + Math.random() * 0.3})`
                : `rgba(50, 90, 55, ${0.7 + Math.random() * 0.3})`
        });

        const traceOffsetX = (Math.random() - 0.5) * size * 1.5;
        const traceOffsetY = fromTop
            ? -(size * 0.3 + Math.random() * size * 0.5) 
            :  (size * 0.3 + Math.random() * size * 0.5); 
        const traceX = point.x + traceOffsetX;
        const traceY = point.y + traceOffsetY;

        tracesCtx.beginPath();
        tracesCtx.moveTo(traceX + shape[0].x, traceY + shape[0].y);
        for (let i = 1; i < shape.length; i++) {
            tracesCtx.lineTo(traceX + shape[i].x, traceY + shape[i].y);
        }
        tracesCtx.closePath();
        tracesCtx.fillStyle = fromTop
            ? 'rgba(30, 12, 3, 0.95)'  
            : 'rgba(5, 18, 5, 0.95)';  
        tracesCtx.fill();
    }

    function drawShape(ctx, x, y, shape, color) {
        if (shape.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(x + shape[0].x, y + shape[0].y);
        for (let i = 1; i < shape.length; i++) {
            ctx.lineTo(x + shape[i].x, y + shape[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    function updateFragments(ctx) {
        for (let i = fragments.length - 1; i >= 0; i--) {
            const f = fragments[i];
            f.y += f.vy;
            f.vy += 0.04; 

            if (Math.random() < 0.6) {
                dust.push({
                    x: f.x + (Math.random() - 0.5) * 8,
                    y: f.y + (Math.random() - 0.5) * 8,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.3,
                    life: 2 + Math.random() * 0.4,
                    size: 0.5 + Math.random() * 1,
                    color: f.fromTop ? '160, 80, 30' : '40, 90, 40'
                });
            }

            if (f.y >= H - 10) {
                accumulated.push({
                    x: f.x,
                    y: H - 4,
                    shape: f.shape,
                    color: f.color
                });
                fragments.splice(i, 1);
                continue;
            }

            drawShape(ctx, f.x, f.y, f.shape, f.color);
        }
    }

    function updateDust(ctx) {
        for (let i = dust.length - 1; i >= 0; i--) {
            const d = dust[i];
            d.x += d.vx;
            d.y += d.vy;
            d.life -= 0.025;

            if (d.life <= 0) { dust.splice(i, 1); continue; }

            ctx.beginPath();
            ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${d.color}, ${d.life * 0.5})`;
            ctx.fill();
        }
    }

    function drawAccumulated(ctx) {
        accumulated.forEach(f => {
            drawShape(ctx, f.x, f.y, f.shape, f.color);
        });
    }

    function draw(time) {
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, points[points.length - 1].y);
        points.slice().reverse().forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(0, points[0].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(140, 80, 40, 0.25)';
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(W, H);
        ctx.lineTo(W, points[points.length - 1].y);
        points.slice().reverse().forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(0, points[0].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(40, 80, 40, 0.25)';
        ctx.fill();
        ctx.restore();

        drawAccumulated(ctx);
        updateFragments(ctx);
        updateDust(ctx);

        rafDeni = requestAnimationFrame(draw);
    }

    function scheduleFragment() {
        const delay = 3000 + Math.random() * 2000;
        setTimeout(() => {
            createFragment();
            scheduleFragment();
        }, delay);
    }

    scheduleFragment();
    setTimeout(createFragment, 500); 
   
    rafDeni = requestAnimationFrame(draw);
}



function hideDeni() {
    const canvas = document.getElementById('deni-canvas');
    canvas.style.display = 'none';
    const tracesCanvas = document.getElementById('deni-traces-canvas');
    tracesCanvas.style.display = 'none';
    const tracesCtx = tracesCanvas.getContext('2d');
    tracesCtx.clearRect(0, 0, tracesCanvas.width, tracesCanvas.height);
    if (rafDeni) { cancelAnimationFrame(rafDeni); rafDeni = null; }
}

function createCuriositySymbol() {
    const { W, H } = getSize();
    const color = CURIOSITY_PALETTE[Math.floor(Math.random() * CURIOSITY_PALETTE.length)];
    const radius = 20 + Math.random() * 10;
    const margin = radius + 20;

    const baseAngle = Math.random() * Math.PI * 2;

    const branches = [];
    let currentAngle = baseAngle;
    for (let i = 0; i < 6; i++) {
        const spread = (Math.PI * 2 / 6) * (0.8 + Math.random() * 0.4);
        currentAngle += spread;

        const segmentCount = 2 + Math.floor(Math.random() * 1);
        const curves = [];
        for (let s = 0; s < segmentCount; s++) {
            const curveSide = s % 2 === 0 ? 1 : -1;
            curves.push(curveSide * (0.2 + Math.random() * 0.35));
        }

        branches.push({
            angle: currentAngle,
            curves,
            segmentCount,
            particles: []
        });
    }

    return {
        x: margin + Math.random() * (W - margin * 2),
        y: margin + Math.random() * (H - margin * 2),
        radius,
        color,
        branches,
        life: 1,     
        phase: 'in', 
        age: 0,
        lifespan: 10000,  
        birthTime: performance.now()
    };
}

function drawBranch(ctx, symbol, branch) {
    const innerRadius = symbol.radius * 0.3;
    const outerRadius = symbol.radius;
    const { r, g, b } = symbol.color;

    // Calcule tous les points de la branche
    const points = [];
    for (let s = 0; s <= branch.segmentCount; s++) {
        const t = s / branch.segmentCount;
        const dist = innerRadius + (outerRadius - innerRadius) * t;
        const perpAngle = branch.angle + Math.PI / 2;
        const curve = s < branch.segmentCount ? branch.curves[s] : 0;
        points.push({
            x: symbol.x + Math.cos(branch.angle) * dist + Math.cos(perpAngle) * dist * curve * 0.3,
            y: symbol.y + Math.sin(branch.angle) * dist + Math.sin(perpAngle) * dist * curve * 0.3
        });
    }

    // Construit le path complet avec points de contrôle entre chaque point
    const allCps = [];
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let s = 0; s < points.length - 1; s++) {
        const p0 = points[s];
        const p1 = points[s + 1];
        const perpAngle = branch.angle + Math.PI / 2;
        const curve = branch.curves[s] || 0;
        const segLen = outerRadius / branch.segmentCount;

        const cp1x = p0.x + Math.cos(branch.angle) * segLen * 0.33 + Math.cos(perpAngle) * segLen * curve;
        const cp1y = p0.y + Math.sin(branch.angle) * segLen * 0.33 + Math.sin(perpAngle) * segLen * curve;
        const cp2x = p0.x + Math.cos(branch.angle) * segLen * 0.66 + Math.cos(perpAngle) * segLen * curve;
        const cp2y = p0.y + Math.sin(branch.angle) * segLen * 0.66 + Math.sin(perpAngle) * segLen * curve;

        allCps.push({ cp1x, cp1y, cp2x, cp2y, endX: p1.x, endY: p1.y, startX: p0.x, startY: p0.y });
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p1.x, p1.y);
    }

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${symbol.life * 0.2})`;
    ctx.lineWidth = 6;
    ctx.filter = 'blur(4px)';
    ctx.stroke();
    ctx.filter = 'none';

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    allCps.forEach(cp => ctx.bezierCurveTo(cp.cp1x, cp.cp1y, cp.cp2x, cp.cp2y, cp.endX, cp.endY));
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${symbol.life * 0.6})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    return {
        startX: points[0].x, startY: points[0].y,
        endX: points[points.length-1].x, endY: points[points.length-1].y,
        allCps
    };
}

function bezierPoint(t, x0, y0, cp1x, cp1y, cp2x, cp2y, x1, y1) {
    const mt = 1 - t;
    return {
        x: mt*mt*mt*x0 + 3*mt*mt*t*cp1x + 3*mt*t*t*cp2x + t*t*t*x1,
        y: mt*mt*mt*y0 + 3*mt*mt*t*cp1y + 3*mt*t*t*cp2y + t*t*t*y1
    };
}

function updateParticles(ctx, canvas, symbol, branch, branchPoints) {
    const { r, g, b } = symbol.color;
    const lr = Math.min(r + 60, 255);
    const lg = Math.min(g + 60, 255);
    const lb = Math.min(b + 60, 255);
    const segCount = branchPoints.allCps.length;

    if (Math.random() < 0.001) {
        branch.particles.push({
            t: 0,
            speed: 0.003 + Math.random() * 0.004,
            size: 0.5 + Math.random() * 0.5
        });
    }

    for (let i = branch.particles.length - 1; i >= 0; i--) {
        const p = branch.particles[i];
        p.t += p.speed;
        if (p.t >= 1) { branch.particles.splice(i, 1); continue; }

        const segT = p.t * segCount;
        const segIndex = Math.min(Math.floor(segT), segCount - 1);
        const localT = segT - segIndex;
        const cp = branchPoints.allCps[segIndex];

        const pos = bezierPoint(
            localT,
            cp.startX, cp.startY,
            cp.cp1x, cp.cp1y,
            cp.cp2x, cp.cp2y,
            cp.endX, cp.endY
        );

        const fade = p.t < 0.1 ? p.t / 0.1 : p.t > 0.8 ? (1 - p.t) / 0.2 : 1;
        const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, p.size * 2.5);
        gradient.addColorStop(0, `rgba(${lr}, ${lg}, ${lb}, ${symbol.life * fade * 0.9})`);
        gradient.addColorStop(1, `rgba(${lr}, ${lg}, ${lb}, 0)`);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
    }
}

function curiosityLoop(canvas) {
    const ctx = canvas.getContext('2d');

    function draw() {
        const now = performance.now();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = curiositySymbols.length - 1; i >= 0; i--) {
            const symbol = curiositySymbols[i];
            const age = now - symbol.birthTime;

            if (symbol.phase === 'in') {
                symbol.life = Math.min(age / 800, 1);
                if (symbol.life >= 1) {
                    symbol.phase = 'stable';
                    paintCuriosityHalo(symbol); 
                }
            } else if (symbol.phase === 'stable') {
                if (age >= symbol.lifespan) symbol.phase = 'out';
            } else if (symbol.phase === 'out') {
                symbol.life = Math.max(1 - (age - symbol.lifespan) / 800, 0);
                if (symbol.life <= 0) {
                    curiositySymbols.splice(i, 1);
                    continue;
                }
            }

            symbol.branches.forEach(branch => {
                const branchPoints = drawBranch(ctx, symbol, branch);
                updateParticles(ctx, canvas, symbol, branch, branchPoints);
            });
        }

        curiosityRAF = requestAnimationFrame(draw);
    }

    curiosityRAF = requestAnimationFrame(draw);
}

function scheduleSpawn(canvas) {
    const delay = 1500 + Math.random() * 1000;
    curiositySpawnTimeout = setTimeout(() => {
        if (curiositySymbols.length < 4) {
            curiositySymbols.push(createCuriositySymbol());
        }
        scheduleSpawn(canvas);
    }, delay);
}

function showCuriosity() {
    const bgCanvas = document.getElementById('curiosity-bg-canvas');
    bgCanvas.style.display = 'block';
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;

    const canvas = document.getElementById('curiosity-canvas');
    canvas.style.display = 'block';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    curiosityLoop(canvas);
    scheduleSpawn(canvas);
    curiositySymbols.push(createCuriositySymbol());
}

function hideCuriosity() {
    const canvas = document.getElementById('curiosity-canvas');
    canvas.style.display = 'none';
    const bgCanvas = document.getElementById('curiosity-bg-canvas');
    bgCanvas.style.display = 'none';
    const bgCtx = bgCanvas.getContext('2d');
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

    if (curiosityRAF) { cancelAnimationFrame(curiosityRAF); curiosityRAF = null; }
    if (curiositySpawnTimeout) { clearTimeout(curiositySpawnTimeout); curiositySpawnTimeout = null; }
    curiositySymbols.length = 0;
}

function paintCuriosityHalo(symbol) {
    const bgCanvas = document.getElementById('curiosity-bg-canvas');
    const bgCtx = bgCanvas.getContext('2d');
    const { r, g, b } = symbol.color;

    const haloRadius = symbol.radius * (2.5 + Math.random() * 2);

    const angle = Math.random() * Math.PI * 2;
    const offset = symbol.radius * (0.5 + Math.random() * 1.0);
    const cx = symbol.x + Math.cos(angle) * offset;
    const cy = symbol.y + Math.sin(angle) * offset;

    const gradient = bgCtx.createRadialGradient(cx, cy, 0, cx, cy, haloRadius);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.06)`);
    gradient.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.03)`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    bgCtx.beginPath();
    bgCtx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
    bgCtx.fillStyle = gradient;
    bgCtx.fill();
}

function drawUniverseBackground(canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    const bgGradient = ctx.createLinearGradient(0, 0, 0, H);
    bgGradient.addColorStop(0, 'rgba(2, 5, 20, 0.95)');
    bgGradient.addColorStop(0.6, 'rgba(5, 10, 35, 0.90)');
    bgGradient.addColorStop(1, 'rgba(10, 20, 50, 0.85)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, W, H);

    const horizonY = H * 0.82;
    const horizonGradient = ctx.createRadialGradient(
        W / 2, H * 1.1, 
        H * 0.05,
        W / 2, H * 1.1,
        H * 0.75
    );
    horizonGradient.addColorStop(0, 'rgba(40, 80, 120, 0.35)');
    horizonGradient.addColorStop(0.4, 'rgba(20, 45, 80, 0.18)');
    horizonGradient.addColorStop(0.7, 'rgba(10, 25, 50, 0.08)');
    horizonGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = horizonGradient;
    ctx.fillRect(0, 0, W, H);

    const lineGradient = ctx.createLinearGradient(W * 0.1, 0, W * 0.9, 0);
    lineGradient.addColorStop(0, 'rgba(60, 100, 160, 0)');
    lineGradient.addColorStop(0.3, 'rgba(60, 100, 160, 0.15)');
    lineGradient.addColorStop(0.5, 'rgba(80, 130, 200, 0.25)');
    lineGradient.addColorStop(0.7, 'rgba(60, 100, 160, 0.15)');
    lineGradient.addColorStop(1, 'rgba(60, 100, 160, 0)');

    ctx.beginPath();
    ctx.moveTo(W * 0.05, horizonY);
    ctx.quadraticCurveTo(W / 2, horizonY - H * 0.03, W * 0.95, horizonY);
    ctx.strokeStyle = lineGradient;
    ctx.lineWidth = 0.8;
    ctx.stroke();
}

function createStar() {
    const { W, H } = getSize();
    const brightness = 0.3 + Math.random() * 0.7;

    const x = Math.random() * W;
    const y = Math.random() * H * 0.85;

    const speed = 0.08 + Math.random() * 0.12;
    const angle = Math.random() * Math.PI * 2;

    return {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        brightness,
        size: 0.5 + brightness * 1.5,
        life: 0,    
        phase: 'in',
        birthTime: performance.now(),
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
        connections: 0
    };
}

function drawStar(ctx, star) {
    const twinkle = Math.sin(star.twinkle) * 0.15 + 0.85;
    const opacity = star.life * star.brightness * twinkle;

    const haloRadius = star.size * 4;
    const halo = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, haloRadius);
    halo.addColorStop(0, `rgba(180, 210, 255, ${opacity * 0.4})`);
    halo.addColorStop(1, `rgba(180, 210, 255, 0)`);
    ctx.beginPath();
    ctx.arc(star.x, star.y, haloRadius, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    const core = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size);
    core.addColorStop(0, `rgba(240, 245, 255, ${opacity})`);
    core.addColorStop(1, `rgba(180, 210, 255, 0)`);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fillStyle = core;
    ctx.fill();
}

function drawConnections(ctx, stars) {
    stars.forEach(s => s.connections = 0);

    for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        if (a.life < 0.5) continue;
        if (!isConnectable(a)) continue;

        for (let j = i + 1; j < stars.length; j++) {
            const b = stars[j];
            if (b.life < 0.5) continue;
            if (!isConnectable(b)) continue;
            if (a.connections >= UNIVERSE_CONFIG.maxConnections) break;
            if (b.connections >= UNIVERSE_CONFIG.maxConnections) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < UNIVERSE_CONFIG.connectionDistance) {
                const opacity = (1 - dist / UNIVERSE_CONFIG.connectionDistance)
                    * Math.min(a.life, b.life) * 0.25;

                // Fil flou
                ctx.save();
                ctx.filter = 'blur(0.8px)';
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(150, 185, 230, ${opacity})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
                ctx.filter = 'none';
                ctx.restore();

                a.connections++;
                b.connections++;
            }
        }
    }
}

function isConnectable(star) {
    return star.brightness >= UNIVERSE_CONFIG.brightnessThreshold;
}

function universeLoop(canvas) {
    const ctx = canvas.getContext('2d');

    function draw() {
        const now = performance.now();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const { W, H } = getSize();
        const edgeFade = 80; 

        for (let i = universeStars.length - 1; i >= 0; i--) {
            const star = universeStars[i];

            star.x += star.vx;
            star.y += star.vy;
            star.twinkle += star.twinkleSpeed;

            const distLeft   = star.x;
            const distRight  = W - star.x;
            const distTop    = star.y;
            const distBottom = H * 0.85 - star.y;
            const minDist = Math.min(distLeft, distRight, distTop, distBottom);

            if (minDist < 0) {
                universeStars.splice(i, 1);
                continue;
            }

            if (star.phase === 'in') {
                star.life = Math.min(star.life + 0.008, 1);
                if (star.life >= 1) star.phase = 'stable';
            }

            if (minDist < edgeFade) {
                star.life = Math.min(star.life, minDist / edgeFade);
            }

            drawStar(ctx, star);
        }

        drawConnections(ctx, universeStars);
        universeRAF = requestAnimationFrame(draw);
    }

    universeRAF = requestAnimationFrame(draw);
}

function scheduleStarSpawn() {
    const delay = UNIVERSE_CONFIG.spawnInterval * (0.5 + Math.random());
    universeSpawnTimeout = setTimeout(() => {
        if (universeStars.length < UNIVERSE_CONFIG.maxStars) {
            universeStars.push(createStar());
        }
        const deficit = UNIVERSE_CONFIG.maxStars - universeStars.length;
        if (deficit > 10) {
            for (let i = 0; i < 3; i++) universeStars.push(createStar());
        }
        scheduleStarSpawn();
    }, delay);
}

function showUniverse() {
    const bgCanvas = document.getElementById('universe-bg-canvas');
    bgCanvas.style.display = 'block';
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    drawUniverseBackground(bgCanvas);

    const canvas = document.getElementById('universe-canvas');
    canvas.style.display = 'block';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    for (let i = 0; i < 20; i++) {
        const star = createStar();
        star.life = Math.random() * 0.8;
        star.phase = star.life >= 1 ? 'stable' : 'in';
        universeStars.push(star);
    }

    universeLoop(canvas);
    scheduleStarSpawn();
}

function hideUniverse() {
    const canvas = document.getElementById('universe-canvas');
    canvas.style.display = 'none';
    const bgCanvas = document.getElementById('universe-bg-canvas');
    bgCanvas.style.display = 'none';

    if (universeRAF) { cancelAnimationFrame(universeRAF); universeRAF = null; }
    if (universeSpawnTimeout) { clearTimeout(universeSpawnTimeout); universeSpawnTimeout = null; }
    universeStars.length = 0;
}

world.addEventListener('click', onFirstClick);
buildWords();
window.addEventListener('resize', redraw);