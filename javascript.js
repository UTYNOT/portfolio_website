window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', () => {
        resizeCanvas();
        generateTriangles();
    });

    const TRIANGLE_COUNT = 40; // Fewer triangles for clarity and performance
    let triangles = [];
    function generateTriangles() {
        triangles = [];
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        for (let i = 0; i < TRIANGLE_COUNT; i++) {
            const angle = Math.random() * Math.PI * 2;
            const baseRadius = Math.random() * Math.min(canvas.width, canvas.height) / 2.2;
            // Blue shades only
            const blueHue = 190 + Math.random() * 40; // between 190 and 230
            const color = `hsl(${blueHue}, 70%, ${50 + Math.random() * 30}%)`;
            // Different triangle shapes
            const sizeA = Math.random() * 40 + 30;
            const sizeB = Math.random() * 40 + 30;
            const sizeC = Math.random() * 40 + 30;
            const speed = Math.random() * 0.5 + 0.5;
            const rotationSpeed = (Math.random() - 0.5) * 0.02;
            const height = Math.random() * 30 + 20;
            triangles.push({
                baseRadius,
                angle,
                color,
                sizeA,
                sizeB,
                sizeC,
                speed,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed,
                height
            });
        }
    }
    generateTriangles();

    function drawTriangles(progress, time) {
        // Gradient background for hero
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, "#00bcd4");
        grad.addColorStop(0.5, "#4dd0e1");
        grad.addColorStop(1, "#0097a7");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        for (const t of triangles) {
            const spread = t.baseRadius * progress * t.speed;
            const wobble = Math.sin(time / 500 + t.angle * 3) * 10;
            const x = cx + Math.cos(t.angle) * (spread + wobble);
            const y = cy + Math.sin(t.angle) * (spread + wobble);
            t.rotation += t.rotationSpeed;

            // 3D triangle vertices, all sides different
            const v0 = { x: 0, y: -t.sizeA / 2 };
            const v1 = { x: -t.sizeB / 2, y: t.sizeB / 2 };
            const v2 = { x: t.sizeC / 2, y: t.sizeC / 2 };
            const v0_3d = { x: v0.x, y: v0.y - t.height };

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(t.rotation);

            // Draw base triangle (shadow)
            ctx.beginPath();
            ctx.moveTo(v0.x, v0.y);
            ctx.lineTo(v1.x, v1.y);
            ctx.lineTo(v2.x, v2.y);
            ctx.closePath();
            ctx.fillStyle = t.color;
            ctx.globalAlpha = 0.35;
            ctx.shadowColor = t.color;
            ctx.shadowBlur = 18;
            ctx.fill();

            // Draw "3D" face
            ctx.beginPath();
            ctx.moveTo(v0.x, v0.y);
            ctx.lineTo(v1.x, v1.y);
            ctx.lineTo(v0_3d.x, v0_3d.y);
            ctx.closePath();
            ctx.fillStyle = t.color;
            ctx.globalAlpha = 0.55;
            ctx.shadowBlur = 0;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(v0.x, v0.y);
            ctx.lineTo(v2.x, v2.y);
            ctx.lineTo(v0_3d.x, v0_3d.y);
            ctx.closePath();
            ctx.fillStyle = t.color;
            ctx.globalAlpha = 0.75;
            ctx.fill();

            ctx.restore();
        }
    }

    const duration = 14000;
    function animate(ts) {
        const t = (ts / duration) % 1;
        const progress = (Math.sin(t * Math.PI * 2) + 1) / 2;
        drawTriangles(progress, ts);
        requestAnimationFrame(animate);
    }
    animate();
});
