/*
 * AAES Progressive Interactive Polish (Reel 3 concepts)
 * - 3D perspective depth on project & showcase cards
 * - Header elevation, 3D tunnel/parallax depth, and stat count-up
 * Respects prefers-reduced-motion and leaves core JS untouched.
 */
(function () {
    'use strict';

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    function init() {
        // 1. 3D perspective depth on project & showcase cards across all pages
        var cards = document.querySelectorAll('.stat-item, .testimonial-card, .why-item, .reel-spec-item, .gallery-card, .gaspar-project-card, .service-card, .blog-card, .career-card, .cert-card, .about-card, .pillar-card, .value-card, .project-card, .info-card, .track-dir-column, .legal-container, .imageService, .cta-section');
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

        // 2. Header elevation & 3D tunnel/parallax depth on user scroll
        var header = document.querySelector('.header');
        var rootStyle = document.documentElement.style;
        var scrollRaf = null;

        function updateOnScroll() {
            scrollRaf = null;
            var scrollTop = window.scrollY || window.pageYOffset || 0;

            if (header) {
                if (scrollTop > 24) {
                    header.classList.add('aaes-scrolled');
                } else {
                    header.classList.remove('aaes-scrolled');
                }
            }

            // Reel 3 Tunnel 3D + blueprint parallax (purely linked to user scroll position)
            var heroShift = Math.min(90, scrollTop * 0.08);
            var heroScale = 1 + Math.min(0.06, scrollTop * 0.00008);
            var reelShift = Math.min(28, Math.max(-28, (scrollTop - 400) * 0.04));
            rootStyle.setProperty('--aaes-hero-parallax', heroShift.toFixed(1) + 'px');
            rootStyle.setProperty('--aaes-hero-scale', heroScale.toFixed(4));
            rootStyle.setProperty('--aaes-reel-parallax', reelShift.toFixed(1) + 'px');
        }

        window.addEventListener('scroll', function () {
            if (scrollRaf) return;
            scrollRaf = window.requestAnimationFrame(updateOnScroll);
        }, { passive: true });

        updateOnScroll();

        // 5. Scroll-triggered .stat-number count-up (4000+, 100%, 95%)
        var statNumbers = document.querySelectorAll('.stat-number');
        if (statNumbers.length && 'IntersectionObserver' in window) {
            var statObserver = new IntersectionObserver(function (entries, observer) {
                for (var k = 0; k < entries.length; k++) {
                    if (!entries[k].isIntersecting) continue;
                    var el = entries[k].target;
                    observer.unobserve(el);

                    var rawText = (el.textContent || '').trim();
                    var match = rawText.match(/^(\d+)(.*)$/);
                    if (!match) continue;

                    var targetVal = parseInt(match[1], 10);
                    var suffix = match[2] || '';
                    if (!targetVal || isNaN(targetVal)) continue;

                    (function (node, endVal, endSuffix, originalText) {
                        var startTime = null;
                        var duration = 1100;
                        function step(ts) {
                            if (!startTime) startTime = ts;
                            var elapsed = ts - startTime;
                            var t = Math.min(1, elapsed / duration);
                            var eased = 1 - Math.pow(1 - t, 3);
                            var current = Math.round(endVal * eased);
                            node.textContent = t < 1 ? (current + endSuffix) : originalText;
                            if (t < 1) {
                                window.requestAnimationFrame(step);
                            }
                        }
                        window.requestAnimationFrame(step);
                    })(el, targetVal, suffix, rawText);
                }
            }, { threshold: 0.35 });

            for (var s = 0; s < statNumbers.length; s++) {
                statObserver.observe(statNumbers[s]);
            }
        }
        // 6. Interactive Engineering Disciplines Switcher (Gaspar light band)
        var discButtons = document.querySelectorAll('.gaspar-discipline-btn');
        var discTag = document.getElementById('discipline-tag');
        var discTitle = document.getElementById('discipline-title');
        var discDesc = document.getElementById('discipline-desc');

        if (discButtons.length && discTag && discTitle && discDesc) {
            function activateDiscipline(btn) {
                for (var d = 0; d < discButtons.length; d++) {
                    discButtons[d].classList.remove('is-active');
                    discButtons[d].setAttribute('aria-selected', 'false');
                }
                btn.classList.add('is-active');
                btn.setAttribute('aria-selected', 'true');
                discTag.textContent = btn.getAttribute('data-tag') || '';
                discTitle.textContent = btn.getAttribute('data-title') || '';
                discDesc.textContent = btn.getAttribute('data-desc') || '';
            }

            for (var b = 0; b < discButtons.length; b++) {
                (function (btn) {
                    btn.addEventListener('mouseenter', function () { activateDiscipline(btn); });
                    btn.addEventListener('focus', function () { activateDiscipline(btn); });
                    btn.addEventListener('click', function () { activateDiscipline(btn); });
                })(discButtons[b]);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

// Assign --stack-i for inner-page sticky card stack effect
document.querySelectorAll('.gallery > .gallery-card, .services-grid-wrapper > .service-cards-container > .service-card').forEach((el, idx) => {
    el.style.setProperty('--stack-i', Math.min(idx, 8));
});