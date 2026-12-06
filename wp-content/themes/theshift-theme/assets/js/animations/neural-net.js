/**
 * assets/js/animations/neural-net.js
 *
 * "Brain" neural network — three pillar clusters connected by
 * integration pathways inside the hero arch.
 *
 *   MARKETING (cyan)  ←→  VENTAS (green)  ←→  FINANZAS (red)
 *
 * Each pillar is a nucleus that attracts its colored nodes.
 * Intra-cluster connections are bright, cross-cluster are dim
 * (representing system integration).
 *
 * Performance: IntersectionObserver, solid-color blending, throttled resize.
 * Interaction: mouse/touch attraction.
 *
 * @package TheShift
 */

export function initNeuralNet() {
    const canvas = document.getElementById('hero-neural-canvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    const mask = canvas.closest('.hero__arch-mask');
    if (!mask) return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const isArchShape = true; // Both desktop arch and mobile dome use semicircular containment

    /* ── Configuration ── */
    const NODE_COUNT   = isMobile ? 18 : 30;
    const CONNECT_DIST = isMobile ? 70 : 120;
    const CONNECT_SQ   = CONNECT_DIST * CONNECT_DIST;
    const BASE_SPEED   = 0.12;
    const MOUSE_RADIUS = 150;
    const MOUSE_FORCE  = 0.015;
    const NUCLEUS_PULL = 0.003;

    const COLORS = [
        { r: 0,   g: 229, b: 255 }, // marketing (cyan)
        { r: 45,  g: 227, b: 138 }, // ventas (green)
        { r: 255, g: 46,  b: 77  }, // finanzas (red)
    ];

    const LABELS = ['MARKETING', 'VENTAS', 'FINANZAS'];

    /* ── Brain topology — 3 nuclei ──
       Desktop (tall arch): triangular arrangement
       Mobile  (dome):      pyramid — MKT top, VENTAS+FIN base */
    const NUCLEI = isMobile
        ? [ // Pyramid inside dome
            { x: 0.50, y: 0.25 },
            { x: 0.30, y: 0.62 },
            { x: 0.70, y: 0.62 },
        ]
        : [
            { x: 0.38, y: 0.25 },
            { x: 0.62, y: 0.50 },
            { x: 0.45, y: 0.76 },
        ];

    let nodes = [];
    let W = 0, H = 0, raf;
    let isVisible = true;
    let pointer = { x: -1000, y: -1000, active: false };
    let resizePending = false;
    let spreadR = 50;


    /* ── Resize (throttled) ─────────────────────────────── */

    function resize() {
        if (resizePending) return;
        resizePending = true;
        requestAnimationFrame(() => {
            const rect = mask.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1) { resizePending = false; return; }
            W = canvas.width  = rect.width;
            H = canvas.height = rect.height;
            spreadR = Math.min(W, H) * (isMobile ? 0.13 : 0.16);
            if (nodes.length === 0) seedNodes();
            resizePending = false;
        });
    }


    /* ── Arch containment ───────────────────────────────── */

    function isInsideArch(x, y, m) {
        m = m || 0;
        if (!isArchShape) {
            return x >= m && x <= W - m && y >= m && y <= H - m;
        }
        const R = W / 2;
        if (y >= R) return x >= m && x <= W - m && y <= H - m;
        const dx = x - R, dy = y - R;
        return (dx * dx + dy * dy) <= (R - m) * (R - m);
    }

    function constrainToArch(n) {
        const m = 6;
        if (!isArchShape) {
            if (n.x < m)     { n.x = m;     n.vx =  Math.abs(n.vx); }
            if (n.x > W - m) { n.x = W - m; n.vx = -Math.abs(n.vx); }
            if (n.y < m)     { n.y = m;     n.vy =  Math.abs(n.vy); }
            if (n.y > H - m) { n.y = H - m; n.vy = -Math.abs(n.vy); }
            return;
        }
        const R = W / 2;
        if (n.y >= R) {
            if (n.x < m)     { n.x = m;     n.vx =  Math.abs(n.vx); }
            if (n.x > W - m) { n.x = W - m; n.vx = -Math.abs(n.vx); }
            if (n.y > H - m) { n.y = H - m; n.vy = -Math.abs(n.vy); }
            return;
        }
        const dx = n.x - R, dy = n.y - R;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxR = R - m;
        if (dist > maxR && dist > 0) {
            const s = maxR / dist;
            n.x = R + dx * s;
            n.y = R + dy * s;
            const nx = dx / dist, ny = dy / dist;
            const dot = n.vx * nx + n.vy * ny;
            n.vx -= 2 * dot * nx;
            n.vy -= 2 * dot * ny;
        }
    }


    /* ── Seed nodes around their nucleus ─────────────────── */

    function seedNodes() {
        nodes = [];
        const perGroup = Math.floor(NODE_COUNT / 3);
        const extra    = NODE_COUNT % 3;

        for (let g = 0; g < 3; g++) {
            const count = perGroup + (g < extra ? 1 : 0);
            const nucX  = NUCLEI[g].x * W;
            const nucY  = NUCLEI[g].y * H;

            for (let i = 0; i < count; i++) {
                const ang = Math.random() * Math.PI * 2;
                const rad = Math.random() * spreadR;
                let x = nucX + Math.cos(ang) * rad;
                let y = nucY + Math.sin(ang) * rad;
                if (!isInsideArch(x, y, 8)) { x = nucX; y = nucY; }

                const speed  = BASE_SPEED + Math.random() * 0.1;
                const mAngle = Math.random() * Math.PI * 2;

                nodes.push({
                    x, y,
                    vx: Math.cos(mAngle) * speed,
                    vy: Math.sin(mAngle) * speed,
                    r:  1.8 + Math.random() * 2,
                    g:  g,                          // cluster index
                    color: COLORS[g],
                    phase:    Math.random() * Math.PI * 2,
                    driftFreq: 0.4 + Math.random() * 0.6,
                    driftOff:  Math.random() * Math.PI * 2,
                    driftAmp:  0.15 + Math.random() * 0.2,
                });
            }
        }
    }


    /* ── Main render loop ────────────────────────────────── */

    function draw(ts) {
        if (!isVisible) { raf = requestAnimationFrame(draw); return; }
        ctx.clearRect(0, 0, W, H);
        const t = ts * 0.001;

        /* ── Update positions ── */
        for (const n of nodes) {
            // Organic drift
            const drift = Math.sin(t * n.driftFreq + n.driftOff);
            n.x += n.vx + drift * n.driftAmp;
            n.y += n.vy + drift * n.driftAmp * 0.4;

            // Nucleus attraction — keeps cluster cohesion
            const nucX = NUCLEI[n.g].x * W;
            const nucY = NUCLEI[n.g].y * H;
            const dx = nucX - n.x;
            const dy = nucY - n.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 1) {
                const pull = Math.min(dist / (spreadR * 2), 1) * NUCLEUS_PULL;
                n.vx += (dx / dist) * pull;
                n.vy += (dy / dist) * pull;
            }

            // Pointer attraction
            if (pointer.active) {
                const px = pointer.x - n.x;
                const py = pointer.y - n.y;
                const pd = Math.sqrt(px * px + py * py);
                if (pd < MOUSE_RADIUS && pd > 1) {
                    const f = (1 - pd / MOUSE_RADIUS) * MOUSE_FORCE;
                    n.vx += (px / pd) * f;
                    n.vy += (py / pd) * f;
                }
            }

            // Damping
            n.vx *= 0.996;
            n.vy *= 0.996;
            constrainToArch(n);
        }


        /* ── Layer 1: Nucleus regions (faint dashed rings) ── */
        const ringR = spreadR * 1.15;
        ctx.setLineDash([4, 4]);
        for (let g = 0; g < 3; g++) {
            const nx = NUCLEI[g].x * W;
            const ny = NUCLEI[g].y * H;
            const c  = COLORS[g];

            // Fill
            ctx.beginPath();
            ctx.arc(nx, ny, ringR, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},0.03)`;
            ctx.fill();

            // Ring
            ctx.beginPath();
            ctx.arc(nx, ny, ringR, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${c.r},${c.g},${c.b},0.09)`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
        }
        ctx.setLineDash([]);


        /* ── Layer 2: Connections ── */
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i], b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const dSq = dx * dx + dy * dy;
                if (dSq >= CONNECT_SQ) continue;

                const d    = Math.sqrt(dSq);
                const base = 1 - d / CONNECT_DIST;
                const same = a.g === b.g;

                // Intra-cluster: bright | Inter-cluster: dim (integration)
                const alpha = same ? base * 0.50 : base * 0.18;
                const lw    = same ? 0.8 : 0.5;

                const cr = (a.color.r + b.color.r) >> 1;
                const cg = (a.color.g + b.color.g) >> 1;
                const cb = (a.color.b + b.color.b) >> 1;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha})`;
                ctx.lineWidth = lw;
                ctx.stroke();
            }
        }


        /* ── Layer 3: Nodes ── */
        for (const n of nodes) {
            const pulse = 0.7 + 0.3 * Math.sin(t * 1.5 + n.phase);
            const r  = n.r * pulse;
            const cr = n.color.r, cg = n.color.g, cb = n.color.b;

            // Halo
            ctx.beginPath();
            ctx.arc(n.x, n.y, r * 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},0.06)`;
            ctx.fill();

            // Body
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},0.85)`;
            ctx.fill();

            // Core
            ctx.beginPath();
            ctx.arc(n.x, n.y, r * 0.45, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},1)`;
            ctx.fill();
        }


        /* ── Layer 4: Nucleus glow + labels ── */
        for (let g = 0; g < 3; g++) {
            const nx = NUCLEI[g].x * W;
            const ny = NUCLEI[g].y * H;
            const c  = COLORS[g];

            // Radial glow
            const glowR = spreadR * 0.5;
            const grd = ctx.createRadialGradient(nx, ny, 0, nx, ny, glowR);
            grd.addColorStop(0, `rgba(${c.r},${c.g},${c.b},0.14)`);
            grd.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.beginPath();
            ctx.arc(nx, ny, glowR, 0, Math.PI * 2);
            ctx.fillStyle = grd;
            ctx.fill();

            // Label
            const fs = isMobile ? 7 : 8;
            ctx.font = `600 ${fs}px "Inter","Space Grotesk",sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},0.55)`;
            ctx.fillText(LABELS[g], nx, ny + 2);
        }

        raf = requestAnimationFrame(draw);
    }


    /* ── Mouse ──────────────────────────────────────────── */

    mask.addEventListener('mousemove', (e) => {
        const r = mask.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
        pointer.active = true;
    });
    mask.addEventListener('mouseleave', () => { pointer.active = false; });


    /* ── Touch ──────────────────────────────────────────── */

    function onTouch(e) {
        if (e.touches.length) {
            const r = mask.getBoundingClientRect();
            pointer.x = e.touches[0].clientX - r.left;
            pointer.y = e.touches[0].clientY - r.top;
            pointer.active = true;
        }
    }
    mask.addEventListener('touchstart', onTouch, { passive: true });
    mask.addEventListener('touchmove',  onTouch, { passive: true });
    mask.addEventListener('touchend', () => { pointer.active = false; }, { passive: true });


    /* ── Visibility — pause off-screen ──────────────────── */

    const visObs = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 });
    visObs.observe(canvas);


    /* ── Init ───────────────────────────────────────────── */

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);


    /* ── Cleanup ────────────────────────────────────────── */

    const domObs = new MutationObserver(() => {
        if (!document.contains(canvas)) {
            cancelAnimationFrame(raf);
            visObs.disconnect();
            domObs.disconnect();
        }
    });
    domObs.observe(document.body, { childList: true, subtree: true });
}
