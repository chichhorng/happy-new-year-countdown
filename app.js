/**
 * Happy New Year Countdown — Clean Local-Time Application Logic
 */
(() => {
  const THEMES = [
    { id: 'midnight-gold', label: 'Midnight Gold' },
    { id: 'aurora-neon', label: 'Aurora Neon' },
    { id: 'rose-champagne', label: 'Rose Champagne' },
  ];

  let themeIndex = 0;
  let isPreviewingMidnight = false;
  let hasTriggeredMidnight = false;
  let lastFinalSecond = null;
  let previewTimer = null;

  const els = {
    starsLayer: document.getElementById('starsLayer'),
    skylineWindows: document.getElementById('skylineWindows'),
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    progressFill: document.getElementById('progressFill'),
    progressPercent: document.getElementById('progressPercent'),
    targetYearHeading: document.getElementById('targetYearHeading'),
    celebrationYear: document.getElementById('celebrationYear'),
    locationTime: document.getElementById('locationTime'),
    countdownSection: document.getElementById('countdownSection'),
    finalCountdownOverlay: document.getElementById('finalCountdownOverlay'),
    finalCountdownNumber: document.getElementById('finalCountdownNumber'),
    celebrationSection: document.getElementById('celebrationSection'),
    themeBtn: document.getElementById('themeBtn'),
    themeLabel: document.getElementById('themeLabel'),
    soundBtn: document.getElementById('soundBtn'),
    soundIcon: document.getElementById('soundIcon'),
    topLaunchBtn: document.getElementById('topLaunchBtn'),
    toggleCardBtn: document.getElementById('toggleCardBtn'),
    toggleCardIcon: document.getElementById('toggleCardIcon'),
    toggleCardLabel: document.getElementById('toggleCardLabel'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    volleyBtn: document.getElementById('volleyBtn'),
    previewBtn: document.getElementById('previewBtn'),
    finaleBtn: document.getElementById('finaleBtn'),
    backToCountdownBtn: document.getElementById('backToCountdownBtn'),
    editWishBtn: document.getElementById('editWishBtn'),
    wishDisplay: document.getElementById('wishDisplay'),
    celebrationWish: document.getElementById('celebrationWish'),
    wishModal: document.getElementById('wishModal'),
    wishInput: document.getElementById('wishInput'),
    saveWishBtn: document.getElementById('saveWishBtn'),
    releaseLanternBtn: document.getElementById('releaseLanternBtn'),
    cancelWishBtn: document.getElementById('cancelWishBtn'),
  };

  function createStars() {
    const count = 90;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      const size = 1 + Math.random() * 2.2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 72}%`;
      star.style.setProperty('--dur', `${2 + Math.random() * 4}s`);
      star.style.setProperty('--delay', `${Math.random() * 4}s`);
      frag.appendChild(star);
    }
    els.starsLayer.appendChild(frag);
  }

  function createCityWindows() {
    const ns = 'http://www.w3.org/2000/svg';
    const towers = [
      { x: 56, y: 136, w: 32, h: 32 },
      { x: 146, y: 122, w: 32, h: 42 },
      { x: 202, y: 80, w: 26, h: 55 },
      { x: 466, y: 65, w: 34, h: 72 },
      { x: 686, y: 118, w: 42, h: 44 },
      { x: 746, y: 52, w: 28, h: 80 },
      { x: 1036, y: 116, w: 42, h: 46 },
      { x: 1266, y: 122, w: 46, h: 40 },
    ];
    for (const t of towers) {
      for (let wy = t.y; wy < t.y + t.h - 6; wy += 9) {
        for (let wx = t.x; wx < t.x + t.w - 4; wx += 8) {
          if (Math.random() < 0.42) continue;
          const rect = document.createElementNS(ns, 'rect');
          rect.setAttribute('x', String(wx));
          rect.setAttribute('y', String(wy));
          rect.setAttribute('width', '3.5');
          rect.setAttribute('height', '4.5');
          rect.setAttribute('rx', '0.8');
          rect.setAttribute('class', 'city-window');
          rect.style.setProperty('--wdur', `${3 + Math.random() * 6}s`);
          rect.style.setProperty('--wdelay', `${Math.random() * 5}s`);
          els.skylineWindows.appendChild(rect);
        }
      }
    }
  }

  function getTargetNewYear() {
    const now = new Date();
    const nextYear = now.getFullYear() + 1;
    return {
      year: nextYear,
      date: new Date(nextYear, 0, 1, 0, 0, 0, 0),
    };
  }

  const target = getTargetNewYear();
  els.targetYearHeading.textContent = target.year;
  els.celebrationYear.textContent = target.year;

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function updateDigit(el, value) {
    const formatted = pad(value);
    if (el.textContent !== formatted) {
      el.textContent = formatted;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
      setTimeout(() => el.classList.remove('tick'), 380);
    }
  }

  function showFinalCountdown(sec) {
    els.countdownSection.classList.add('hidden');
    els.celebrationSection.classList.add('hidden');
    els.finalCountdownOverlay.classList.remove('hidden');

    if (lastFinalSecond !== sec) {
      lastFinalSecond = sec;
      els.finalCountdownNumber.textContent = String(sec);
      els.finalCountdownNumber.style.animation = 'none';
      void els.finalCountdownNumber.offsetWidth;
      els.finalCountdownNumber.style.animation = '';
      window.fireworksEngine.launchFirework();
      if (window.fireworkAudio) {
        window.fireworkAudio.playCountdownTick(sec);
      }
    }
  }

  function showCelebration() {
    lastFinalSecond = null;
    els.countdownSection.classList.add('hidden');
    els.finalCountdownOverlay.classList.add('hidden');
    els.celebrationSection.classList.remove('hidden');
    window.fireworksEngine.setCelebrationMode(true);
    if (window.fireworkAudio) {
      window.fireworkAudio.playMidnightChime();
    }
  }

  function showCountdown() {
    isPreviewingMidnight = false;
    lastFinalSecond = null;
    if (previewTimer) {
      clearInterval(previewTimer);
      previewTimer = null;
    }
    els.celebrationSection.classList.add('hidden');
    els.finalCountdownOverlay.classList.add('hidden');
    els.countdownSection.classList.remove('hidden');
    window.fireworksEngine.setCelebrationMode(false);
  }

  function updateClock() {
    const now = new Date();
    els.locationTime.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    if (isPreviewingMidnight) return;

    const diffMs = target.date.getTime() - now.getTime();

    if (diffMs <= 0 && !hasTriggeredMidnight) {
      hasTriggeredMidnight = true;
      showCelebration();
      return;
    }

    const totalSeconds = Math.max(0, Math.ceil(diffMs / 1000));
    if (totalSeconds >= 1 && totalSeconds <= 10) {
      showFinalCountdown(totalSeconds);
      return;
    }

    const floorSeconds = Math.max(0, Math.floor(diffMs / 1000));
    const days = Math.floor(floorSeconds / 86400);
    const hours = Math.floor((floorSeconds % 86400) / 3600);
    const minutes = Math.floor((floorSeconds % 3600) / 60);
    const seconds = floorSeconds % 60;

    updateDigit(els.days, days);
    updateDigit(els.hours, hours);
    updateDigit(els.minutes, minutes);
    updateDigit(els.seconds, seconds);

    const dayMs = 24 * 60 * 60 * 1000;
    const pct = Math.min(100, Math.max(0, ((dayMs - Math.min(dayMs, diffMs)) / dayMs) * 100));
    els.progressFill.style.width = `${pct.toFixed(1)}%`;
    els.progressPercent.textContent = `${pct.toFixed(1)}%`;
  }

  function cycleTheme() {
    themeIndex = (themeIndex + 1) % THEMES.length;
    const theme = THEMES[themeIndex];
    document.documentElement.setAttribute('data-theme', theme.id);
    els.themeLabel.textContent = theme.label;
  }

  function toggleSound() {
    const enabled = window.fireworkAudio.toggle();
    window.fireworkAudio.toggleMusic();
    els.soundBtn.setAttribute('aria-pressed', String(enabled));
    els.soundIcon.textContent = enabled ? '🔊' : '🔇';
  }

  function toggleCardVisibility() {
    const isHidden = document.body.classList.toggle('card-hidden');
    els.toggleCardBtn.setAttribute('aria-pressed', String(isHidden));
    els.toggleCardIcon.textContent = isHidden ? '🪪' : '👁️';
    els.toggleCardLabel.textContent = isHidden ? 'Show Card' : 'Hide Card';
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function saveWishText() {
    const text = els.wishInput.value.trim();
    if (text) {
      els.wishDisplay.textContent = text;
      els.celebrationWish.textContent = text;
      localStorage.setItem('ny_custom_wish', text);
      fetch('save-wish.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wish: text }),
      }).catch(() => {
        // Static hosts (Vercel / file://) keep using localStorage
      });
    }
    els.wishModal.classList.add('hidden');
    return text;
  }

  // Event Listeners
  els.themeBtn.addEventListener('click', cycleTheme);
  els.soundBtn.addEventListener('click', toggleSound);
  els.fullscreenBtn.addEventListener('click', toggleFullscreen);
  els.topLaunchBtn.addEventListener('click', () => window.fireworksEngine.launchVolley(6, true));
  els.toggleCardBtn.addEventListener('click', toggleCardVisibility);

  document.addEventListener('fullscreenchange', () => {
    els.fullscreenBtn.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
  });

  els.volleyBtn.addEventListener('click', () => window.fireworksEngine.launchVolley(6, true));
  els.finaleBtn.addEventListener('click', () => window.fireworksEngine.launchVolley(9, true));

  els.previewBtn.addEventListener('click', () => {
    isPreviewingMidnight = true;
    let sec = 5;
    showFinalCountdown(sec);
    previewTimer = setInterval(() => {
      sec -= 1;
      if (sec >= 1) {
        showFinalCountdown(sec);
      } else {
        clearInterval(previewTimer);
        previewTimer = null;
        showCelebration();
      }
    }, 1000);
  });

  els.backToCountdownBtn.addEventListener('click', showCountdown);

  const savedWish = localStorage.getItem('ny_custom_wish');
  if (savedWish) {
    els.wishDisplay.textContent = savedWish;
    els.celebrationWish.textContent = savedWish;
  }
  fetch(`wish.json?t=${Date.now()}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && typeof data.wish === 'string' && data.wish.trim()) {
        els.wishDisplay.textContent = data.wish.trim();
        els.celebrationWish.textContent = data.wish.trim();
      }
    })
    .catch(() => {
      // Fallback to localStorage / HTML text when opened directly via file://
    });

  els.editWishBtn.addEventListener('click', () => {
    els.wishInput.value = els.wishDisplay.textContent.trim();
    els.wishModal.classList.remove('hidden');
    els.wishInput.focus();
  });

  els.cancelWishBtn.addEventListener('click', () => els.wishModal.classList.add('hidden'));
  els.saveWishBtn.addEventListener('click', saveWishText);

  els.releaseLanternBtn.addEventListener('click', () => {
    const text = saveWishText();
    window.fireworksEngine.releaseWishLantern(text || els.wishDisplay.textContent.trim());
  });

  els.wishInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') els.releaseLanternBtn.click();
    if (e.key === 'Escape') els.cancelWishBtn.click();
  });

  window.addEventListener('keydown', (e) => {
    if (!els.wishModal.classList.contains('hidden')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      window.fireworksEngine.launchVolley(5);
    } else if (e.key.toLowerCase() === 'h') {
      toggleCardVisibility();
    } else if (e.key.toLowerCase() === 'f') {
      toggleFullscreen();
    } else if (e.key.toLowerCase() === 'm') {
      toggleSound();
    } else if (e.key.toLowerCase() === 't') {
      cycleTheme();
    }
  });

  createStars();
  createCityWindows();
  updateClock();
  setInterval(updateClock, 250);
})();
