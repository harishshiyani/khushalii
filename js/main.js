/* ==========================================================================
   PLEASE FORGIVE ME, BESTIE! 🐼💗
   Interactive Animations, Music Box Audio, Envelope, Gift Box & Confetti
   ========================================================================== */

(function () {
  'use strict';

  const LETTER_TEXT = [
    'My Dearest Khushalii,',
    'I am truly sorry for my mistake.',
    'You mean a lot to me, and I never want to lose our beautiful friendship.',
    'I know I hurt you, and I genuinely regret it.',
    'Please forgive me whenever you feel ready.',
    'Always Harry ❤️',
  ].join('\n');

  const state = {
    musicPlaying: false,
    sfxEnabled: true,
    envelopeOpen: false,
    isTyping: false,
    typingTimer: null,
    giftOpened: false,
    hugCount: 0,
  };

  /* ------------------------------------------------------------------------
     1. WEB AUDIO ENGINE (Gentle Music Box Melody + Kawaii Sound Effects)
     ------------------------------------------------------------------------ */
  class PastelAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicTimer = null;
      this.stepIndex = 0;
      // Sweet lullaby / music-box chord progression (Fmaj7 -> Dm7 -> Bbmaj7 -> C7)
      this.melody = [
        { note: 523.25, bass: 174.61 }, // C5 + F3
        { note: 659.25, bass: null },   // E5
        { note: 587.33, bass: null },   // D5
        { note: 698.46, bass: null },   // F5
        { note: 523.25, bass: 146.83 }, // C5 + D3
        { note: 659.25, bass: null },   // E5
        { note: 587.33, bass: null },   // D5
        { note: 440.0,  bass: null },   // A4
        { note: 466.16, bass: 116.54 }, // Bb4 + Bb2
        { note: 587.33, bass: null },   // D5
        { note: 698.46, bass: null },   // F5
        { note: 659.25, bass: null },   // E5
        { note: 587.33, bass: 130.81 }, // D5 + C3
        { note: 523.25, bass: null },   // C5
        { note: 440.0,  bass: null },   // A4
        { note: 392.0,  bass: null },   // G4
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration = 0.45, volume = 0.06, type = 'sine', delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.03);
    }

    startMusic() {
      this.ensureContext();
      if (this.musicTimer) return;

      const playStep = () => {
        const step = this.melody[this.stepIndex % this.melody.length];
        this.playTone(step.note, 0.9, 0.055, 'sine', 0);
        this.playTone(step.note * 2, 0.55, 0.015, 'triangle', 0.01);
        if (step.bass) {
          this.playTone(step.bass, 1.4, 0.04, 'triangle', 0);
        }
        this.stepIndex += 1;
      };

      playStep();
      this.musicTimer = window.setInterval(playStep, 520);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    playSfx(kind) {
      if (!state.sfxEnabled) return;
      if (kind === 'click') {
        this.playTone(660, 0.16, 0.045, 'sine', 0);
        this.playTone(880, 0.2, 0.035, 'sine', 0.05);
      } else if (kind === 'envelope') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playTone(f, 0.36, 0.045, 'triangle', idx * 0.07);
        });
      } else if (kind === 'gift') {
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          this.playTone(f, 0.42, 0.055, 'sine', idx * 0.08);
        });
      } else if (kind === 'celebrate') {
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
          this.playTone(f, 0.5, 0.06, 'triangle', idx * 0.065);
        });
      } else if (kind === 'hug') {
        this.playTone(440, 0.55, 0.045, 'sine', 0);
        this.playTone(554.37, 0.65, 0.04, 'sine', 0.08);
        this.playTone(659.25, 0.75, 0.035, 'sine', 0.16);
      }
    }
  }

  const audio = new PastelAudioEngine();

  /* ------------------------------------------------------------------------
     2. CONFETTI CELEBRATION ENGINE (Canvas)
     ------------------------------------------------------------------------ */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function launchConfetti(count = 135) {
    if (!confettiCanvas || !confettiCtx) return;
    resizeConfettiCanvas();

    const colors = ['#ff6ca8', '#ffa8d0', '#d5b3ff', '#ffe28a', '#ffffff', '#ff85be'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * 140,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        vx: (Math.random() - 0.5) * 4.2,
        vy: 2.5 + Math.random() * 4.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        shape: Math.random() > 0.72 ? 'heart' : 'rect',
        alpha: 1,
      });
    }

    if (!confettiRaf) {
      animateConfetti();
    }
  }

  function drawMiniHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(0, -size * 0.25, -size, -size * 0.25, -size, size * 0.3);
    ctx.bezierCurveTo(-size, size * 0.78, 0, size * 1.05, 0, size * 1.25);
    ctx.bezierCurveTo(0, size * 1.05, size, size * 0.78, size, size * 0.3);
    ctx.bezierCurveTo(size, -size * 0.25, 0, -size * 0.25, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function animateConfetti() {
    if (!confettiCanvas || !confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 40 && p.alpha > 0.04);

    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.rot += p.vRot;
      if (p.y > confettiCanvas.height * 0.78) {
        p.alpha -= 0.015;
      }

      if (p.shape === 'heart') {
        drawMiniHeart(confettiCtx, p.x, p.y, p.w * 0.65, p.color, Math.max(p.alpha, 0));
      } else {
        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(p.alpha, 0);
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        confettiCtx.restore();
      }
    });

    if (confettiPieces.length > 0) {
      confettiRaf = window.requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ------------------------------------------------------------------------
     3. AMBIENT HEARTS, PETALS & BUTTERFLIES
     ------------------------------------------------------------------------ */
  const heartsLayer = document.getElementById('ambient-hearts');
  const petalsLayer = document.getElementById('ambient-petals');
  const butterfliesLayer = document.getElementById('ambient-butterflies');

  function spawnFloatingHeart(customX = null, customSize = null) {
    if (!heartsLayer || heartsLayer.childElementCount > 16) return;
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    const symbols = ['💗', '💕', '💖', '💞', '🤍'];
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    const left = customX !== null ? customX : Math.random() * 96;
    const size = customSize !== null ? customSize : 14 + Math.random() * 14;
    const duration = 7 + Math.random() * 5;
    const drift = `${(Math.random() - 0.5) * 90}px`;
    const spin = `${(Math.random() - 0.5) * 50}deg`;

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.setProperty('--drift', drift);
    heart.style.setProperty('--spin', spin);

    heartsLayer.appendChild(heart);
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
  }

  function spawnPetal(burst = false) {
    if (!petalsLayer || (!burst && petalsLayer.childElementCount > 18)) return;
    const petal = document.createElement('span');
    petal.className = 'falling-petal';

    const colors = ['#ffb7d5', '#ffd6e8', '#e7ccff', '#ffc4df'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = 12 + Math.random() * 10;
    const duration = burst ? 4.5 + Math.random() * 2.5 : 7.5 + Math.random() * 4.5;

    petal.innerHTML = `<svg width="${size}" height="${size * 1.25}" viewBox="0 0 20 25" fill="none"><path d="M10 0 C17 6, 20 15, 10 25 C0 15, 3 6, 10 0 Z" fill="${color}" opacity="0.88"/></svg>`;
    petal.style.left = `${Math.random() * 98}%`;
    petal.style.animationDuration = `${duration}s`;
    petal.style.setProperty('--drift', `${(Math.random() - 0.35) * 140}px`);
    petal.style.setProperty('--spin', `${180 + Math.random() * 260}deg`);

    petalsLayer.appendChild(petal);
    petal.addEventListener('animationend', () => petal.remove(), { once: true });
  }

  function spawnButterfly() {
    if (!butterfliesLayer || butterfliesLayer.childElementCount > 4) return;
    const butterfly = document.createElement('span');
    butterfly.className = 'ambient-butterfly';

    const palette = [
      ['#ffb2d6', '#ff7db8'],
      ['#dfc3ff', '#b98cff'],
      ['#ffd9b8', '#ff9ec8'],
    ];
    const [wingA, wingB] = palette[Math.floor(Math.random() * palette.length)];

    butterfly.innerHTML = `
      <svg viewBox="0 0 36 32" fill="none">
        <ellipse cx="11" cy="12" rx="9" ry="7" transform="rotate(-22 11 12)" fill="${wingA}" opacity="0.9"/>
        <ellipse cx="25" cy="12" rx="9" ry="7" transform="rotate(22 25 12)" fill="${wingA}" opacity="0.9"/>
        <ellipse cx="12" cy="21" rx="6" ry="5" transform="rotate(18 12 21)" fill="${wingB}" opacity="0.85"/>
        <ellipse cx="24" cy="21" rx="6" ry="5" transform="rotate(-18 24 21)" fill="${wingB}" opacity="0.85"/>
        <rect x="17" y="9" width="2.2" height="15" rx="1.1" fill="#5e3a52"/>
      </svg>
    `;

    butterfly.style.left = `${10 + Math.random() * 75}%`;
    butterfly.style.top = `${25 + Math.random() * 55}%`;
    butterfly.style.animationDuration = `${8 + Math.random() * 4}s`;
    butterfly.style.setProperty('--bx', `${(Math.random() - 0.5) * 260}px`);
    butterfly.style.setProperty('--by', `${-90 - Math.random() * 140}px`);

    butterfliesLayer.appendChild(butterfly);
    butterfly.addEventListener('animationend', () => butterfly.remove(), { once: true });
  }

  function startAmbientParticles() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Seed initial gentle particles
    for (let i = 0; i < 4; i++) {
      window.setTimeout(() => spawnFloatingHeart(), i * 380);
      window.setTimeout(() => spawnPetal(), i * 480);
    }
    spawnButterfly();

    window.setInterval(() => spawnFloatingHeart(), 1700);
    window.setInterval(() => spawnPetal(), 1450);
    window.setInterval(() => spawnButterfly(), 5200);
  }

  /* ------------------------------------------------------------------------
     4. LOADING SCREEN & GSAP ENTRANCE / SCROLL ANIMATIONS
     ------------------------------------------------------------------------ */
  function initAnimations() {
    const hasGsap = typeof window.gsap !== 'undefined';
    if (hasGsap && typeof window.ScrollTrigger !== 'undefined') {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    const runHeroEntrance = () => {
      if (hasGsap) {
        window.gsap.from('.hero-anim', {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.13,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    };

    const loader = document.getElementById('loading-screen');
    const hideLoader = () => {
      if (!loader || loader.classList.contains('is-done')) return;
      loader.classList.add('is-done');
      runHeroEntrance();
    };

    if (document.readyState === 'complete') {
      window.setTimeout(hideLoader, 750);
    } else {
      window.addEventListener('load', () => window.setTimeout(hideLoader, 750), { once: true });
      window.setTimeout(hideLoader, 1800);
    }

    if (hasGsap && typeof window.ScrollTrigger !== 'undefined') {
      document.querySelectorAll('.reveal-up').forEach((el) => {
        window.gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. GLOBAL CONTROLS (Music, SFX, Smooth Scroll, Dots, Back-to-Top)
     ------------------------------------------------------------------------ */
  function initGlobalControls() {
    const musicBtn = document.getElementById('music-toggle');
    const musicLabel = document.getElementById('music-label');
    const sfxBtn = document.getElementById('sfx-toggle');
    const sfxOnIcon = document.getElementById('sfx-icon-on');
    const sfxOffIcon = document.getElementById('sfx-icon-off');
    const openSurpriseBtn = document.getElementById('open-surprise-btn');
    const backToTopBtn = document.getElementById('back-to-top');

    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        state.musicPlaying = !state.musicPlaying;
        musicBtn.setAttribute('aria-pressed', String(state.musicPlaying));
        musicBtn.classList.toggle('is-playing', state.musicPlaying);

        if (state.musicPlaying) {
          audio.startMusic();
          if (musicLabel) musicLabel.textContent = 'Pause Music';
          musicBtn.setAttribute('aria-label', 'Pause background music');
        } else {
          audio.stopMusic();
          if (musicLabel) musicLabel.textContent = 'Play Music';
          musicBtn.setAttribute('aria-label', 'Play background music');
        }
      });
    }

    if (sfxBtn) {
      sfxBtn.addEventListener('click', () => {
        state.sfxEnabled = !state.sfxEnabled;
        sfxBtn.setAttribute('aria-pressed', String(state.sfxEnabled));
        sfxBtn.setAttribute('aria-label', state.sfxEnabled ? 'Sound effects on' : 'Sound effects muted');
        if (sfxOnIcon) sfxOnIcon.classList.toggle('hidden', !state.sfxEnabled);
        if (sfxOffIcon) sfxOffIcon.classList.toggle('hidden', state.sfxEnabled);
        if (state.sfxEnabled) audio.playSfx('click');
      });
    }

    if (openSurpriseBtn) {
      openSurpriseBtn.addEventListener('click', () => {
        audio.playSfx('click');
        const nextSection = document.getElementById('section-sorry');
        if (nextSection) {
          nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        audio.playSfx('click');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Track active section dot & Back-to-top visibility
    const sections = Array.from(document.querySelectorAll('main > .section'));
    const dots = Array.from(document.querySelectorAll('.dot-link'));

    const updateScrollUI = () => {
      const y = window.scrollY;
      if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', y > 360);
      }

      const midpoint = y + window.innerHeight * 0.42;
      let currentId = sections[0]?.id;
      for (const sec of sections) {
        if (midpoint >= sec.offsetTop) {
          currentId = sec.id;
        }
      }
      dots.forEach((dot) => {
        dot.classList.toggle('active', dot.dataset.section === currentId);
      });
    };

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();
  }

  /* ------------------------------------------------------------------------
     6. SECTION 3: ENVELOPE OPENING & LETTER TYPING ANIMATION
     ------------------------------------------------------------------------ */
  function initEnvelopeSection() {
    const wrapper = document.getElementById('envelope-wrapper');
    const toggleBtn = document.getElementById('toggle-envelope-btn');
    const btnText = document.getElementById('envelope-btn-text');
    const replayBtn = document.getElementById('replay-typing-btn');
    const typedBody = document.getElementById('typed-letter-body');
    const cursor = document.getElementById('typing-cursor');
    const hint = document.getElementById('envelope-hint');

    if (!wrapper || !typedBody || !cursor) return;

    const clearTyping = () => {
      if (state.typingTimer) {
        window.clearTimeout(state.typingTimer);
        state.typingTimer = null;
      }
      state.isTyping = false;
    };

    const startTyping = () => {
      clearTyping();
      typedBody.textContent = '';
      cursor.classList.remove('done');
      state.isTyping = true;

      let idx = 0;
      const typeNext = () => {
        if (!state.envelopeOpen) {
          clearTyping();
          return;
        }
        if (idx < LETTER_TEXT.length) {
          typedBody.textContent += LETTER_TEXT.charAt(idx);
          idx += 1;
          const ch = LETTER_TEXT.charAt(idx - 1);
          const delay = ch === '\n' ? 180 : ch === ',' || ch === '.' ? 95 : 22;
          state.typingTimer = window.setTimeout(typeNext, delay);
        } else {
          state.isTyping = false;
          cursor.classList.add('done');
          if (replayBtn) replayBtn.classList.remove('hidden');
        }
      };

      state.typingTimer = window.setTimeout(typeNext, 480);
    };

    const setEnvelopeState = (open) => {
      state.envelopeOpen = open;
      wrapper.classList.toggle('is-open', open);
      wrapper.setAttribute('aria-expanded', String(open));

      if (open) {
        audio.playSfx('envelope');
        if (btnText) btnText.textContent = 'Close Envelope';
        if (hint) hint.textContent = 'Read every word slowly, bestie 💗';
        startTyping();
      } else {
        audio.playSfx('click');
        clearTyping();
        typedBody.textContent = '';
        cursor.classList.remove('done');
        if (btnText) btnText.textContent = 'Open Envelope 💌';
        if (replayBtn) replayBtn.classList.add('hidden');
        if (hint) hint.textContent = 'Tap the pink envelope to open and read my letter 💌';
      }
    };

    wrapper.addEventListener('click', () => {
      if (!state.envelopeOpen) {
        setEnvelopeState(true);
      }
    });

    wrapper.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !state.envelopeOpen) {
        e.preventDefault();
        setEnvelopeState(true);
      }
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        setEnvelopeState(!state.envelopeOpen);
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        audio.playSfx('envelope');
        startTyping();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. SECTION 4: SCRAPBOOK LIGHTBOX MODAL
     ------------------------------------------------------------------------ */
  function initScrapbookModal() {
    const modal = document.getElementById('photo-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');
    const modalNote = document.getElementById('modal-note');
    const closeBtn = document.getElementById('modal-close-btn');
    const backdrop = modal ? modal.querySelector('.modal-backdrop') : null;
    const cards = document.querySelectorAll('.polaroid-card');

    if (!modal || !modalImg || !modalCaption || !modalNote) return;

    const openModal = (card) => {
      const img = card.querySelector('img');
      if (!img) return;
      audio.playSfx('click');
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalCaption.textContent = card.dataset.caption || '';
      modalNote.textContent = card.dataset.note || '';
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => openModal(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. SECTION 5: INTERACTIVE GIFT BOX
     ------------------------------------------------------------------------ */
  function initGiftBox() {
    const giftBtn = document.getElementById('gift-box-btn');
    const giftReveal = document.getElementById('gift-reveal');
    const burstLayer = document.getElementById('gift-burst-layer');
    const instruction = document.getElementById('gift-instruction');
    const extraPetalsBtn = document.getElementById('send-extra-petals-btn');

    if (!giftBtn || !giftReveal) return;

    const triggerGiftBurst = () => {
      if (burstLayer && typeof window.gsap !== 'undefined') {
        const icons = ['🌸', '💗', '✨', '💕', '🌷', '💖'];
        for (let i = 0; i < 20; i++) {
          const item = document.createElement('span');
          item.className = 'burst-particle';
          item.textContent = icons[i % icons.length];
          burstLayer.appendChild(item);

          const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
          const dist = 90 + Math.random() * 140;
          window.gsap.fromTo(
            item,
            { x: 0, y: 0, scale: 0.3, opacity: 1 },
            {
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist - 35,
              scale: 1 + Math.random() * 0.4,
              rotation: (Math.random() - 0.5) * 160,
              opacity: 0,
              duration: 1.15 + Math.random() * 0.45,
              ease: 'power2.out',
              onComplete: () => item.remove(),
            }
          );
        }
      }

      for (let i = 0; i < 12; i++) {
        window.setTimeout(() => spawnPetal(true), i * 80);
        window.setTimeout(() => spawnFloatingHeart(20 + Math.random() * 60, 18), i * 95);
      }
    };

    giftBtn.addEventListener('click', () => {
      if (state.giftOpened) return;
      state.giftOpened = true;
      giftBtn.setAttribute('aria-expanded', 'true');
      giftBtn.classList.add('is-opening');
      audio.playSfx('gift');
      triggerGiftBurst();

      window.setTimeout(() => {
        giftBtn.classList.add('hidden');
        giftReveal.classList.remove('hidden');
        if (instruction) instruction.textContent = 'Surprise unwrapped with endless love 🧸💗';

        if (typeof window.gsap !== 'undefined') {
          window.gsap.from(giftReveal, {
            scale: 0.72,
            y: 28,
            opacity: 0,
            duration: 0.75,
            ease: 'back.out(1.6)',
            clearProps: 'transform,opacity',
          });
        }
      }, 420);
    });

    if (extraPetalsBtn) {
      extraPetalsBtn.addEventListener('click', () => {
        audio.playSfx('hug');
        triggerGiftBurst();
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. SECTION 6: CAN YOU FORGIVE ME? (YES vs STILL ANGRY)
     ------------------------------------------------------------------------ */
  function initForgiveSection() {
    const askState = document.getElementById('forgive-state-ask');
    const yesState = document.getElementById('forgive-state-yes');
    const angryState = document.getElementById('forgive-state-angry');
    const btnYes = document.getElementById('btn-yes-forgive');
    const btnAngry = document.getElementById('btn-still-angry');
    const hugBtn = document.getElementById('big-hug-btn');
    const hugFeedback = document.getElementById('hug-feedback');

    if (!askState || !yesState || !angryState || !btnYes || !btnAngry) return;

    const showState = (targetEl) => {
      [askState, yesState, angryState].forEach((el) => {
        el.classList.toggle('hidden', el !== targetEl);
      });
      if (typeof window.gsap !== 'undefined') {
        window.gsap.from(targetEl, {
          scale: 0.9,
          y: 18,
          opacity: 0,
          duration: 0.55,
          ease: 'back.out(1.4)',
          clearProps: 'transform,opacity',
        });
      }
    };

    btnYes.addEventListener('click', () => {
      showState(yesState);
      audio.playSfx('celebrate');
      launchConfetti(150);
      for (let i = 0; i < 10; i++) {
        window.setTimeout(() => spawnFloatingHeart(15 + Math.random() * 70, 20), i * 90);
      }
    });

    btnAngry.addEventListener('click', () => {
      showState(angryState);
      audio.playSfx('hug');
      if (hugFeedback) hugFeedback.classList.add('hidden');
    });

    if (hugBtn && hugFeedback) {
      const messages = [
        'Sending you the warmest, softest panda hug right now 🤗💗',
        'Another gentle hug just in case you need one today 🐼✨',
        'No rush at all — always here whenever you want to talk 💕',
      ];

      hugBtn.addEventListener('click', () => {
        audio.playSfx('hug');
        hugFeedback.textContent = messages[state.hugCount % messages.length];
        hugFeedback.classList.remove('hidden');
        state.hugCount += 1;

        for (let i = 0; i < 8; i++) {
          window.setTimeout(() => spawnFloatingHeart(25 + Math.random() * 50, 18), i * 85);
        }

        if (typeof window.gsap !== 'undefined') {
          window.gsap.fromTo(
            '#sad-panda',
            { scale: 1 },
            { scale: 1.07, duration: 0.25, yoyo: true, repeat: 1, ease: 'power1.inOut' }
          );
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. BOOTSTRAP APP
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.lucide !== 'undefined') {
      window.lucide.createIcons();
    }

    window.addEventListener('resize', resizeConfettiCanvas);
    resizeConfettiCanvas();

    initAnimations();
    initGlobalControls();
    initEnvelopeSection();
    initScrapbookModal();
    initGiftBox();
    initForgiveSection();
    startAmbientParticles();
  });
})();
