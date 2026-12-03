(function () {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spacing = 36;
    const radius = 140;
    const maxPull = 10;

    function initGridFx(container) {
        if (!container || container.dataset.gridFxInit) return;
        container.dataset.gridFxInit = '1';

        const computedPos = window.getComputedStyle(container).position;
        if (computedPos === 'static') container.style.position = 'relative';
        container.style.overflow = 'hidden';

        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
        container.insertBefore(canvas, container.firstChild);

        Array.from(container.children).forEach(function (child) {
            if (child !== canvas && window.getComputedStyle(child).position === 'static') {
                child.style.position = 'relative';
                child.style.zIndex = '1';
            }
        });

        const ctx = canvas.getContext('2d');
        let width = 0, height = 0, dpr = 1;
        let cols = 0, rows = 0;
        let points = [];
        const mouse = { x: -9999, y: -9999, active: false };

        function buildGrid() {
            const rect = container.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            if (!width || !height) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            cols = Math.ceil(width / spacing) + 1;
            rows = Math.ceil(height / spacing) + 1;
            points = [];
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const ox = c * spacing;
                    const oy = r * spacing;
                    points.push({ ox, oy, x: ox, y: oy, f: 0 });
                }
            }
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let c = 0; c < cols; c++) {
                const x = c * spacing + 0.5;
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
            }
            for (let r = 0; r < rows; r++) {
                const y = r * spacing + 0.5;
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
            }
            ctx.stroke();

            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                let tx = p.ox;
                let ty = p.oy;
                let factor = 0;

                if (!reducedMotion && mouse.active) {
                    const dx = mouse.x - p.ox;
                    const dy = mouse.y - p.oy;
                    const dist = Math.hypot(dx, dy);
                    if (dist < radius && dist > 0.001) {
                        factor = 1 - dist / radius;
                        const pull = factor * factor * maxPull;
                        tx = p.ox + (dx / dist) * pull;
                        ty = p.oy + (dy / dist) * pull;
                    }
                }

                p.x += (tx - p.x) * 0.14;
                p.y += (ty - p.y) * 0.14;
                p.f += (factor - p.f) * 0.14;
            }

            if (!reducedMotion) {
                ctx.lineWidth = 1;
                for (let r = 0; r < rows; r++) {
                    for (let c = 0; c < cols; c++) {
                        const idx = r * cols + c;
                        const p = points[idx];
                        if (p.f < 0.05) continue;
                        if (c + 1 < cols) {
                            const right = points[idx + 1];
                            const lf = Math.min(p.f, right.f);
                            if (lf > 0.05) {
                                ctx.strokeStyle = 'rgba(186, 230, 253, ' + (lf * 0.22).toFixed(3) + ')';
                                ctx.beginPath();
                                ctx.moveTo(p.x, p.y);
                                ctx.lineTo(right.x, right.y);
                                ctx.stroke();
                            }
                        }
                        if (r + 1 < rows) {
                            const down = points[idx + cols];
                            const lf = Math.min(p.f, down.f);
                            if (lf > 0.05) {
                                ctx.strokeStyle = 'rgba(186, 230, 253, ' + (lf * 0.22).toFixed(3) + ')';
                                ctx.beginPath();
                                ctx.moveTo(p.x, p.y);
                                ctx.lineTo(down.x, down.y);
                                ctx.stroke();
                            }
                        }
                    }
                }
            }

            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                const f = p.f;
                const alpha = 0.14 + f * 0.55;
                const dotRadius = 1.2 + f * 0.9;

                if (f > 0.12) {
                    ctx.shadowColor = 'rgba(186, 230, 253, ' + (f * 0.65).toFixed(3) + ')';
                    ctx.shadowBlur = f * 8;
                } else {
                    ctx.shadowBlur = 0;
                }

                ctx.fillStyle = f > 0.12
                    ? 'rgba(224, 242, 254, ' + alpha.toFixed(3) + ')'
                    : 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.shadowBlur = 0;

            if (!reducedMotion) {
                requestAnimationFrame(draw);
            }
        }

        container.addEventListener('mousemove', function (e) {
            const rect = container.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
            mouse.active = true;
        });
        container.addEventListener('mouseleave', function () {
            mouse.active = false;
        });
        window.addEventListener('resize', buildGrid);

        buildGrid();
        draw();
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-grid-fx]').forEach(initGridFx);
    });
})();
