/* ==========================================================================
   A LITTLE UNIVERSE FOR BRI — Interactive Cosmic Engine & Audio Controller
   ========================================================================== */

(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------------
       1. PERSISTENT COSMIC CANVAS (Stars, Floating Dust, Shooting Stars, Bursts)
       ------------------------------------------------------------------------ */
    const canvas = document.getElementById('cosmos-canvas');
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let dpr = 1;

    const stars = [];
    const dustParticles = [];
    const shootingStars = [];
    const burstParticles = [];

    const STAR_COLORS = ['#F8F5FF', '#F8F5FF', '#B9A5E8', '#E9B8D0', '#D9ECFF'];

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        initStars();
        initDust();
    }

    function initStars() {
        stars.length = 0;
        const isMobile = width < 768;
        const density = isMobile ? 95 : 175;

        for (let i = 0; i < density; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.45 + 0.35,
                baseAlpha: Math.random() * 0.65 + 0.25,
                twinkleSpeed: Math.random() * 0.02 + 0.006,
                phase: Math.random() * Math.PI * 2,
                color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
                driftY: -(Math.random() * 0.06 + 0.015),
            });
        }
    }

    function initDust() {
        dustParticles.length = 0;
        const count = width < 768 ? 16 : 28;
        for (let i = 0; i < count; i++) {
            dustParticles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 2 + 0.8,
                vx: (Math.random() - 0.5) * 0.16,
                vy: -(Math.random() * 0.22 + 0.06),
                alpha: Math.random() * 0.32 + 0.08,
                color: Math.random() > 0.45 ? '#B9A5E8' : '#E9B8D0',
            });
        }
    }

    function spawnShootingStar(customOrigin = null) {
        const startX = customOrigin ? customOrigin.x : Math.random() * width * 0.85 + width * 0.1;
        const startY = customOrigin ? customOrigin.y : Math.random() * height * 0.35;
        const angle = customOrigin ? (-Math.PI / 5 + (Math.random() - 0.5) * 0.35) : (Math.PI / 5 + Math.random() * 0.2);
        const speed = Math.random() * 6 + 9;

        shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed * (customOrigin ? 1 : -1),
            vy: Math.sin(angle) * speed * (customOrigin ? -1 : 1),
            length: Math.random() * 90 + 75,
            alpha: 1,
            decay: Math.random() * 0.016 + 0.015,
        });
    }

    function spawnBurst(x, y, count = 28) {
        if (prefersReducedMotion) return;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
            const speed = Math.random() * 3.8 + 1.1;
            burstParticles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 2.2 + 0.9,
                alpha: 1,
                decay: Math.random() * 0.018 + 0.014,
                color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
            });
        }
    }

    let lastShootingTime = 0;

    function renderCosmos(timestamp) {
        ctx.clearRect(0, 0, width, height);

        // 1. Twinkling background stars
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            if (!prefersReducedMotion) {
                s.phase += s.twinkleSpeed;
                s.y += s.driftY;
                if (s.y < -4) {
                    s.y = height + 4;
                    s.x = Math.random() * width;
                }
            }
            const alpha = Math.max(0.08, Math.min(1, s.baseAlpha + Math.sin(s.phase) * 0.35));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Soft floating stardust
        for (let i = 0; i < dustParticles.length; i++) {
            const p = dustParticles[i];
            if (!prefersReducedMotion) {
                p.x += p.vx;
                p.y += p.vy;
                if (p.y < -10) {
                    p.y = height + 10;
                    p.x = Math.random() * width;
                }
                if (p.x < -10) p.x = width + 10;
                if (p.x > width + 10) p.x = -10;
            }
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // 3. Periodic ambient shooting stars
        if (!prefersReducedMotion && timestamp - lastShootingTime > 5200) {
            if (Math.random() < 0.65) {
                spawnShootingStar();
            }
            lastShootingTime = timestamp;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.vx;
            st.y += st.vy;
            st.alpha -= st.decay;

            if (st.alpha <= 0) {
                shootingStars.splice(i, 1);
                continue;
            }

            const norm = Math.hypot(st.vx, st.vy) || 1;
            const tailX = st.x - (st.vx / norm) * st.length;
            const tailY = st.y - (st.vy / norm) * st.length;

            const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
            grad.addColorStop(0, `rgba(248, 245, 255, ${st.alpha})`);
            grad.addColorStop(0.35, `rgba(233, 184, 208, ${st.alpha * 0.6})`);
            grad.addColorStop(1, 'rgba(185, 165, 232, 0)');

            ctx.globalAlpha = 1;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            // Glowing head
            ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
            ctx.beginPath();
            ctx.arc(st.x, st.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // 4. Interactive glowing bursts
        for (let i = burstParticles.length - 1; i >= 0; i--) {
            const b = burstParticles[i];
            b.x += b.vx;
            b.y += b.vy;
            b.vx *= 0.97;
            b.vy *= 0.97;
            b.alpha -= b.decay;

            if (b.alpha <= 0) {
                burstParticles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = b.alpha;
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(renderCosmos);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    requestAnimationFrame(renderCosmos);

    /* ------------------------------------------------------------------------
       2. PERSISTENT BACKGROUND MUSIC — "Your Universe" (Autoplay + Fallback)
       ------------------------------------------------------------------------ */
    const audio = document.getElementById('bg-music');
    const autoplayOverlay = document.getElementById('autoplay-overlay');
    const musicPlayer = document.getElementById('music-player');
    const musicStateText = document.getElementById('music-state-text');
    const btnPlayPause = document.getElementById('btn-play-pause');
    const btnMute = document.getElementById('btn-mute');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const iconVolOn = document.getElementById('icon-vol-on');
    const iconVolOff = document.getElementById('icon-vol-off');

    const INITIAL_VOLUME = 0.4;
    let userManuallyPaused = false;
    let audioMissing = false;

    audio.loop = true;
    audio.volume = INITIAL_VOLUME;

    function syncAudioUI() {
        const isActuallyPlaying = !audio.paused && !audio.ended && audio.readyState >= 2;
        const isMuted = audio.muted || audio.volume === 0;

        musicPlayer.classList.toggle('is-playing', isActuallyPlaying);
        musicPlayer.classList.toggle('is-muted', isMuted);

        iconPlay.classList.toggle('hidden', isActuallyPlaying);
        iconPause.classList.toggle('hidden', !isActuallyPlaying);
        btnPlayPause.setAttribute('aria-label', isActuallyPlaying ? 'Pause music' : 'Play music');

        iconVolOn.classList.toggle('hidden', isMuted);
        iconVolOff.classList.toggle('hidden', !isMuted);
        btnMute.setAttribute('aria-label', isMuted ? 'Unmute music' : 'Mute music');

        if (audioMissing) {
            musicStateText.textContent = 'Add your_universe.mp3';
        } else if (isActuallyPlaying) {
            musicStateText.textContent = isMuted ? 'Muted' : 'Playing';
        } else {
            musicStateText.textContent = 'Paused';
        }
    }

    function showAutoplayOverlay() {
        autoplayOverlay.classList.remove('hidden', 'fade-out');
    }

    function dismissAutoplayOverlay() {
        if (autoplayOverlay.classList.contains('hidden')) return;
        autoplayOverlay.classList.add('fade-out');
        setTimeout(() => {
            autoplayOverlay.classList.add('hidden');
        }, 650);
    }

    async function tryStartAudio({ showOverlayOnBlock = false } = {}) {
        if (userManuallyPaused) return false;
        try {
            audio.volume = INITIAL_VOLUME;
            await audio.play();
            dismissAutoplayOverlay();
            syncAudioUI();
            return true;
        } catch (err) {
            syncAudioUI();
            if (showOverlayOnBlock && err && err.name !== 'NotSupportedError') {
                showAutoplayOverlay();
            }
            return false;
        }
    }

    // Listen to true audio playback events so UI never lies
    audio.addEventListener('play', syncAudioUI);
    audio.addEventListener('playing', () => {
        audioMissing = false;
        dismissAutoplayOverlay();
        syncAudioUI();
    });
    audio.addEventListener('pause', syncAudioUI);
    audio.addEventListener('volumechange', syncAudioUI);
    audio.addEventListener('error', () => {
        audioMissing = true;
        syncAudioUI();
    });

    // Attempt audible autoplay immediately on page load
    window.addEventListener('DOMContentLoaded', () => {
        syncAudioUI();
        tryStartAudio({ showOverlayOnBlock: true });
    });

    // First tap/click on autoplay overlay starts audio and dismisses overlay
    function handleOverlayInteraction(e) {
        e.stopPropagation();
        userManuallyPaused = false;
        spawnBurst(e.clientX || width / 2, e.clientY || height / 2, 22);
        tryStartAudio({ showOverlayOnBlock: false });
        dismissAutoplayOverlay();
    }

    autoplayOverlay.addEventListener('click', handleOverlayInteraction);
    autoplayOverlay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOverlayInteraction(e);
        }
    });

    // Floating player controls
    btnPlayPause.addEventListener('click', async () => {
        if (audio.paused) {
            userManuallyPaused = false;
            await tryStartAudio({ showOverlayOnBlock: false });
        } else {
            userManuallyPaused = true;
            audio.pause();
        }
        syncAudioUI();
    });

    btnMute.addEventListener('click', () => {
        audio.muted = !audio.muted;
        syncAudioUI();
    });

    /* ------------------------------------------------------------------------
       3. OPENING EXPERIENCE -> MAIN UNIVERSE TRANSITION & REVISIT
       ------------------------------------------------------------------------ */
    const openingScreen = document.getElementById('opening-screen');
    const enterBtn = document.getElementById('enter-universe-btn');
    const universeMain = document.getElementById('universe-main');
    const chapterNav = document.getElementById('chapter-nav');
    const revisitBtn = document.getElementById('revisit-btn');
    const nightVeil = document.getElementById('night-veil');

    function enterUniverse(event) {
        // Ensure music starts if it wasn't already playing (unless manually paused)
        if (audio.paused && !userManuallyPaused) {
            tryStartAudio({ showOverlayOnBlock: false });
        }

        // Celebrate entry with starlight burst + shooting star
        const rect = enterBtn.getBoundingClientRect();
        const cx = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
        const cy = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
        spawnBurst(cx, cy, 42);
        spawnShootingStar();

        openingScreen.classList.add('is-exiting');
        document.body.classList.remove('locked-scroll');
        universeMain.classList.remove('is-hidden');
        universeMain.setAttribute('aria-hidden', 'false');
        chapterNav.classList.remove('hidden');

        window.scrollTo({ top: 0, behavior: 'instant' });

        // Trigger initial hero reveals immediately
        setTimeout(() => {
            document.querySelectorAll('#hero .reveal').forEach((el) => {
                el.classList.add('is-visible');
            });
        }, 180);
    }

    function returnToOpening() {
        spawnBurst(width / 2, height / 2, 32);
        nightVeil.classList.remove('deep-night');
        chapterNav.classList.add('hidden');
        openingScreen.classList.remove('is-exiting');
        document.body.classList.add('locked-scroll');

        // Restart opening fade animations cleanly
        openingScreen.querySelectorAll('.fade-seq').forEach((el) => {
            el.style.animation = 'none';
            // Force reflow
            void el.offsetHeight;
            el.style.animation = '';
        });

        setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'instant' });
            universeMain.classList.add('is-hidden');
            universeMain.setAttribute('aria-hidden', 'true');
        }, 450);
    }

    enterBtn.addEventListener('click', enterUniverse);
    revisitBtn.addEventListener('click', returnToOpening);

    /* ------------------------------------------------------------------------
       4. SCROLL REVEAL, ACTIVE CHAPTER NAV & FINALE DARKENING
       ------------------------------------------------------------------------ */
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll('main .section[id]');
    const navLinks = document.querySelectorAll('#chapter-nav a');

    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;

                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.dataset.section === id);
                });

                // Deepen the night sky smoothly during the final goodnight section
                nightVeil.classList.toggle('deep-night', id === 'finale');

                // Auto-begin gentle illumination when Bri's Constellation enters view
                if (id === 'constellation' && !constellationAutoStarted) {
                    constellationAutoStarted = true;
                    illuminateConstellation(false);
                }
            });
        },
        { threshold: 0.42 }
    );

    sections.forEach((section) => sectionObserver.observe(section));

    /* ------------------------------------------------------------------------
       5. INTERACTIVE GALAXY OF WISHES CARDS
       ------------------------------------------------------------------------ */
    const wishCards = document.querySelectorAll('.wish-card');

    wishCards.forEach((card) => {
        function activateCard(e) {
            wishCards.forEach((c) => {
                if (c !== card) {
                    c.classList.remove('is-active');
                    c.setAttribute('aria-pressed', 'false');
                }
            });

            const willActivate = !card.classList.contains('is-active');
            card.classList.toggle('is-active', willActivate);
            card.setAttribute('aria-pressed', String(willActivate));

            card.classList.remove('tap-pulse');
            void card.offsetWidth;
            card.classList.add('tap-pulse');

            const rect = card.getBoundingClientRect();
            const bx = e.clientX || rect.left + rect.width / 2;
            const by = e.clientY || rect.top + rect.height / 2;
            spawnBurst(bx, by, 18);
        }

        card.addEventListener('click', activateCard);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activateCard(e);
            }
        });
    });

    /* ------------------------------------------------------------------------
       6. INTERACTIVE MAKE A WISH STAR
       ------------------------------------------------------------------------ */
    const WISH_MESSAGES = [
        'I hope tomorrow is kinder and brighter for you.',
        "May the things you've been wishing for slowly find their way to you.",
        'Never forget that you deserve to be happy.',
        'I hope life gives you countless reasons to smile.',
        'May the universe be gentle with your heart.',
        'Whatever your wish is, I hope something beautiful comes from it.',
    ];

    const wishingStarBtn = document.getElementById('wishing-star-btn');
    const wishResultBox = document.getElementById('wish-result-box');
    const wishResultMsg = document.getElementById('wish-result-message');
    const wishCounter = document.getElementById('wish-counter');
    const wishTapCaption = document.getElementById('wish-tap-caption');

    let wishBag = [];
    let lastWishMessage = '';
    let wishesMade = 0;

    function nextWishMessage() {
        if (wishBag.length === 0) {
            wishBag = [...WISH_MESSAGES];
            // Fisher-Yates shuffle
            for (let i = wishBag.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [wishBag[i], wishBag[j]] = [wishBag[j], wishBag[i]];
            }
            // Avoid repeating the exact same message across cycle boundaries
            if (wishBag[wishBag.length - 1] === lastWishMessage && wishBag.length > 1) {
                [wishBag[0], wishBag[wishBag.length - 1]] = [wishBag[wishBag.length - 1], wishBag[0]];
            }
        }
        const chosen = wishBag.pop();
        lastWishMessage = chosen;
        return chosen;
    }

    wishingStarBtn.addEventListener('click', () => {
        const rect = wishingStarBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Visual celebration: spinning star + particle burst + shooting star
        wishingStarBtn.classList.remove('is-wishing');
        void wishingStarBtn.offsetWidth;
        wishingStarBtn.classList.add('is-wishing');

        spawnBurst(cx, cy, 36);
        spawnShootingStar({ x: cx, y: cy });
        setTimeout(() => spawnShootingStar(), 260);

        // Reveal heartfelt message
        const message = nextWishMessage();
        wishesMade += 1;

        wishResultMsg.classList.add('is-swapping');
        setTimeout(() => {
            wishResultMsg.textContent = `"${message}"`;
            wishResultMsg.classList.remove('is-swapping');
            wishResultBox.classList.add('revealed');
            wishTapCaption.textContent = 'Tap again to make another wish';
            wishCounter.textContent =
                wishesMade === 1
                    ? '1 wish sent into the night sky ✨'
                    : `${wishesMade} wishes sent into the night sky ✨`;
        }, 220);
    });

    /* ------------------------------------------------------------------------
       7. SPECIAL FEATURE — BRI'S CONSTELLATION
       ------------------------------------------------------------------------ */
    const constellationCard = document.getElementById('constellation-card');
    const constellationBgGroup = document.getElementById('constellation-bg-stars');
    const constellationLinesGroup = document.getElementById('constellation-lines');
    const constellationStarsGroup = document.getElementById('constellation-stars');
    const illuminateBtnText = document.getElementById('illuminate-btn-text');

    const SVG_NS = 'http://www.w3.org/2000/svg';

    // Coordinates carefully spaced across 760x320 to spell B - R - I cleanly
    const BRI_NODES = [
        // Letter B (indices 0 - 8)
        { x: 115, y: 76, r: 4.5 },  // 0: B top-left
        { x: 115, y: 158, r: 4.0 }, // 1: B mid-left
        { x: 115, y: 244, r: 4.5 }, // 2: B bottom-left
        { x: 185, y: 76, r: 4.0 },  // 3: B top-mid
        { x: 222, y: 112, r: 4.6 }, // 4: B upper-bowl outer
        { x: 186, y: 158, r: 4.2 }, // 5: B waist
        { x: 232, y: 204, r: 4.8 }, // 6: B lower-bowl outer
        { x: 190, y: 244, r: 4.0 }, // 7: B bottom-mid

        // Letter R (indices 8 - 14)
        { x: 330, y: 76, r: 4.6 },  // 8: R top-left
        { x: 330, y: 162, r: 4.0 }, // 9: R mid-left
        { x: 330, y: 244, r: 4.5 }, // 10: R bottom-left
        { x: 404, y: 76, r: 4.0 },  // 11: R top-mid
        { x: 440, y: 116, r: 4.8 }, // 12: R bowl outer
        { x: 400, y: 162, r: 4.3 }, // 13: R waist
        { x: 446, y: 244, r: 4.8 }, // 14: R leg end

        // Letter I (indices 15 - 20)
        { x: 552, y: 76, r: 4.0 },  // 15: I top-left serif
        { x: 600, y: 76, r: 4.8 },  // 16: I top-center
        { x: 648, y: 76, r: 4.0 },  // 17: I top-right serif
        { x: 600, y: 160, r: 4.4 }, // 18: I center
        { x: 552, y: 244, r: 4.0 }, // 19: I bottom-left serif
        { x: 600, y: 244, r: 4.8 }, // 20: I bottom-center
        { x: 648, y: 244, r: 4.0 }, // 21: I bottom-right serif
    ];

    const BRI_EDGES = [
        // B
        [0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [5, 1], [5, 6], [6, 7], [7, 2],
        // R
        [8, 9], [9, 10], [8, 11], [11, 12], [12, 13], [13, 9], [13, 14],
        // I
        [15, 16], [16, 17], [16, 18], [18, 20], [19, 20], [20, 21],
    ];

    const starNodeElements = [];
    const lineElements = [];
    let constellationAutoStarted = false;
    let constellationTimers = [];

    function buildConstellationSVG() {
        // Decorative faint star field inside frame
        for (let i = 0; i < 42; i++) {
            const dot = document.createElementNS(SVG_NS, 'circle');
            dot.setAttribute('cx', (Math.random() * 720 + 20).toFixed(1));
            dot.setAttribute('cy', (Math.random() * 280 + 20).toFixed(1));
            dot.setAttribute('r', (Math.random() * 1.4 + 0.5).toFixed(1));
            dot.setAttribute('fill', i % 3 === 0 ? '#E9B8D0' : '#B9A5E8');
            constellationBgGroup.appendChild(dot);
        }

        // Connected lines
        BRI_EDGES.forEach(([a, b]) => {
            const n1 = BRI_NODES[a];
            const n2 = BRI_NODES[b];
            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', n1.x);
            line.setAttribute('y1', n1.y);
            line.setAttribute('x2', n2.x);
            line.setAttribute('y2', n2.y);
            line.classList.add('constellation-line');
            constellationLinesGroup.appendChild(line);
            lineElements.push(line);
        });

        // Primary stars with subtle cross flares
        BRI_NODES.forEach((node, idx) => {
            const g = document.createElementNS(SVG_NS, 'g');
            g.classList.add('constellation-star-node');

            // Outer halo
            const halo = document.createElementNS(SVG_NS, 'circle');
            halo.setAttribute('cx', node.x);
            halo.setAttribute('cy', node.y);
            halo.setAttribute('r', node.r * 2.4);
            halo.setAttribute('fill', idx % 4 === 0 ? 'rgba(233,184,208,0.28)' : 'rgba(185,165,232,0.24)');

            // Core star
            const core = document.createElementNS(SVG_NS, 'circle');
            core.setAttribute('cx', node.x);
            core.setAttribute('cy', node.y);
            core.setAttribute('r', node.r);
            core.setAttribute('fill', '#F8F5FF');

            g.appendChild(halo);
            g.appendChild(core);
            constellationStarsGroup.appendChild(g);
            starNodeElements.push(g);
        });
    }

    function clearConstellationTimers() {
        constellationTimers.forEach((id) => clearTimeout(id));
        constellationTimers = [];
    }

    function illuminateConstellation(isInteractive = false, event = null) {
        clearConstellationTimers();

        if (isInteractive) {
            // Reset briefly so Bri can replay the sparkle animation anytime she taps
            starNodeElements.forEach((s) => s.classList.remove('lit'));
            lineElements.forEach((l) => l.classList.remove('drawn'));
            constellationCard.classList.remove('is-illuminated');

            const rect = constellationCard.getBoundingClientRect();
            const bx = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
            const by = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
            spawnBurst(bx, by, 34);
            spawnShootingStar();
        }

        // Light stars sequentially one by one
        starNodeElements.forEach((node, i) => {
            const t = setTimeout(() => {
                node.classList.add('lit');
            }, i * 75);
            constellationTimers.push(t);
        });

        // Draw connected constellation lines smoothly
        lineElements.forEach((line, i) => {
            const t = setTimeout(() => {
                line.classList.add('drawn');
            }, 280 + i * 60);
            constellationTimers.push(t);
        });

        // Reveal her name after the constellation completes
        const finalReveal = setTimeout(() => {
            constellationCard.classList.add('is-illuminated');
            illuminateBtnText.textContent = 'Shining just for Bri · Tap to sparkle again ✨';
        }, 280 + lineElements.length * 60 + 250);
        constellationTimers.push(finalReveal);
    }

    buildConstellationSVG();

    constellationCard.addEventListener('click', (e) => {
        illuminateConstellation(true, e);
    });

    constellationCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            illuminateConstellation(true);
        }
    });
})();