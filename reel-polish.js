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

        // 4. Top blueprint scroll progress bar, sticky header elevation & parallax depth
        var progressBar = document.createElement('div');
        progressBar.className = 'aaes-scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);

        var headerEl = document.querySelector('.header');
        var rootStyle = document.documentElement.style;
        var scrollRaf = null;
        function updateScrollProgress() {
            var doc = document.documentElement;
            var scrollTop = window.pageYOffset || doc.scrollTop || 0;
            var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
            var ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
            progressBar.style.setProperty('--aaes-scroll-progress', ratio.toFixed(4));

            if (headerEl) {
                headerEl.classList.toggle('aaes-scrolled', scrollTop > 24);
            }

            var heroParallax = Math.min(48, scrollTop * 0.12);
            var reelParallax = Math.max(-24, Math.min(24, (scrollTop - 400) * 0.04));
            rootStyle.setProperty('--aaes-hero-parallax', heroParallax.toFixed(1) + 'px');
            rootStyle.setProperty('--aaes-reel-parallax', reelParallax.toFixed(1) + 'px');

            scrollRaf = null;
        }

        function onScrollOrResize() {
            if (scrollRaf) return;
            scrollRaf = window.requestAnimationFrame(updateScrollProgress);
        }

        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize, { passive: true });
        updateScrollProgress();

        // 5. Scroll-triggered staggered reveal (cleans up after entrance so hover/3D tilt stays crisp)
        function cleanupReveal(target) {
            target.classList.remove('aaes-scroll-reveal', 'is-revealed');
            target.style.removeProperty('--aaes-reveal-delay');
        }

        var revealTargets = document.querySelectorAll('.stat-item, .testimonial-card, .why-item, .reel-spec-item, .gallery-card, .headings, .headingsxx, .faq-item, .reel-info-col, .reel-frame-wrapper, .marquee-container, .eq1, #contact-section > div');
        if ('IntersectionObserver' in window && revealTargets.length) {
            var observer = new IntersectionObserver(function (entries) {
                for (var k = 0; k < entries.length; k++) {
                    if (entries[k].isIntersecting) {
                        (function (target) {
                            target.classList.add('is-revealed');
                            var done = false;
                            function finish() {
                                if (done) return;
                                done = true;
                                cleanupReveal(target);
                            }
                            target.addEventListener('transitionend', function onEnd(ev) {
                                if (ev.target === target && ev.propertyName === 'opacity') {
                                    target.removeEventListener('transitionend', onEnd);
                                    finish();
                                }
                            });
                            window.setTimeout(finish, 850);
                        })(entries[k].target);
                        observer.unobserve(entries[k].target);
                    }
                }
            }, {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px'
            });

            for (var m = 0; m < revealTargets.length; m++) {
                var el = revealTargets[m];
                var elRect = el.getBoundingClientRect();
                if (elRect.top < window.innerHeight * 0.92) {
                    continue;
                }
                el.classList.add('aaes-scroll-reveal');
                el.style.setProperty('--aaes-reveal-delay', ((m % 4) * 60) + 'ms');
                observer.observe(el);
            }
        }

        // 6. Scroll-triggered .stat-number count-up
        var statNumbers = document.querySelectorAll('.stat-number');
        if ('IntersectionObserver' in window && statNumbers.length) {
            var statObserver = new IntersectionObserver(function (entries) {
                for (var s = 0; s < entries.length; s++) {
                    if (!entries[s].isIntersecting) continue;
                    (function (statEl) {
                        var raw = (statEl.textContent || '').trim();
                        var match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
                        if (!match) return;
                        var targetVal = parseFloat(match[1]);
                        var suffix = match[2] || '';
                        var duration = 1100;
                        var startTime = null;

                        function step(ts) {
                            if (!startTime) startTime = ts;
                            var progress = Math.min(1, (ts - startTime) / duration);
                            var eased = 1 - Math.pow(1 - progress, 3);
                            var current = Math.round(targetVal * eased);
                            statEl.textContent = current + suffix;
                            if (progress < 1) {
                                window.requestAnimationFrame(step);
                            } else {
                                statEl.textContent = raw;
                            }
                        }
                        window.requestAnimationFrame(step);
                    })(entries[s].target);
                    statObserver.unobserve(entries[s].target);
                }
            }, { threshold: 0.35 });

            for (var n = 0; n < statNumbers.length; n++) {
                statObserver.observe(statNumbers[n]);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
