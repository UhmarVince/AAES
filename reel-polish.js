/*
 * AAES Progressive Interactive Polish (Reel 3 concepts)
 * - Fluid cursor blueprint spotlight
 * - Text pressure precision heading response
 * - 3D perspective depth on project & showcase cards
 * Respects prefers-reduced-motion and leaves core JS untouched.
 */
(function () {
    'use strict';

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    function init() {
        // 1. Fluid cursor blueprint spotlight
        var spotlight = document.createElement('div');
        spotlight.className = 'aaes-blueprint-spotlight';
        spotlight.setAttribute('aria-hidden', 'true');
        document.body.appendChild(spotlight);

        var rafId = null;
        var lastX = 0;
        var lastY = 0;

        document.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            lastX = e.clientX;
            lastY = e.clientY;
            if (!document.body.classList.contains('aaes-spotlight-active')) {
                document.body.classList.add('aaes-spotlight-active');
            }
            if (rafId) return;
            rafId = window.requestAnimationFrame(function () {
                spotlight.style.setProperty('--spotlight-x', lastX + 'px');
                spotlight.style.setProperty('--spotlight-y', lastY + 'px');
                rafId = null;
            });
        }, { passive: true });

        document.addEventListener('pointerleave', function () {
            document.body.classList.remove('aaes-spotlight-active');
        }, { passive: true });

        // 2. Text pressure precision heading response
        var headings = document.querySelectorAll('h1, h2, .headings, .headingsxx');
        for (var i = 0; i < headings.length; i++) {
            headings[i].classList.add('aaes-text-pressure');
        }

        // 3. 3D perspective depth on project & showcase cards
        var cards = document.querySelectorAll('.stat-item, .testimonial-card, .why-item, .reel-spec-item, .gallery-card, #galleryxx img');
        for (var j = 0; j < cards.length; j++) {
            (function (card) {
                card.classList.add('aaes-card-3d');
                card.addEventListener('pointermove', function (e) {
                    if (e.pointerType === 'touch') return;
                    var rect = card.getBoundingClientRect();
                    if (!rect.width || !rect.height) return;
                    var nx = (e.clientX - rect.left) / rect.width - 0.5;
                    var ny = (e.clientY - rect.top) / rect.height - 0.5;
                    var rotX = (-ny * 4).toFixed(2);
                    var rotY = (nx * 4).toFixed(2);
                    card.style.transform = 'perspective(900px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateY(-2px)';
                }, { passive: true });

                card.addEventListener('pointerleave', function () {
                    card.style.transform = '';
                }, { passive: true });
            })(cards[j]);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
