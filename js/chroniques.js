
const CATEGORIES = [
    { id: 'roman',   label: 'roman' },
    { id: 'fiction', label: 'fiction' },
];

const CHRONIQUES = [
    {
        id: 'chinatown-interieur',
        title: 'Chinatown, Intérieur',
        author: 'Charles Yu',
        categories: ['roman', 'fiction'],
        img: 'assets/images/book_cover/charles-yu_chinatown-interieur.jpg',
        url: 'pages/charles-yu_chinatown-interieur.html'
    },
    {
        id: 'chinatown-interieur',
        title: 'Chinatown, Intérieur',
        author: 'Charles Yu',
        categories: ['roman', 'fiction'],
        img: 'assets/images/book_cover/charles-yu_chinatown-interieur.jpg',
        url: 'pages/charles-yu_chinatown-interieur.html'
    },
    {
        id: 'chinatown-interieur',
        title: 'Chinatown, Intérieur',
        author: 'Charles Yu',
        categories: ['roman', 'fiction'],
        img: 'assets/images/book_cover/charles-yu_chinatown-interieur.jpg',
        url: 'pages/charles-yu_chinatown-interieur.html'
    }
];

let activeCategories = new Set(CATEGORIES.map(c => c.id));
let currentDeck = [];   
let drawnCards = [];    
let flippedCards = new Set(); 

const categoriesEl = document.getElementById('categories');
const cardsHand = document.getElementById('cards-hand');
const eyeWrap = document.getElementById('eye-wrap');

function buildCategories() {
    CATEGORIES.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'category-btn active';
        btn.textContent = cat.label;
        btn.dataset.id = cat.id;

        btn.addEventListener('click', () => {
            if (activeCategories.has(cat.id)) {
                if (activeCategories.size > 1) {
                    activeCategories.delete(cat.id);
                    btn.classList.remove('active');
                }
            } else {
                activeCategories.add(cat.id);
                btn.classList.add('active');
            }
            deal();
        });

        categoriesEl.appendChild(btn);
    });
}

function buildDeck() {
    return CHRONIQUES.filter(c =>
        c.categories.some(cat => activeCategories.has(cat))
    );
}

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function pickCards(deck, count) {
    const shuffled = shuffle(deck);
    const result = [];
    for (let i = 0; i < count; i++) {
        result.push(shuffled[i % shuffled.length]);
    }
    return result;
}

function getCardTransform(index, total) {
    const midIndex = (total - 1) / 2;
    const relIndex = index - midIndex;

    const maxAngle = 20;
    const rotation = relIndex * (maxAngle / Math.max(midIndex, 1));

    const spreadX = 120;
    const translateX = relIndex * (spreadX / Math.max(midIndex, 1));

    const maxDrop = 50;
    const translateY = (relIndex * relIndex) * (maxDrop / Math.max(midIndex * midIndex, 1));

    const zIndex = index + 1;

    return {
        transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotation}deg)`,
        zIndex
    };
}

function createBackPattern() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 150');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const border = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    border.setAttribute('x', '0');
    border.setAttribute('y', '0');
    border.setAttribute('width', '98');
    border.setAttribute('height', '150');
    border.setAttribute('rx', '2');
    border.setAttribute('fill', 'none');
    border.setAttribute('stroke', 'rgba(220,205,175,0.18)');
    border.setAttribute('stroke-width', '0.6');
    svg.appendChild(border);

    const diamond = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    diamond.setAttribute('points', '50,20 80,75 50,130 20,75');
    diamond.setAttribute('fill', 'none');
    diamond.setAttribute('stroke', 'rgba(220,205,175,0.5)');
    diamond.setAttribute('stroke-width', '0.6');
    svg.appendChild(diamond);

    const inner = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    inner.setAttribute('points', '50,35 68,75 50,115 32,75');
    inner.setAttribute('fill', 'none');
    inner.setAttribute('stroke', 'rgba(220,205,175,0.3)');
    inner.setAttribute('stroke-width', '0.5');
    svg.appendChild(inner);

    const rays = [[50,75,50,20],[50,75,80,75],[50,75,50,130],[50,75,20,75],
                  [50,75,65,38],[50,75,65,112],[50,75,35,112],[50,75,35,38]];
    rays.forEach(([x1,y1,x2,y2]) => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1); line.setAttribute('y1', y1);
        line.setAttribute('x2', x2); line.setAttribute('y2', y2);
        line.setAttribute('stroke', 'rgba(220,205,175,0.15)');
        line.setAttribute('stroke-width', '0.4');
        svg.appendChild(line);
    });

    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', '50'); dot.setAttribute('cy', '75'); dot.setAttribute('r', '2');
    dot.setAttribute('fill', 'rgba(220,205,175,0.4)');
    svg.appendChild(dot);

    svg.style.transformOrigin = 'center';

    return svg;
}

function createReadIcon() {
    const wrap = document.createElement('div');
    wrap.className = 'card-read-icon';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 60 50');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'rgba(30,25,15,0.65)');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    // Plume — tuyau
    const quill = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    quill.setAttribute('d', 'M 30 2 C 45 5 52 15 48 28 C 44 38 35 42 28 40 L 18 48');
    quill.setAttribute('stroke-width', '0.8');
    svg.appendChild(quill);

    // Plume — barbes droites
    const barbs1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    barbs1.setAttribute('d', 'M 30 2 C 20 8 14 18 18 48');
    barbs1.setAttribute('stroke-width', '0.8');
    svg.appendChild(barbs1);

    // Barbes intérieures
    const barbs2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    barbs2.setAttribute('d', 'M 38 8 C 30 12 24 20 22 32 M 44 16 C 36 18 30 26 28 36');
    barbs2.setAttribute('stroke-width', '0.4');
    svg.setAttribute('stroke', 'rgba(30,25,15,0.65)');
    svg.appendChild(barbs2);

    // Trait ondulé sous la plume — comme une signature
    const wave = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    wave.setAttribute('d', 'M 8 46 Q 18 42 28 46 Q 38 50 48 46');
    wave.setAttribute('stroke-width', '0.7');
    wave.setAttribute('stroke', 'rgba(30,25,15,0.45)');
    svg.appendChild(wave);

    wrap.appendChild(svg);

    return wrap;
}

function createCard(chronique, index, total) {
    const { transform, zIndex } = getCardTransform(index, total);

    const wrap = document.createElement('div');
    wrap.className = 'card-wrap';
    wrap.style.setProperty('--card-base-transform', transform);
    wrap.style.transform = transform;
    wrap.style.zIndex = zIndex;

    const back = document.createElement('div');
    back.className = 'card-face card-back';
    back.appendChild(createBackPattern());
    wrap.appendChild(back);

    const front = document.createElement('div');
    front.className = 'card-face card-front';

    if (chronique) {
        const img = document.createElement('img');
        img.src = chronique.img;
        img.alt = chronique.title;
        front.appendChild(img);

        const overlay = document.createElement('div');
        overlay.className = 'card-overlay';

        const veil = document.createElement('div');
        veil.className = 'card-veil';

        const veilText = document.createElement('div');
        veilText.className = 'card-veil-text';

        const title = document.createElement('div');
        title.className = 'card-title';
        title.textContent = chronique.title;

        const author = document.createElement('div');
        author.className = 'card-author';
        author.textContent = chronique.author;

        veilText.appendChild(title);
        veilText.appendChild(author);
        veil.appendChild(veilText);
        veil.appendChild(createReadIcon());
        overlay.appendChild(veil);
        front.appendChild(overlay);
    }

    wrap.appendChild(front);

    wrap.addEventListener('click', () => {
        if (!flippedCards.has(index)) {
            flippedCards.add(index);
            wrap.classList.add('flipped');
            wrap.style.transform = transform + ' rotateY(180deg)';
            wrap.style.zIndex = 60;
            back.style.pointerEvents = 'none';
        } else if (chronique) {
            window.location.href = chronique.url;
        }
    });

    wrap.addEventListener('mouseenter', () => {
        if (!flippedCards.has(index)) {
            wrap.style.transform = transform + ' scale(1.06) translateY(-8px)';
        }
    });

    wrap.addEventListener('mouseleave', () => {
        if (flippedCards.has(index)) {
            wrap.style.transform = transform + ' rotateY(180deg)';
        } else {
            wrap.style.transform = transform;
        }
    });

    return wrap;
}


function deal() {
    cardsHand.innerHTML = '';
    flippedCards.clear();

    currentDeck = buildDeck();
    const count = Math.min(Math.max(currentDeck.length, 1), 7);
    drawnCards = pickCards(currentDeck, count);

    drawnCards.forEach((chronique, i) => {
        const card = createCard(chronique, i, drawnCards.length);
        card.style.opacity = '0';
        card.style.transition = 'opacity 0.5s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1)';
        cardsHand.appendChild(card);
        setTimeout(() => { card.style.opacity = '1'; }, i * 120);
    });
}

eyeWrap.addEventListener('click', () => {
    // Animation clin d'oeil
    const eyeSvg = document.getElementById('eye-svg');
    eyeSvg.style.transform = 'scaleY(0.05)';
    setTimeout(() => {
        eyeSvg.style.transform = '';
        deal();
    }, 300);
});

buildCategories();
deal();