(() => {
    'use strict';

    // =========================================================================
    // Portfolio Slide Data & Theme RGB Colors
    // =========================================================================
    const SLIDE_DETAILS = [
        {
            indexLabel: '01 / 04',
            role: 'HARDWARE & SYSTEMS',
            title: 'Custom PC Building',
            summary: 'High-airflow liquid-cooled rigs & GPU/CPU thermal tuning.',
            tags: ['Hardline Loops', 'Silicon Tuning', 'Zero-Noise'],
            badge: '01 / PC BUILDS',
            description:
                'Building high-airflow rigs, hardline liquid cooling loops, and optimizing GPU/CPU benchmarks for ultra settings and whisper-quiet thermals.',
            highlights: [
                '<strong>Thermal Architecture:</strong> Custom hard-tube waterblocks, dual-radiator loops, and balanced static-pressure airflow curves.',
                '<strong>Silicon Optimization:</strong> Undervolting, RAM sub-timing tuning, and sustained clock stability under heavy loads.',
                '<strong>Clean Aesthetics:</strong> Brushed anodized aluminum chassis work with precision cable routing.'
            ],
            rgb: [194, 176, 220] // #C2B0DC
        },
        {
            indexLabel: '02 / 04',
            role: 'AUTOMOTIVE DESIGN',
            title: 'Automotive Engineering',
            summary: 'Studying hypercar aerodynamics, forged chassis & twin-turbo mechanics.',
            tags: ['Aerodynamics', 'Twin-Turbo', 'Carbon Ceramic'],
            badge: '02 / AUTOMOTIVE',
            description:
                'Fascinated by aerodynamics, twin-turbo engine mechanics, and the purposeful aesthetics of modern hypercars.',
            highlights: [
                '<strong>Aerodynamics & Downforce:</strong> Studying active splitters, carbon diffusers, and high-speed drag reduction.',
                '<strong>Powertrain Mechanics:</strong> Twin-scroll forced induction, forged internals, and lightweight chassis balance.',
                '<strong>Stopping Power:</strong> Cross-drilled carbon-ceramic brake geometry and multi-piston caliper packaging.'
            ],
            rgb: [180, 213, 138] // #B4D58A
        },
        {
            indexLabel: '03 / 04',
            role: 'ESPORTS & SIM RACING',
            title: 'Gaming & Simulation',
            summary: 'High-refresh competitive precision & telemetry-driven sim setups.',
            tags: ['240Hz Pipeline', 'Sim Telemetry', 'Low-Latency'],
            badge: '03 / GAMING',
            description:
                'Competitive gaming with high refresh-rate precision and immersive racing simulators calibrated for lap-time consistency.',
            highlights: [
                '<strong>Low-Latency Input:</strong> High polling-rate controllers, mechanical actuation tuning, and zero-drift deadzones.',
                '<strong>Sim Telemetry:</strong> Braking trace analysis, apex consistency, and force-feedback steering wheel profiles.',
                '<strong>Frame Pacing:</strong> Tuning display pipelines for locked 240Hz responsiveness.'
            ],
            rgb: [243, 218, 138] // #F3DA8A
        },
        {
            indexLabel: '04 / 04',
            role: 'PERFORMANCE R&D',
            title: 'High-Speed Innovation',
            summary: 'Bridging mechanical engineering with next-gen silicon benchmarks.',
            tags: ['Boost Calibration', 'Benchmarks', 'Intercoolers'],
            badge: '04 / TUNING',
            description:
                'Constantly staying ahead of the curve with emerging consumer tech, mechanical calibration, and hardware advancements.',
            highlights: [
                '<strong>Cross-Domain Craft:</strong> Bridging mechanical precision from car engineering with modern silicon design.',
                '<strong>Benchmarking:</strong> Iterative testing, telemetry logging, and squeezing maximum efficiency out of every build.',
                '<strong>Future Tech:</strong> Exploring next-gen cooling materials, interconnects, and performance hardware.'
            ],
            rgb: [242, 175, 192] // #F2AFC0
        }
    ];

    // =========================================================================
    // 120Hz Motion & Transition Curves
    // =========================================================================
    const TRANSITION_MS = 520;
    const PARALLAX_FACTORS = {
        centerpiece: 0.14,
        shadow: 0.24,
        word: 0.32,
        orbit: 0.44,
        corner: 0.62
    };
    const MOUSE_PARALLAX_PX = {
        centerpiece: 14,
        shadow: 10,
        word: 8,
        orbit: 26,
        corner: 38
    };

    const AUTO_ADVANCE_MS = 5000;
    const INTERACTION_PAUSE_MS = 8500;
    const SLIDE_HASHES = ['#builds', '#automotive', '#gaming', '#tuning'];

    // =========================================================================
    // DOM References
    // =========================================================================
    const root = document.documentElement;
    const body = document.body;
    const stageBackdrop = document.getElementById('stage-backdrop');
    const backdropGlow = document.getElementById('backdrop-glow');
    const showcase = document.getElementById('showcase');
    const slides = Array.from(document.querySelectorAll('.slide'));
    const wordEls = Array.from(document.querySelectorAll('.word-text'));
    const tabs = Array.from(document.querySelectorAll('.hud-tab'));
    const tabUnderline = document.querySelector('.tab-underline');
    const prevBtn = document.querySelector('.hud-arrow-prev');
    const nextBtn = document.querySelector('.hud-arrow-next');
    const logoLink = document.querySelector('.hud-logo');

    // Portfolio HUD Card Elements
    const hudCard = document.querySelector('.hud-portfolio-card');
    const hudSlideIndex = document.getElementById('hud-slide-index');
    const hudSlideRole = document.getElementById('hud-slide-role');
    const hudSlideTitle = document.getElementById('hud-slide-title');
    const hudSlideSummary = document.getElementById('hud-slide-summary');
    const hudSlideTags = document.getElementById('hud-slide-tags');

    // Modals & Controls
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modals = {
        'case-study': document.getElementById('modal-case-study'),
        about: document.getElementById('modal-about'),
        connect: document.getElementById('modal-connect')
    };
    const csBadge = document.getElementById('cs-badge');
    const csTitle = document.getElementById('cs-title');
    const csDesc = document.getElementById('cs-desc');
    const csHighlights = document.getElementById('cs-highlights');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const contactForm = document.getElementById('quick-contact-form');

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    // Offscreen Canvas for dynamic cap-height ink width measurement
    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    // State
    let currentIndex = 0;
    let isTransitioning = false;
    let frameWidth = 1440;
    let currentU = 1;
    let isMobileStage = false;
    let autoTimer = null;
    let pauseUntil = 0;
    let activeModalKey = null;
    let toastTimeout = null;
    let currentRgb = [...SLIDE_DETAILS[0].rgb];

    // 120Hz Mouse Parallax State
    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;
    let parallaxRafId = null;
    let lastParallaxTime = 0;

    // =========================================================================
    // Math & Color Helpers
    // =========================================================================
    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function easeOutQuint(k) {
        return 1 - Math.pow(1 - k, 5);
    }

    function easeInOutCubic(k) {
        return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    }

    function setBackdropRgb(r, g, b) {
        const color = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
        if (stageBackdrop) stageBackdrop.style.backgroundColor = color;
        body.style.backgroundColor = color;
    }

    function lerpRgb(from, to, t) {
        return [
            from[0] + (to[0] - from[0]) * t,
            from[1] + (to[1] - from[1]) * t,
            from[2] + (to[2] - from[2]) * t
        ];
    }

    // =========================================================================
    // 1. Dual-Unit Responsive Scaling System
    // =========================================================================
    function updateResponsiveUnits() {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        isMobileStage = vw <= 820 || vh > vw;
        const isMobilePortrait = vw <= 820 && vh > vw;

        if (isMobileStage) {
            currentU = Math.max(0.2, Math.min(vw / 640, (vh - 200) / 620));
            root.style.setProperty('--fy', '8px');
        } else {
            currentU = Math.max(0.2, Math.min(vw / 1440, vh / 900));
            root.style.setProperty('--fy', '0px');
        }

        root.style.setProperty('--u', `${currentU}px`);
        body.classList.toggle('is-mobile-portrait', isMobilePortrait);

        if (isMobilePortrait) {
            root.style.setProperty('--n', '1px');
        } else {
            const nVal = clamp(Math.min(vw / 1440, vh / 900), 0.5, 1.3);
            root.style.setProperty('--n', `${nVal}px`);
        }

        frameWidth = 1440 * currentU;
    }

    // =========================================================================
    // 2. Dynamic Cap-Height Alignment (Canvas measureText)
    // =========================================================================
    function measureInkWidth(word, fontSize, letterSpacingEm) {
        measureCtx.font = `700 ${fontSize}px Poppins, Inter, sans-serif`;
        const supportsLS = 'letterSpacing' in measureCtx;
        if (supportsLS) {
            measureCtx.letterSpacing = `${letterSpacingEm}em`;
        }
        const metrics = measureCtx.measureText(word);
        let inkWidth = (metrics.actualBoundingBoxLeft || 0) + (metrics.actualBoundingBoxRight || 0);
        if (!inkWidth || inkWidth <= 0) {
            inkWidth = metrics.width;
        }
        if (!supportsLS && word.length > 1) {
            inkWidth += (word.length - 1) * letterSpacingEm * fontSize;
        }
        return inkWidth;
    }

    function fitAllWords() {
        const vw = window.innerWidth;
        const visibleDesignWidth = Math.min(1440, vw / currentU);
        const maxInk = isMobileStage ? visibleDesignWidth * 0.92 : 1330;
        const fitTarget = isMobileStage ? visibleDesignWidth * 0.92 : 1400;

        for (const el of wordEls) {
            const word = el.dataset.word || el.textContent.trim();
            let fontSize = 445;
            let letterSpacingEm = 0.005;

            const defaultInk = measureInkWidth(word, fontSize, letterSpacingEm);
            if (defaultInk > maxInk) {
                letterSpacingEm = -0.035;
                const tightInk = measureInkWidth(word, fontSize, letterSpacingEm);
                fontSize = Math.min(445, fontSize * (fitTarget / tightInk));

                const refinedInk = measureInkWidth(word, fontSize, letterSpacingEm);
                if (refinedInk > fitTarget) {
                    fontSize = Math.min(445, fontSize * (fitTarget / refinedInk));
                }
            }

            const baseline = 403.5 + (0.698 * fontSize) / 2;
            const top = baseline - 0.85 * fontSize;

            el.style.setProperty('--word-size', `calc(${fontSize.toFixed(3)} * var(--u))`);
            el.style.setProperty('--word-top', `calc(${top.toFixed(3)} * var(--u))`);
            el.style.setProperty('--word-ls', `${letterSpacingEm}em`);
        }
    }

    // =========================================================================
    // 3. Portfolio HUD Updates & Tab Underline Tracking
    // =========================================================================
    function updateTabUnderline(instant = false) {
        if (!tabUnderline) return;
        const activeTab = tabs[currentIndex];
        if (!activeTab) return;

        if (instant || reducedMotionQuery.matches) {
            tabUnderline.classList.add('no-transition');
        }

        tabUnderline.style.left = `${activeTab.offsetLeft}px`;
        tabUnderline.style.width = `${activeTab.offsetWidth}px`;

        if (instant || reducedMotionQuery.matches) {
            void tabUnderline.offsetWidth;
            tabUnderline.classList.remove('no-transition');
        }
    }

    function updateTabStates(targetIndex) {
        tabs.forEach((tab, idx) => {
            const isActive = idx === targetIndex;
            tab.classList.toggle('is-active', isActive);
            tab.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
    }

    function updatePortfolioHudCard(index, animate = true) {
        const data = SLIDE_DETAILS[index] || SLIDE_DETAILS[0];
        const applyText = () => {
            if (hudSlideIndex) hudSlideIndex.textContent = data.indexLabel;
            if (hudSlideRole) hudSlideRole.textContent = data.role;
            if (hudSlideTitle) hudSlideTitle.textContent = data.title;
            if (hudSlideSummary) hudSlideSummary.textContent = data.summary;
            if (hudSlideTags) {
                hudSlideTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
            }
        };

        if (!animate || !hudCard || reducedMotionQuery.matches) {
            applyText();
            return;
        }

        hudCard.classList.add('is-updating');
        setTimeout(() => {
            applyText();
            hudCard.classList.remove('is-updating');
        }, 140);
    }

    // =========================================================================
    // 4. Layer Helpers & 120Hz Micro-Parallax
    // =========================================================================
    function getSlideLayers(slideEl) {
        return [
            { el: slideEl.querySelector('.layer-word'), factor: PARALLAX_FACTORS.word, mouseMax: MOUSE_PARALLAX_PX.word },
            { el: slideEl.querySelector('.layer-shadow'), factor: PARALLAX_FACTORS.shadow, mouseMax: MOUSE_PARALLAX_PX.shadow },
            { el: slideEl.querySelector('.layer-centerpiece'), factor: PARALLAX_FACTORS.centerpiece, mouseMax: MOUSE_PARALLAX_PX.centerpiece },
            { el: slideEl.querySelector('.layer-orbit'), factor: PARALLAX_FACTORS.orbit, mouseMax: MOUSE_PARALLAX_PX.orbit },
            { el: slideEl.querySelector('.layer-corner'), factor: PARALLAX_FACTORS.corner, mouseMax: MOUSE_PARALLAX_PX.corner }
        ].filter((item) => item.el !== null);
    }

    function resetSlideStyles(slideEl) {
        slideEl.style.opacity = '';
        slideEl.style.clipPath = '';
        slideEl.style.webkitClipPath = '';
        for (const { el } of getSlideLayers(slideEl)) {
            el.style.transform = '';
            el.style.transition = '';
        }
    }

    function applyMouseParallaxToActive() {
        if (isTransitioning || body.classList.contains('is-entering')) return;
        const activeLayers = getSlideLayers(slides[currentIndex]);
        for (const { el, mouseMax } of activeLayers) {
            const dx = (currentMx * mouseMax).toFixed(2);
            const dy = (currentMy * mouseMax * 0.65).toFixed(2);
            el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        }
        if (backdropGlow) {
            backdropGlow.style.transform = `translate3d(${(currentMx * -24).toFixed(2)}px, ${(currentMy * -18).toFixed(2)}px, 0)`;
        }
    }

    function stepMouseParallax(now) {
        if (!lastParallaxTime) lastParallaxTime = now;
        const dt = clamp((now - lastParallaxTime) / 1000, 0.001, 0.05);
        lastParallaxTime = now;

        // Frame-rate independent exponential smoothing (silky at 60Hz, 120Hz, 240Hz)
        const alpha = 1 - Math.exp(-12 * dt);
        currentMx += (targetMx - currentMx) * alpha;
        currentMy += (targetMy - currentMy) * alpha;

        applyMouseParallaxToActive();

        const settled = Math.abs(targetMx - currentMx) < 0.0005 && Math.abs(targetMy - currentMy) < 0.0005;
        if (settled) {
            currentMx = targetMx;
            currentMy = targetMy;
            applyMouseParallaxToActive();
            parallaxRafId = null;
            lastParallaxTime = 0;
        } else {
            parallaxRafId = requestAnimationFrame(stepMouseParallax);
        }
    }

    function triggerMouseParallaxLoop() {
        if (reducedMotionQuery.matches || !finePointerQuery.matches) return;
        if (parallaxRafId === null) {
            lastParallaxTime = 0;
            parallaxRafId = requestAnimationFrame(stepMouseParallax);
        }
    }

    // =========================================================================
    // 5. 120Hz Fluid Color-Morph & Parallax Transition Engine (520ms)
    // =========================================================================
    function goToSlide(rawIndex, explicitDir, fromUser = true) {
        const total = slides.length;
        const targetIndex = ((rawIndex % total) + total) % total;

        if (fromUser) {
            pauseAutoAdvance();
        }

        if (isTransitioning || targetIndex === currentIndex) {
            return;
        }

        const dir = explicitDir !== undefined ? explicitDir : (targetIndex > currentIndex ? 1 : -1);
        const outgoing = slides[currentIndex];
        const incoming = slides[targetIndex];
        const fromRgb = [...currentRgb];
        const toRgb = SLIDE_DETAILS[targetIndex].rgb;

        updateTabStates(targetIndex);
        currentIndex = targetIndex;
        updateTabUnderline(reducedMotionQuery.matches);
        updatePortfolioHudCard(targetIndex, !reducedMotionQuery.matches);

        if (window.location.hash !== SLIDE_HASHES[currentIndex] && activeModalKey === null) {
            history.replaceState(null, '', SLIDE_HASHES[currentIndex]);
        }

        // Reduced Motion: instantaneous swap
        if (reducedMotionQuery.matches) {
            currentRgb = [...toRgb];
            setBackdropRgb(...toRgb);
            resetSlideStyles(outgoing);
            resetSlideStyles(incoming);
            outgoing.classList.remove('is-active', 'is-outgoing', 'is-incoming');
            outgoing.hidden = true;
            incoming.hidden = false;
            incoming.classList.remove('is-incoming', 'is-outgoing');
            incoming.classList.add('is-active');
            return;
        }

        isTransitioning = true;
        const outLayers = getSlideLayers(outgoing);
        const inLayers = getSlideLayers(incoming);

        // Stack incoming cleanly beneath outgoing, cross-fading over live interpolated color backdrop
        incoming.hidden = false;
        incoming.classList.remove('is-active', 'is-outgoing');
        incoming.classList.add('is-incoming');
        incoming.style.opacity = '0';

        outgoing.classList.remove('is-incoming');
        outgoing.classList.add('is-outgoing');
        outgoing.style.opacity = '1';

        const startMx = currentMx;
        const startMy = currentMy;
        const startTime = performance.now();

        function step(now) {
            const t = clamp((now - startTime) / TRANSITION_MS, 0, 1);
            const colorEase = easeInOutCubic(t);
            const slideEase = easeOutQuint(t);

            // Real-time 120Hz RGB backdrop color interpolation
            currentRgb = lerpRgb(fromRgb, toRgb, colorEase);
            setBackdropRgb(currentRgb[0], currentRgb[1], currentRgb[2]);

            // Subtle ambient glow pulse during morph
            if (backdropGlow) {
                const shiftX = (dir * (0.5 - t) * 80).toFixed(2);
                backdropGlow.style.transform = `translate3d(${shiftX}px, 0, 0) scale(${(1 + Math.sin(t * Math.PI) * 0.05).toFixed(4)})`;
            }

            // Outgoing Slide A: buttery opacity fade + subtle directional drift
            outgoing.style.opacity = (1 - easeInOutCubic(clamp(t * 1.15, 0, 1))).toFixed(4);
            const outDrift = -dir * slideEase * 0.14 * frameWidth;
            for (const { el, mouseMax } of outLayers) {
                const mx = startMx * mouseMax * (1 - t);
                const my = startMy * mouseMax * 0.65 * (1 - t);
                el.style.transform = `translate3d(${(outDrift + mx).toFixed(2)}px, ${my.toFixed(2)}px, 0)`;
            }

            // Incoming Slide B: smooth fade-in + 5-layer depth parallax glide
            incoming.style.opacity = easeOutQuint(clamp((t - 0.08) / 0.72, 0, 1)).toFixed(4);
            const k = easeOutQuint(t);
            for (const { el, factor, mouseMax } of inLayers) {
                const slideOffset = dir * (1 - k) * factor * frameWidth;
                const mx = currentMx * mouseMax * k;
                const my = currentMy * mouseMax * 0.65 * k;
                el.style.transform = `translate3d(${(slideOffset + mx).toFixed(2)}px, ${my.toFixed(2)}px, 0)`;
            }

            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                currentRgb = [...toRgb];
                setBackdropRgb(...toRgb);
                resetSlideStyles(outgoing);
                resetSlideStyles(incoming);
                outgoing.classList.remove('is-active', 'is-outgoing');
                outgoing.hidden = true;
                incoming.classList.remove('is-incoming');
                incoming.classList.add('is-active');
                isTransitioning = false;
                applyMouseParallaxToActive();
            }
        }

        requestAnimationFrame(step);
    }

    // =========================================================================
    // 6. Auto-Advance Timer (5000ms, pauses 8.5s after interaction)
    // =========================================================================
    function pauseAutoAdvance() {
        pauseUntil = Date.now() + INTERACTION_PAUSE_MS;
    }

    function startAutoAdvance() {
        stopAutoAdvance();
        autoTimer = setInterval(() => {
            if (reducedMotionQuery.matches) return;
            if (isTransitioning || activeModalKey !== null) return;
            if (Date.now() < pauseUntil) return;
            if (document.hidden) return;
            goToSlide(currentIndex + 1, 1, false);
        }, AUTO_ADVANCE_MS);
    }

    function stopAutoAdvance() {
        if (autoTimer !== null) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }

    // =========================================================================
    // 7. Modals, Clipboard & Quick Contact Form
    // =========================================================================
    function populateCaseStudy(index) {
        const data = SLIDE_DETAILS[index] || SLIDE_DETAILS[0];
        if (csBadge) csBadge.textContent = data.badge;
        if (csTitle) csTitle.textContent = data.title;
        if (csDesc) csDesc.textContent = data.description;
        if (csHighlights) {
            csHighlights.innerHTML = data.highlights
                .map((item) => `<li>${item}</li>`)
                .join('');
        }
    }

    function openModal(key) {
        if (!modalBackdrop || !modals[key]) return;
        pauseAutoAdvance();

        if (key === 'case-study') {
            populateCaseStudy(currentIndex);
        }

        Object.entries(modals).forEach(([k, el]) => {
            if (el) el.hidden = k !== key;
        });

        activeModalKey = key;
        modalBackdrop.hidden = false;
        void modalBackdrop.offsetWidth;
        modalBackdrop.classList.add('is-open');
    }

    function closeModal() {
        if (!modalBackdrop || activeModalKey === null) return;
        pauseAutoAdvance();
        modalBackdrop.classList.remove('is-open');
        const closingKey = activeModalKey;
        activeModalKey = null;

        const finishClose = () => {
            if (activeModalKey !== null) return;
            modalBackdrop.hidden = true;
            if (modals[closingKey]) modals[closingKey].hidden = true;
        };

        if (reducedMotionQuery.matches) {
            finishClose();
        } else {
            setTimeout(finishClose, 240);
        }
    }

    function showToast(msg) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // =========================================================================
    // 8. Input Listeners (Tabs, Arrows, Keys, Swipe, Wheel, Pointer Parallax)
    // =========================================================================
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = Number(tab.dataset.target);
            if (!Number.isNaN(target)) {
                goToSlide(target);
            }
        });
    });

    if (prevBtn) {
        prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1, -1));
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1, 1));
    }

    if (logoLink) {
        logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            goToSlide(0, currentIndex === 0 ? 1 : -1);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (activeModalKey !== null) {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
            }
            return;
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            goToSlide(currentIndex + 1, 1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToSlide(currentIndex - 1, -1);
        }
    });

    // Mouse-follow 120Hz micro-parallax
    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || activeModalKey !== null) return;
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        targetMx = clamp(nx, -1, 1);
        targetMy = clamp(ny, -1, 1);
        triggerMouseParallaxLoop();
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        targetMx = 0;
        targetMy = 0;
        triggerMouseParallaxLoop();
    });

    // Trackpad / Mouse wheel flick navigation (debounced)
    let wheelLockUntil = 0;
    window.addEventListener('wheel', (e) => {
        if (activeModalKey !== null || isTransitioning) return;
        const now = performance.now();
        if (now < wheelLockUntil) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) > 36) {
            wheelLockUntil = now + 620;
            goToSlide(currentIndex + (delta > 0 ? 1 : -1), delta > 0 ? 1 : -1);
        }
    }, { passive: true });

    // Pointer Swipe / Drag (> 45px horizontal threshold)
    let pointerStartX = null;
    let pointerStartY = null;
    let pointerIdActive = null;

    if (showcase) {
        showcase.addEventListener('pointerdown', (e) => {
            if (activeModalKey !== null || isTransitioning) return;
            if (e.target.closest('button, a, input, textarea, .modal-panel, .hud-portfolio-card, .hud-socials-dock')) return;
            pointerStartX = e.clientX;
            pointerStartY = e.clientY;
            pointerIdActive = e.pointerId;
        });

        showcase.addEventListener('pointerup', (e) => {
            if (pointerStartX === null || e.pointerId !== pointerIdActive) return;
            const dx = e.clientX - pointerStartX;
            const dy = e.clientY - pointerStartY;
            pointerStartX = null;
            pointerStartY = null;
            pointerIdActive = null;

            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) {
                    goToSlide(currentIndex + 1, 1);
                } else {
                    goToSlide(currentIndex - 1, -1);
                }
            }
        });

        showcase.addEventListener('pointercancel', () => {
            pointerStartX = null;
            pointerStartY = null;
            pointerIdActive = null;
        });
    }

    // Modal triggers & close actions
    document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            openModal(trigger.dataset.openModal);
        });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', closeModal);
    });

    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (e) => {
            if (e.target === modalBackdrop) {
                closeModal();
            }
        });
    }

    // Copy to clipboard buttons
    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const textToCopy = btn.getAttribute('data-copy');
            if (!textToCopy) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    showToast(`Copied "${textToCopy}" to clipboard! ✨`);
                }).catch(() => fallbackCopy(textToCopy));
            } else {
                fallbackCopy(textToCopy);
            }
        });
    });

    function fallbackCopy(text) {
        const temp = document.createElement('input');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(`Copied "${text}" to clipboard! ✨`);
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const senderName = document.getElementById('sender-name')?.value.trim() || 'Friend';
            showToast(`Thanks ${senderName}! Message received 🚀`);
            contactForm.reset();
        });
    }

    // =========================================================================
    // 9. Resize Handling
    // =========================================================================
    window.addEventListener('resize', () => {
        updateResponsiveUnits();
        fitAllWords();
        updateTabUnderline(true);
    });

    // =========================================================================
    // 10. Choreographed Opening Reveal (fonts.ready + 3s failsafe)
    // =========================================================================
    function applyInitialHash() {
        const hash = window.location.hash.toLowerCase();
        const slideIdx = SLIDE_HASHES.indexOf(hash);
        if (slideIdx > 0) {
            slides[0].classList.remove('is-active');
            slides[0].hidden = true;
            slides[slideIdx].hidden = false;
            slides[slideIdx].classList.add('is-active');
            currentIndex = slideIdx;
            updateTabStates(slideIdx);
            updatePortfolioHudCard(slideIdx, false);
        }
        currentRgb = [...SLIDE_DETAILS[currentIndex].rgb];
        setBackdropRgb(...currentRgb);
    }

    function prepareInitialLayout() {
        applyInitialHash();
        updateResponsiveUnits();
        fitAllWords();
        updateTabUnderline(true);

        if (!reducedMotionQuery.matches) {
            const activeLayers = getSlideLayers(slides[currentIndex]);
            for (const { el, factor } of activeLayers) {
                el.style.transform = `translate3d(${(factor * frameWidth * 0.45).toFixed(2)}px, 0, 0)`;
            }
        }
    }

    function runOpeningReveal() {
        updateResponsiveUnits();
        fitAllWords();
        updateTabUnderline(true);

        const activeSlide = slides[currentIndex];
        const activeLayers = getSlideLayers(activeSlide);
        const hash = window.location.hash.toLowerCase();

        if (reducedMotionQuery.matches) {
            for (const { el } of activeLayers) {
                el.style.transform = '';
            }
            body.classList.remove('is-entering');
            body.classList.add('is-revealed', 'is-ready');
            if (hash === '#about') openModal('about');
            if (hash === '#connect') openModal('connect');
            return;
        }

        void activeSlide.offsetWidth;

        requestAnimationFrame(() => {
            for (const { el } of activeLayers) {
                el.style.transition = 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)';
                el.style.transform = 'translate3d(0, 0, 0)';
            }

            body.classList.add('is-revealed');

            setTimeout(() => {
                for (const { el } of activeLayers) {
                    el.style.transition = '';
                    el.style.transform = '';
                }
                body.classList.remove('is-entering');
                body.classList.add('is-ready');
                if (hash === '#about') openModal('about');
                if (hash === '#connect') openModal('connect');
            }, 720);
        });

        startAutoAdvance();
    }

    prepareInitialLayout();

    const fontsReadyPromise = (document.fonts && document.fonts.ready)
        ? document.fonts.ready
        : Promise.resolve();
    const failsafePromise = new Promise((resolve) => setTimeout(resolve, 3000));

    Promise.race([fontsReadyPromise, failsafePromise]).then(runOpeningReveal);
})();
