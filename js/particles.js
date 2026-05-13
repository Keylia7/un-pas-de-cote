
function startSnow(canvas) {
    const ctx = canvas.getContext('2d');
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    const crystal = Array.from({ length: canvasHeight }, () => new Array(canvasWidth).fill(null));
    const heights = new Array(canvasWidth).fill(0);
    const heightsTop = new Array(canvasWidth).fill(0);

    // Particules actives
    const flakes = [];

    function spawnGreen() {
        let col = -1;
        for (let attempt = 0; attempt < 10; attempt++) {
            const c = Math.floor(Math.random() * canvasWidth);
            if (heightsTop[c] + heights[c] < canvasHeight - 2) {
                col = c;
                break;
            }
        }

        if (col === -1) return;

        const x = col + Math.random();
        const startY = heightsTop[col];

        flakes.push({
            x: x,
            y: startY,
            vx: (Math.random() - 0.5) * 0.4,
            vy: 0.8 + Math.random() * 1.2,
            type: 'green'
        });

        const pixelsPerSpawn = 2; 
        for (let i = 0; i < pixelsPerSpawn; i++) {
            const row = heightsTop[col];
            if (row < canvasHeight && crystal[row][col] === null && row < canvasHeight - heights[col]) {
                crystal[row][col] = 'green';
                heightsTop[col]++;
            } else {
                break; 
            }
        }
    }
    

    function update() {
        const centerX = canvasWidth / 2;

        for (let i = flakes.length - 1; i >= 0; i--) {
            const f = flakes[i];

            // Border attraction
            const distFromCenter = f.x - centerX;
            f.vx += distFromCenter > 0 ? 0.005 : -0.005;
            f.vx = Math.max(-2.5, Math.min(2.5, f.vx));

            f.x += f.vx;
            f.y += f.vy;

            f.x = Math.max(0, Math.min(canvasWidth - 1, f.x));

            const col = Math.floor(f.x);
            const row = Math.floor(f.y);

            let shouldFreeze = false;

            if (f.type === 'green') {
                const nextRow = Math.floor(f.y + f.vy);
                
                let freezeRow = -1;
                for (let r = row; r <= Math.min(nextRow, canvasHeight - 1); r++) {
                    if (r >= canvasHeight - 1) {
                        freezeRow = canvasHeight - 1;
                        break;
                    }
                    if (crystal[r + 1]?.[col] !== null) {
                        freezeRow = r;
                        break;
                    }
                }
                
                if (freezeRow !== -1) {
                    shouldFreeze = true;
                    if (freezeRow >= 0 && freezeRow < canvasHeight && crystal[freezeRow][col] === null && freezeRow > heightsTop[col] - 1) {
                        const pixelsPerFreeze = 3;
                        for (let p = 0; p < pixelsPerFreeze; p++) {
                            const targetRow = freezeRow - p;
                            if (targetRow >= 0 && targetRow < canvasHeight && crystal[targetRow][col] === null && targetRow > heightsTop[col] - 1) {
                                crystal[targetRow][col] = 'white';
                                heights[col] = canvasHeight - targetRow;
                            } else {
                                break;
                            }
                        }
                        flakes.splice(i, 1);
                        continue;
                    }
                }
            }

            if (shouldFreeze && row >= 0 && row < canvasHeight && col >= 0 && col < canvasWidth) {
                crystal[Math.min(row, canvasHeight - 1)][col] = f.type;
                flakes.splice(i, 1);
            }
        }
    }

    function smooth() {
        const maxDiff = 2;

        for (let x = 0; x < canvasWidth; x++) {
            const h = heights[x];
            if (h === 0) continue;

            // Vérifie droite
            if (x < canvasWidth - 1 && h - heights[x + 1] > maxDiff) {
                const fromRow = canvasHeight - h;
                const toRow = canvasHeight - heights[x + 1] - 1;
                if (fromRow >= 0 && fromRow < canvasHeight && toRow >= 0 && toRow < canvasHeight) {
                    crystal[fromRow][x] = null;
                    heights[x]--;
                    crystal[toRow][x + 1] = 'white';
                    heights[x + 1]++;
                }
            }

            if (x > 0 && h - heights[x - 1] > maxDiff) {
                const fromRow = canvasHeight - h;
                const toRow = canvasHeight - heights[x - 1] - 1;
                if (fromRow >= 0 && fromRow < canvasHeight && toRow >= 0 && toRow < canvasHeight) {
                    crystal[fromRow][x] = null;
                    heights[x]--;
                    crystal[toRow][x - 1] = 'white';
                    heights[x - 1]++;
                }
            }
        }
    }

    function lerp(a, b, t) { return a + (b - a) * t; }

    function draw() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        for (let y = 0; y < canvasHeight; y++) {
            for (let x = 0; x < canvasWidth; x++) {
            if (crystal[y][x] === 'green') {
                ctx.fillStyle = 'rgba(60, 160, 60, 0.92)';
                ctx.fillRect(x, y, 1, 1);
            } else if (crystal[y][x] === 'white') {
                ctx.fillStyle = 'rgba(220, 235, 220, 0.92)';
                ctx.fillRect(x, y, 1, 1);
            }
            }
        }

        flakes.forEach(f => {
            let color;
            if (f.type === 'green') {
            const progress = f.y / canvasHeight;
            const r = Math.round(lerp(60, 220, progress));
            const g = Math.round(lerp(180, 235, progress));
            const b = Math.round(lerp(60, 220, progress));
            color = `rgba(${r},${g},${b},0.8)`;
            } else {
            const progress = 1 - (f.y / canvasHeight);
            const r = Math.round(lerp(60, 220, progress));
            const g = Math.round(lerp(180, 235, progress));
            const b = Math.round(lerp(60, 220, progress));
            color = `rgba(${r},${g},${b},0.8)`;
            }
            ctx.beginPath();
            ctx.arc(f.x, f.y, 1.2, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });
    }

    function loop() {
        if (Math.random() < 0.85) spawnGreen();  
        update();
        smooth();
        draw();
        requestAnimationFrame(loop);
    }

    loop();
}
