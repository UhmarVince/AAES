/*
 * AAES Progressive Interactive Polish (Reel 3 concepts)
 * - Fluid cursor blueprint spotlight
 * - Text pressure precision heading response (hover + scroll velocity)
 * - 3D perspective depth on project & showcase cards
 * - User-scroll-driven progress bar, header elevation, 3D tunnel/parallax depth, and stat count-up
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

        // 4. User-scroll-driven progress bar, header elevation, 3D tunnel/parallax depth, & text pressure
        var progressBar = document.createElement('div');
        progressBar.className = 'aaes-scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);

        var header = document.querySelector('.header');
        var rootStyle = document.documentElement.style;
        var scrollRaf = null;
        var lastScrollY = window.scrollY || window.pageYOffset || 0;
        var pressureDecayTimer = null;

        function updateOnScroll() {
            scrollRaf = null;
            var scrollTop = window.scrollY || window.pageYOffset || 0;
            var docHeight = document.documentElement.scrollHeight - window.innerHeight;
            var progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

            rootStyle.setProperty('--aaes-scroll-progress', progress.toFixed(4));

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

            // Reel 3 Text Pressure driven by scroll velocity, resets when user stops scrolling
            var delta = Math.abs(scrollTop - lastScrollY);
            lastScrollY = scrollTop;
            var pressure = Math.min(1, delta / 45);
            rootStyle.setProperty('--aaes-scroll-pressure', pressure.toFixed(3));

            if (pressureDecayTimer) {
                window.clearTimeout(pressureDecayTimer);
            }
            pressureDecayTimer = window.setTimeout(function () {
                rootStyle.setProperty('--aaes-scroll-pressure', '0');
            }, 140);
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
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
