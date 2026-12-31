/**
 * Interactive Physics-Based Fireworks, Sky Lanterns, Shooting Stars,
 * Shaped Bursts ("2027", Heart, Spiral) & Water Reflections
 */
(() => {
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  const WATER_HEIGHT = 36;

  const rockets = [];
  const particles = [];
  const confetti = [];
  const lanterns = [];
  const shootingStars = [];
  let flashAlpha = 0;

  let autoLaunch = true;
  let celebrationMode = false;
  let selectedShape = 'random';
  let lastAutoTime = 0;
  let lastLanternTime = 0;
  let lastStarTime = 0;

  const PALETTES = {
    'midnight-gold': ['#ffd36e', '#ffae34', '#fff3c4', '#ff7b54', '#ffffff'],
    'aurora-neon': ['#5efce8', '#38bdf8', '#a78bfa', '#34d399', '#f472b6'],
    'rose-champagne': ['#ffb6d5', '#ff75b5', '#ffd89b', '#f9a8d4', '#ffffff'],
  };

  function getPalette() {
    const theme = document.documentElement.getAttribute('data-theme') || 'midnight-gold';
    return PALETTES[theme] || PALETTES['midnight-gold'];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- Shooting Stars ---------- */
  class ShootingStar {
    constructor() {
      this.x = width * (0.1 + Math.random() * 0.65);
      this.y = height * (0.04 + Math.random() * 0.22);
      const speed = 11 + Math.random() * 6;
      const angle = Math.PI * (0.14 + Math.random() * 0.12);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.length = 70 + Math.random() * 60;
      this.alpha = 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= 0.022;
    }

    draw() {
      if (this.alpha <= 0) return;
      const tailX = this.x - this.vx * (this.length / 14);
      const tailY = this.y - this.vy * (this.length / 14);
      const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------- Floating Sky Lanterns ---------- */
  class SkyLantern {
    constructor(options = {}) {
      this.isWish = Boolean(options.wishText);
      this.wishText = options.wishText || '';
      this.x = options.x ?? width * (0.08 + Math.random() * 0.84);
      this.y = options.y ?? height - WATER_HEIGHT - 10;
      this.vy = this.isWish ? -(0.65 + Math.random() * 0.2) : -(0.35 + Math.random() * 0.35);
      this.swayPhase = Math.random() * Math.PI * 2;
      this.swaySpeed = 0.015 + Math.random() * 0.015;
      this.scale = this.isWish ? 1.35 : 0.55 + Math.random() * 0.45;
      this.alpha = 0;
      this.maxAlpha = this.isWish ? 0.96 : 0.65 + Math.random() * 0.25;
      this.exploded = false;
    }

    update() {
      this.swayPhase += this.swaySpeed;
      this.x += Math.sin(this.swayPhase) * 0.35;
      this.y += this.vy;
      if (this.alpha < this.maxAlpha) {
        this.alpha = Math.min(this.maxAlpha, this.alpha + 0.015);
      }
      if (this.isWish && this.y < height * 0.22 && !this.exploded) {
        this.exploded = true;
        createBurst(this.x, this.y, '#ffd36e', 'heart');
      }
    }

    draw() {
      const w = 14 * this.scale;
      const h = 19 * this.scale;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalAlpha = this.alpha;

      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 2.4);
      glow.addColorStop(0, this.isWish ? 'rgba(255, 220, 120, 0.55)' : 'rgba(255, 175, 80, 0.32)');
      glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, w * 2.4, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      bodyGrad.addColorStop(0, '#ff8c42');
      bodyGrad.addColorStop(0.55, '#ffbe5c');
      bodyGrad.addColorStop(1, '#fff3c4');
      ctx.fillStyle = bodyGrad;

      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -h / 2);
      ctx.quadraticCurveTo(0, -h * 0.62, w * 0.42, -h / 2);
      ctx.lineTo(w * 0.3, h / 2);
      ctx.lineTo(-w * 0.3, h / 2);
      ctx.closePath();
      ctx.fill();

      if (this.isWish && this.wishText) {
        ctx.font = '500 12px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255, 244, 214, 0.92)';
        const label = this.wishText.length > 36 ? `${this.wishText.slice(0, 35)}…` : this.wishText;
        ctx.fillText(label, 0, h + 14);
      }

      ctx.restore();
    }
  }

  /* ---------- Fireworks ---------- */
  class Rocket {
    constructor(startX, targetX, targetY, color, forcedStyle = null) {
      this.x = startX;
      this.y = height - WATER_HEIGHT;
      this.targetX = targetX;
      this.targetY = targetY;
      this.color = color;
      this.forcedStyle = forcedStyle;

      const dx = targetX - this.x;
      const dy = targetY - this.y;
      const flightFrames = 38 + Math.random() * 14;
      this.vx = dx / flightFrames;
      this.vy = dy / flightFrames - 0.5 * 0.09 * flightFrames;
      this.gravity = 0.09;
      this.trail = [];
      this.exploded = false;
    }

    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 9) this.trail.shift();

      this.x += this.vx;
      this.y += this.vy;
      this.vy += this.gravity;

      if (this.vy >= 0 || this.y <= this.targetY) {
        this.exploded = true;
        createBurst(this.x, this.y, this.color, this.forcedStyle);
      }
    }

    draw() {
      if (this.trail.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  class Particle {
    constructor(x, y, vx, vy, color, options = {}) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.alpha = 1;
      this.decay = options.decay || 0.013 + Math.random() * 0.01;
      this.gravity = options.gravity ?? 0.055;
      this.drag = options.drag ?? 0.982;
      this.size = options.size || 2.1 + Math.random() * 1.4;
      this.twinkle = options.twinkle || false;
      this.prevX = x;
      this.prevY = y;
    }

    update() {
      this.prevX = this.x;
      this.prevY = this.y;
      this.vx *= this.drag;
      this.vy *= this.drag;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }

    draw() {
      if (this.alpha <= 0) return;
      const flicker = this.twinkle && Math.random() < 0.35 ? 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha * flicker);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.prevX, this.prevY);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  class ConfettiPiece {
    constructor() {
      const palette = getPalette();
      this.x = Math.random() * width;
      this.y = -20 - Math.random() * 120;
      this.vx = (Math.random() - 0.5) * 1.8;
      this.vy = 1.6 + Math.random() * 2.2;
      this.size = 5 + Math.random() * 5;
      this.rotation = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.14;
      this.color = palette[Math.floor(Math.random() * palette.length)];
      this.alpha = 0.9;
    }

    update() {
      this.x += this.vx + Math.sin(this.y * 0.02) * 0.5;
      this.y += this.vy;
      this.rotation += this.spin;
      if (this.y > height + 20) {
        this.y = -20;
        this.x = Math.random() * width;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size * 0.5);
      ctx.restore();
    }
  }

  function createTextBurst(x, y, text, color) {
    const off = document.createElement('canvas');
    off.width = 240;
    off.height = 90;
    const octx = off.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.font = 'bold 62px "Space Grotesk", Arial, sans-serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(text, off.width / 2, off.height / 2);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const step = 4;
    for (let py = 0; py < off.height; py += step) {
      for (let px = 0; px < off.width; px += step) {
        const idx = (py * off.width + px) * 4;
        if (img[idx + 3] > 140) {
          const dx = (px - off.width / 2) * 0.072;
          const dy = (py - off.height / 2) * 0.072;
          particles.push(
            new Particle(x, y, dx, dy, color, {
              drag: 0.96,
              gravity: 0.018,
              decay: 0.009 + Math.random() * 0.004,
              size: 2.3,
              twinkle: true,
            })
          );
        }
      }
    }
  }

  function createBurst(x, y, baseColor, forcedStyle = null) {
    const palette = getPalette();
    const styles = ['chrysanthemum', 'willow', 'ring', 'double', 'starburst', 'heart', 'spiral'];
    const style = forcedStyle || styles[Math.floor(Math.random() * styles.length)];

    flashAlpha = Math.min(0.14, flashAlpha + 0.08);
    if (window.fireworkAudio) {
      window.fireworkAudio.playBurst(celebrationMode ? 1.15 : 0.85);
    }

    if (style === 'text2027') {
      const year = String(new Date().getFullYear() + 1);
      createTextBurst(x, y, year, baseColor);
      return;
    }

    if (style === 'heart') {
      const count = 72;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        particles.push(
          new Particle(x, y, hx * 0.23, hy * 0.23, baseColor, {
            drag: 0.975,
            gravity: 0.032,
            decay: 0.011,
            twinkle: true,
          })
        );
      }
      return;
    }

    if (style === 'spiral') {
      const count = 80;
      for (let i = 0; i < count; i++) {
        const angle = i * 0.35;
        const speed = 0.6 + (i / count) * 4.8;
        const color = i % 2 === 0 ? baseColor : palette[Math.floor(Math.random() * palette.length)];
        particles.push(
          new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color, {
            drag: 0.978,
            gravity: 0.04,
            decay: 0.012,
          })
        );
      }
      return;
    }

    const count = style === 'ring' ? 64 : 78;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
      let speed = 2.4 + Math.random() * 4.4;
      let color = Math.random() < 0.72 ? baseColor : palette[Math.floor(Math.random() * palette.length)];
      let options = {};

      if (style === 'ring') {
        speed = 4.6 + Math.random() * 0.5;
        options = { drag: 0.978, gravity: 0.035, decay: 0.015 };
      } else if (style === 'willow') {
        speed = 1.8 + Math.random() * 3.4;
        options = { drag: 0.972, gravity: 0.085, decay: 0.0085, twinkle: true };
      } else if (style === 'double') {
        speed = i % 2 === 0 ? 5.2 : 2.7;
        color = i % 2 === 0 ? baseColor : '#ffffff';
      } else if (style === 'starburst') {
        const arm = i % 5;
        speed = 2.2 + ((i % 16) / 16) * 4.2;
        const armAngle = (Math.PI * 2 * arm) / 5;
        const vx = Math.cos(armAngle) * speed + (Math.random() - 0.5) * 0.7;
        const vy = Math.sin(armAngle) * speed + (Math.random() - 0.5) * 0.7;
        particles.push(new Particle(x, y, vx, vy, color, { twinkle: true }));
        continue;
      }

      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      particles.push(new Particle(x, y, vx, vy, color, options));
    }
  }

  function launchFirework(targetX, targetY, forcedStyle = null) {
    const palette = getPalette();
    const color = palette[Math.floor(Math.random() * palette.length)];
    const tx = targetX ?? width * (0.14 + Math.random() * 0.72);
    const ty = targetY ?? height * (0.14 + Math.random() * 0.36);
    const startX = tx + (Math.random() - 0.5) * 140;

    rockets.push(new Rocket(startX, tx, ty, color, forcedStyle));
    if (window.fireworkAudio) {
      window.fireworkAudio.playLaunch();
    }
  }

  function launchVolley(count = 5, includeYearText = false) {
    for (let i = 0; i < count; i++) {
      const style = includeYearText && i === Math.floor(count / 2) ? 'text2027' : null;
      const tx = style === 'text2027' ? width * 0.5 : undefined;
      const ty = style === 'text2027' ? height * 0.24 : undefined;
      setTimeout(() => launchFirework(tx, ty, style), i * 150);
    }
  }

  function releaseWishLantern(wishText) {
    lanterns.push(new SkyLantern({ x: width * 0.5, wishText }));
  }

  function setCelebrationMode(active) {
    celebrationMode = active;
    confetti.length = 0;
    if (active) {
      for (let i = 0; i < 65; i++) {
        confetti.push(new ConfettiPiece());
      }
      launchVolley(7, true);
    }
  }

  function setAutoLaunch(enabled) {
    autoLaunch = enabled;
  }

  function setShape(shape) {
    selectedShape = shape || 'random';
  }

  function choreographShow() {
    // Wave 1: Left & Right symmetric pair
    launchFirework(width * 0.25, height * 0.26, 'willow');
    launchFirework(width * 0.75, height * 0.26, 'willow');
    // Wave 2: Spiral & Heart
    setTimeout(() => {
      launchFirework(width * 0.35, height * 0.22, 'spiral');
      launchFirework(width * 0.65, height * 0.22, 'heart');
    }, 450);
    // Wave 3: Center "2027" + side rings
    setTimeout(() => {
      launchFirework(width * 0.2, height * 0.3, 'ring');
      launchFirework(width * 0.5, height * 0.22, 'text2027');
      launchFirework(width * 0.8, height * 0.3, 'ring');
    }, 950);
  }

  function drawWaterReflections(timestamp) {
    const waterY = height - WATER_HEIGHT;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, waterY, width, WATER_HEIGHT);
    ctx.clip();

    for (let i = 0; i < particles.length; i += 3) {
      const p = particles[i];
      if (p.alpha <= 0.08 || p.y > waterY) continue;
      const distFromHorizon = waterY - p.y;
      const ry = waterY + Math.min(WATER_HEIGHT - 2, distFromHorizon * 0.085);
      const wave = Math.sin(timestamp * 0.005 + p.x * 0.05) * 4;
      ctx.globalAlpha = p.alpha * 0.28;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x + wave, ry, 5, 2);
    }
    ctx.restore();
  }

  function animate(timestamp) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'lighter';

    if (flashAlpha > 0.005) {
      ctx.fillStyle = `rgba(255, 240, 210, ${flashAlpha})`;
      ctx.fillRect(0, 0, width, height);
      flashAlpha *= 0.86;
    }

    if (timestamp - lastLanternTime > 2600 && lanterns.length < 12) {
      lastLanternTime = timestamp;
      lanterns.push(new SkyLantern());
    }

    if (timestamp - lastStarTime > 5200 && Math.random() < 0.04) {
      lastStarTime = timestamp;
      shootingStars.push(new ShootingStar());
    }

    const interval = celebrationMode ? 420 : 1350;
    if (autoLaunch && timestamp - lastAutoTime > interval) {
      lastAutoTime = timestamp;
      launchFirework();
      if (celebrationMode && Math.random() < 0.5) {
        launchFirework();
      }
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      shootingStars[i].update();
      shootingStars[i].draw();
      if (shootingStars[i].alpha <= 0) shootingStars.splice(i, 1);
    }

    ctx.globalCompositeOperation = 'source-over';
    for (let i = lanterns.length - 1; i >= 0; i--) {
      lanterns[i].update();
      lanterns[i].draw();
      if (lanterns[i].y < -60 || lanterns[i].exploded) {
        lanterns.splice(i, 1);
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].exploded) rockets.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    drawWaterReflections(timestamp);

    if (celebrationMode) {
      ctx.globalCompositeOperation = 'source-over';
      for (const piece of confetti) {
        piece.update();
        piece.draw();
      }
    }

    requestAnimationFrame(animate);
  }

  canvas.addEventListener('pointerdown', (e) => {
    const forced = selectedShape === 'random' ? null : selectedShape;
    launchFirework(e.clientX, e.clientY, forced);
  });

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(animate);

  for (let i = 0; i < 4; i++) {
    lanterns.push(new SkyLantern({ y: height * (0.45 + Math.random() * 0.35) }));
  }
  setTimeout(() => launchVolley(3, true), 500);

  window.fireworksEngine = {
    canvas,
    launchFirework,
    launchVolley,
    choreographShow,
    setShape,
    releaseWishLantern,
    setCelebrationMode,
    setAutoLaunch,
  };
})();
