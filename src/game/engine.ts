import { SoundEngine } from './sound';
import { FallingItem, FloatingText, GamePhase, HudSnapshot, Particle } from './types';

const HIGH_SCORE_KEY = 'mopsz_kondi_highscore_v1';
const LOGICAL_HEIGHT = 680;
const FLOOR_HEIGHT = 86;
const BETYAR_PHOTO_SRC = '/assets/aistudio/betyar1_958ed8f5.jpg';
const BG_PHOTO_SRC = '/assets/aistudio/hatterbetyar_f730fd26.webp';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export class PugGymEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound: SoundEngine;
  private onHudChange: (snapshot: HudSnapshot) => void;

  private logicalWidth = 960;
  private logicalHeight = LOGICAL_HEIGHT;
  private floorY = LOGICAL_HEIGHT - FLOOR_HEIGHT;

  private phase: GamePhase = 'MENU';
  private score = 0;
  private highScore = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private level = 1;
  private bounces = 0;
  private bonesCaught = 0;
  private isNewRecord = false;

  private elapsedTime = 0;
  private menuTime = 0;
  private hitstopTimer = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;

  // Pug state
  private pug = {
    x: 480,
    y: LOGICAL_HEIGHT - FLOOR_HEIGHT + 12,
    vx: 0,
    targetX: null as number | null,
    facing: 1,
    runCycle: 0,
    squashY: 1,
    squashVel: 0,
    towelSwing: 0,
    invulnTimer: 0,
    happyTimer: 0,
    dizzyTimer: 0,
  };

  // Ball state
  private ball = {
    x: 480,
    y: 170,
    vx: 95,
    vy: 0,
    radius: 21,
    rotation: 0,
    spin: 2.2,
    squash: 1,
    serveTimer: 0,
    headCooldown: 0,
  };

  private items: FallingItem[] = [];
  private nextItemId = 1;
  private boneSpawnTimer = 3.2;
  private dumbbellSpawnTimer = 5.0;

  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Input state
  private heldKeys = { left: false, right: false };
  private pointerActive = false;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private resizeObserver: ResizeObserver | null = null;
  private betyarImg: HTMLImageElement;
  private bgImg: HTMLImageElement;
  private lastPublishedScore = -1;
  private lastPublishedLives = -1;
  private lastPublishedLevel = -1;
  private lastPublishedPhase: GamePhase | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    sound: SoundEngine,
    onHudChange: (snapshot: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context not available');
    }
    this.ctx = context;
    this.sound = sound;
    this.onHudChange = onHudChange;

    this.betyarImg = new Image();
    this.betyarImg.src = BETYAR_PHOTO_SRC;
    this.bgImg = new Image();
    this.bgImg.src = BG_PHOTO_SRC;

    try {
      const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
      this.highScore = Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      this.highScore = 0;
    }

    this.handleResize();
    this.resetEntities();
    this.attachEvents();
    this.publishHud(true);

    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  public startNewGame(): void {
    this.sound.unlock();
    this.sound.playTick();
    this.score = 0;
    this.lives = this.maxLives;
    this.level = 1;
    this.bounces = 0;
    this.bonesCaught = 0;
    this.isNewRecord = false;
    this.elapsedTime = 0;
    this.hitstopTimer = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.resetEntities();
    this.phase = 'PLAYING';
    this.publishHud(true);
  }

  public togglePause(): void {
    if (this.phase === 'PLAYING') {
      this.phase = 'PAUSED';
      this.heldKeys.left = false;
      this.heldKeys.right = false;
      this.pointerActive = false;
      this.publishHud(true);
    } else if (this.phase === 'PAUSED') {
      this.phase = 'PLAYING';
      this.lastTimestamp = performance.now();
      this.publishHud(true);
    }
  }

  public returnToMenu(): void {
    this.heldKeys.left = false;
    this.heldKeys.right = false;
    this.pointerActive = false;
    this.resetEntities();
    this.phase = 'MENU';
    this.publishHud(true);
  }

  public getPhase(): GamePhase {
    return this.phase;
  }

  private resetEntities(): void {
    this.pug.x = this.logicalWidth * 0.5;
    this.pug.y = this.floorY + 12;
    this.pug.vx = 0;
    this.pug.targetX = null;
    this.pug.facing = 1;
    this.pug.runCycle = 0;
    this.pug.squashY = 1;
    this.pug.squashVel = 0;
    this.pug.towelSwing = 0;
    this.pug.invulnTimer = 0;
    this.pug.happyTimer = 0;
    this.pug.dizzyTimer = 0;

    this.spawnBall(true);
    this.items = [];
    this.particles = [];
    this.floatingTexts = [];
    this.boneSpawnTimer = 2.6;
    this.dumbbellSpawnTimer = 10.0;
  }

  private spawnBall(gentleFirst: boolean): void {
    const dir = Math.random() < 0.5 ? -1 : 1;
    this.ball.x = this.logicalWidth * 0.5 + (Math.random() - 0.5) * Math.min(80, this.logicalWidth * 0.14);
    this.ball.y = 115;
    this.ball.vx = dir * (gentleFirst ? 30 : 45);
    this.ball.vy = -35;
    this.ball.rotation = 0;
    this.ball.spin = dir * 1.2;
    this.ball.squash = 1;
    this.ball.serveTimer = gentleFirst ? 0.9 : 1.35;
    this.ball.headCooldown = 0;
  }

  private attachEvents(): void {
    const parent = this.canvas.parentElement;
    if (parent && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(parent);
    }
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    if (width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);

    const prevWidth = this.logicalWidth;
    this.logicalHeight = LOGICAL_HEIGHT;
    this.logicalWidth = clamp(Math.round(LOGICAL_HEIGHT * (width / height)), 320, 1320);
    this.floorY = LOGICAL_HEIGHT - FLOOR_HEIGHT;

    if (prevWidth > 0 && prevWidth !== this.logicalWidth) {
      const ratio = this.logicalWidth / prevWidth;
      this.pug.x = clamp(this.pug.x * ratio, 52, this.logicalWidth - 52);
      this.ball.x = clamp(this.ball.x * ratio, this.ball.radius, this.logicalWidth - this.ball.radius);
      this.pug.y = this.floorY + 12;
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.heldKeys.left = true;
      this.pug.targetX = null;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.heldKeys.right = true;
      this.pug.targetX = null;
    } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (this.phase === 'PLAYING' || this.phase === 'PAUSED') {
        e.preventDefault();
        this.togglePause();
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (this.phase === 'MENU' || this.phase === 'GAME_OVER') {
        e.preventDefault();
        this.startNewGame();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.heldKeys.left = false;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.heldKeys.right = false;
    }
  };

  private onWindowBlur = (): void => {
    this.heldKeys.left = false;
    this.heldKeys.right = false;
    this.pointerActive = false;
  };

  private mapPointerToLogicalX(clientX: number): number {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0) return this.logicalWidth * 0.5;
    const normX = (clientX - rect.left) / rect.width;
    return clamp(normX * this.logicalWidth, 48, this.logicalWidth - 48);
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.sound.unlock();
    if (this.phase !== 'PLAYING') return;
    this.pointerActive = true;
    this.pug.targetX = this.mapPointerToLogicalX(e.clientX);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    if (e.pointerType === 'mouse' || this.pointerActive) {
      this.pug.targetX = this.mapPointerToLogicalX(e.clientX);
    }
  };

  private onPointerUp = (): void => {
    this.pointerActive = false;
  };

  private loop = (timestamp: number): void => {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private getSpeedMultiplier(): number {
    return clamp(1 + (this.level - 1) * 0.04, 1, 1.24);
  }

  private update(dt: number): void {
    if (this.phase === 'MENU') {
      this.menuTime += dt;
      // Playful idle warm-up bounce on title screen
      this.pug.x = this.logicalWidth * 0.5 + Math.sin(this.menuTime * 1.3) * Math.min(90, this.logicalWidth * 0.18);
      this.pug.vx = Math.cos(this.menuTime * 1.3) * 110;
      this.pug.facing = this.pug.vx >= 0 ? 1 : -1;
      this.pug.runCycle += dt * 7;
      this.pug.towelSwing += (clamp(-this.pug.vx * 0.04, -14, 14) - this.pug.towelSwing) * Math.min(1, dt * 10);

      const bounceWave = Math.abs(Math.sin(this.menuTime * 3.1));
      this.ball.x = this.pug.x + Math.sin(this.menuTime * 2.2) * 8;
      this.ball.y = this.pug.y - 108 - bounceWave * 145;
      this.ball.rotation += dt * 2.6;
      this.pug.squashY = bounceWave < 0.12 ? 0.84 : 1 + (1 - this.pug.squashY) * 0.1;
      return;
    }

    if (this.phase !== 'PLAYING') {
      return;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.elapsedTime += dt;

    // Very gentle, kid-friendly difficulty ramp
    const targetLevel = 1 + Math.floor(Math.min(this.elapsedTime / 30, 3) + Math.floor(this.score / 240));
    const clampedLevel = clamp(targetLevel, 1, 5);
    if (clampedLevel > this.level) {
      this.level = clampedLevel;
      this.sound.playLevelUp();
      this.addFloatingText(
        this.logicalWidth * 0.5,
        150,
        `SZUPER! ${this.level}. szint`,
        '#F97316',
        1.25
      );
    }

    const speedMult = this.getSpeedMultiplier();

    // Update pug timers
    if (this.pug.invulnTimer > 0) this.pug.invulnTimer = Math.max(0, this.pug.invulnTimer - dt);
    if (this.pug.happyTimer > 0) this.pug.happyTimer = Math.max(0, this.pug.happyTimer - dt);
    if (this.pug.dizzyTimer > 0) this.pug.dizzyTimer = Math.max(0, this.pug.dizzyTimer - dt);

    // Pug horizontal movement (keyboard takes priority when pressed, else smooth pointer tracking)
    const maxKeySpeed = Math.max(540, this.logicalWidth * 0.78) * (1 + (speedMult - 1) * 0.35);
    const keyDir = (this.heldKeys.right ? 1 : 0) - (this.heldKeys.left ? 1 : 0);

    if (keyDir !== 0) {
      const accel = maxKeySpeed * 9.5;
      this.pug.vx += keyDir * accel * dt;
      this.pug.vx = clamp(this.pug.vx, -maxKeySpeed, maxKeySpeed);
    } else if (this.pug.targetX !== null) {
      const diff = this.pug.targetX - this.pug.x;
      const maxFollowSpeed = Math.max(820, this.logicalWidth * 1.35);
      const desiredVx = clamp(diff * 15, -maxFollowSpeed, maxFollowSpeed);
      this.pug.vx += (desiredVx - this.pug.vx) * Math.min(1, dt * 18);
      if (Math.abs(diff) < 2) {
        this.pug.vx *= 0.6;
      }
    } else {
      this.pug.vx *= Math.pow(0.001, dt);
      if (Math.abs(this.pug.vx) < 8) this.pug.vx = 0;
    }

    this.pug.x += this.pug.vx * dt;
    const minX = 48;
    const maxX = this.logicalWidth - 48;
    if (this.pug.x < minX) {
      this.pug.x = minX;
      this.pug.vx = 0;
    } else if (this.pug.x > maxX) {
      this.pug.x = maxX;
      this.pug.vx = 0;
    }

    if (Math.abs(this.pug.vx) > 25) {
      this.pug.facing = this.pug.vx > 0 ? 1 : -1;
      this.pug.runCycle += dt * (Math.abs(this.pug.vx) * 0.032);
    } else {
      this.pug.runCycle *= 0.9;
    }

    // Towel flutter & squash-stretch spring
    const targetSwing = clamp(-this.pug.vx * 0.035, -18, 18);
    this.pug.towelSwing += (targetSwing - this.pug.towelSwing) * Math.min(1, dt * 12);

    const springForce = (1 - this.pug.squashY) * 140;
    this.pug.squashVel = (this.pug.squashVel + springForce * dt) * Math.pow(0.04, dt);
    this.pug.squashY = clamp(this.pug.squashY + this.pug.squashVel * dt, 0.72, 1.18);

    // Ball physics
    if (this.ball.headCooldown > 0) {
      this.ball.headCooldown = Math.max(0, this.ball.headCooldown - dt);
    }
    this.ball.squash += (1 - this.ball.squash) * Math.min(1, dt * 12);

    if (this.ball.serveTimer > 0) {
      this.ball.serveTimer = Math.max(0, this.ball.serveTimer - dt);
      this.ball.rotation += dt * 1.1;
    } else {
      const gravity = 380 * speedMult;
      this.ball.vy += gravity * dt;
      this.ball.x += this.ball.vx * dt;
      this.ball.y += this.ball.vy * dt;
      this.ball.rotation += this.ball.spin * dt;

      // Side walls
      if (this.ball.x - this.ball.radius < 12) {
        this.ball.x = 12 + this.ball.radius;
        this.ball.vx = Math.abs(this.ball.vx) * 0.96;
        this.ball.spin = Math.abs(this.ball.spin);
        this.ball.squash = 0.85;
        this.sound.playWallHit();
        this.spawnBurst(this.ball.x - this.ball.radius, this.ball.y, '#CBD5E1', 5, 'circle');
      } else if (this.ball.x + this.ball.radius > this.logicalWidth - 12) {
        this.ball.x = this.logicalWidth - 12 - this.ball.radius;
        this.ball.vx = -Math.abs(this.ball.vx) * 0.96;
        this.ball.spin = -Math.abs(this.ball.spin);
        this.ball.squash = 0.85;
        this.sound.playWallHit();
        this.spawnBurst(this.ball.x + this.ball.radius, this.ball.y, '#CBD5E1', 5, 'circle');
      }

      // Soft ceiling bounce
      if (this.ball.y - this.ball.radius < 18) {
        this.ball.y = 18 + this.ball.radius;
        this.ball.vy = Math.abs(this.ball.vy) * 0.75;
        this.sound.playWallHit();
      }

      // Generous head bounce collision for kids
      const headTopY = this.pug.y - 92;
      const headHalfWidth = 52;
      if (
        this.ball.headCooldown <= 0 &&
        this.ball.vy > 0 &&
        this.ball.y + this.ball.radius >= headTopY &&
        this.ball.y - this.ball.radius <= this.pug.y - 42 &&
        Math.abs(this.ball.x - this.pug.x) <= headHalfWidth + this.ball.radius * 0.7
      ) {
        this.ball.y = headTopY - this.ball.radius;
        this.ball.headCooldown = 0.14;

        const hitOffset = clamp(
          (this.ball.x - this.pug.x) / (headHalfWidth + this.ball.radius * 0.5),
          -1,
          1
        );
        const isCenter = Math.abs(hitOffset) < 0.28;
        const angle = hitOffset * 0.52; // super gentle sideways angle
        const bounceSpeed = (505 + (speedMult - 1) * 55) * (isCenter ? 1.04 : 1);

        this.ball.vx = clamp(Math.sin(angle) * bounceSpeed + this.pug.vx * 0.08, -240, 240);
        this.ball.vy = -Math.cos(angle) * bounceSpeed;
        this.ball.spin = clamp(this.ball.vx * 0.013, -5, 5);
        this.ball.squash = 0.76;

        this.pug.squashY = 0.77;
        this.pug.squashVel = 0;

        this.bounces += 1;
        const gained = isCenter ? 15 : 10;
        this.addScore(gained);

        this.sound.playBounce(isCenter);
        this.spawnBurst(
          this.ball.x,
          headTopY,
          isCenter ? '#FACC15' : '#F97316',
          isCenter ? 11 : 7,
          isCenter ? 'star' : 'circle'
        );
        this.addFloatingText(
          this.ball.x,
          headTopY - 14,
          isCenter ? `TELITALÁLAT +${gained}` : `+${gained}`,
          isCenter ? '#D97706' : '#EA580C',
          isCenter ? 1.15 : 1
        );
      }

      // Ball hits floor
      if (this.ball.y + this.ball.radius >= this.floorY + 6) {
        this.handleLifeLoss('Lecsúszott a labda!', this.ball.x, this.floorY);
        if (this.phase === 'PLAYING') {
          this.spawnBall(false);
        }
      }
    }

    // Spawn falling items (lots of fun bones, very few dumbbells!)
    this.boneSpawnTimer -= dt;
    if (this.boneSpawnTimer <= 0) {
      this.spawnFallingItem('bone');
      this.boneSpawnTimer = Math.max(2.3, 4.0 - (speedMult - 1) * 1.2) + Math.random() * 1.4;
    }

    if (this.elapsedTime >= 12.0 || this.score >= 50) {
      this.dumbbellSpawnTimer -= dt;
      if (this.dumbbellSpawnTimer <= 0) {
        const hasDumbbell = this.items.some((item) => item.kind === 'dumbbell');
        if (!hasDumbbell) {
          this.spawnFallingItem('dumbbell');
        }
        this.dumbbellSpawnTimer = Math.max(5.5, 9.5 - (speedMult - 1) * 3.0) + Math.random() * 3.5;
      }
    }

    // Update falling items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (item.telegraphTimer > 0) {
        item.telegraphTimer = Math.max(0, item.telegraphTimer - dt);
        continue;
      }

      item.y += item.vy * dt;
      item.rotation += item.rotSpeed * dt;
      item.swayPhase += dt * 4;
      if (item.kind === 'bone') {
        item.x += Math.sin(item.swayPhase) * 28 * dt;
      }

      // Check pug catch/hit box
      const hitPug =
        Math.abs(item.x - this.pug.x) <= (item.kind === 'bone' ? 46 : 36) &&
        item.y >= this.pug.y - 94 &&
        item.y <= this.pug.y + 8;

      if (hitPug) {
        if (item.kind === 'bone') {
          this.bonesCaught += 1;
          const bonus = 25;
          this.addScore(bonus);
          this.pug.happyTimer = 0.75;
          this.pug.squashY = 1.12;
          this.sound.playBone();
          this.spawnBurst(item.x, item.y, '#10B981', 12, 'star');
          this.addFloatingText(item.x, item.y - 16, `+${bonus} CSONT!`, '#059669', 1.15);
          this.items.splice(i, 1);
          continue;
        } else {
          if (this.pug.invulnTimer <= 0) {
            this.pug.invulnTimer = 1.25;
            this.pug.dizzyTimer = 1.1;
            this.pug.squashY = 0.74;
            this.handleLifeLoss('Súlyzó találat!', item.x, item.y);
          }
          this.items.splice(i, 1);
          continue;
        }
      }

      // Floor cleanup
      if (item.y >= this.floorY + 8) {
        if (item.kind === 'dumbbell') {
          this.spawnBurst(item.x, this.floorY, '#94A3B8', 6, 'circle');
        }
        this.items.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }

    this.publishHud(false);
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.isNewRecord = true;
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
      } catch {
        // Ignore storage failures
      }
    }
  }

  private handleLifeLoss(reason: string, fxX: number, fxY: number): void {
    this.lives = Math.max(0, this.lives - 1);
    this.hitstopTimer = 0.055;
    this.shakeTime = 0.28;
    this.shakeIntensity = 9;
    this.sound.playHurt();
    this.spawnBurst(fxX, fxY, '#EF4444', 12, 'circle');
    this.addFloatingText(fxX, Math.min(fxY - 24, this.floorY - 40), `-1 ÉLET · ${reason}`, '#DC2626', 1.1);

    if (this.lives <= 0) {
      this.phase = 'GAME_OVER';
      this.heldKeys.left = false;
      this.heldKeys.right = false;
      this.pointerActive = false;
      this.sound.playGameOver();
    }
    this.publishHud(true);
  }

  private spawnFallingItem(kind: 'bone' | 'dumbbell'): void {
    const speedMult = this.getSpeedMultiplier();
    const margin = 48;
    const x = margin + Math.random() * Math.max(40, this.logicalWidth - margin * 2);
    const baseVy = kind === 'bone' ? 115 : 125;
    this.items.push({
      id: this.nextItemId++,
      kind,
      x,
      y: 36,
      vy: (baseVy + Math.random() * 25) * (1 + (speedMult - 1) * 0.45),
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (kind === 'bone' ? 1.4 : 1.7),
      telegraphTimer: kind === 'dumbbell' ? 1.25 : 0.45,
      swayPhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number, shape: 'circle' | 'star' | 'sweat'): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 90 + Math.random() * 190;
      const maxLife = 0.35 + Math.random() * 0.25;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        radius: 3 + Math.random() * 4,
        color,
        life: maxLife,
        maxLife,
        shape,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    const clampedX = clamp(x, 85, this.logicalWidth - 85);
    this.floatingTexts.push({
      x: clampedX,
      y,
      vy: -54,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private publishHud(force: boolean): void {
    if (
      !force &&
      this.score === this.lastPublishedScore &&
      this.lives === this.lastPublishedLives &&
      this.level === this.lastPublishedLevel &&
      this.phase === this.lastPublishedPhase
    ) {
      return;
    }
    this.lastPublishedScore = this.score;
    this.lastPublishedLives = this.lives;
    this.lastPublishedLevel = this.level;
    this.lastPublishedPhase = this.phase;

    this.onHudChange({
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      maxLives: this.maxLives,
      level: this.level,
      bounces: this.bounces,
      bonesCaught: this.bonesCaught,
      isNewRecord: this.isNewRecord,
    });
  }

  // ==================== RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const scaleX = this.canvas.width / this.logicalWidth;
    const scaleY = this.canvas.height / this.logicalHeight;

    ctx.save();
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    if (this.shakeTime > 0) {
      const mag = this.shakeIntensity * (this.shakeTime / 0.28);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this.drawGymBackground(ctx);
    this.drawShadows(ctx);
    this.drawItems(ctx);
    this.drawPug(ctx);
    this.drawBall(ctx);
    this.drawParticles(ctx);
    this.drawFloatingTexts(ctx);

    ctx.restore();
  }

  private drawGymBackground(ctx: CanvasRenderingContext2D): void {
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const fy = this.floorY;

    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const scale = Math.max(w / iw, fy / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) * 0.5;
      const dy = (fy - dh) * 0.5;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, fy);
      ctx.clip();
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      // Subtle veil so foreground ball, bones, and Betyár pop clearly
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(0, 0, w, fy);
      ctx.restore();
    } else {
      // Fallback gradient while background image loads
      const wallGrad = ctx.createLinearGradient(0, 0, 0, fy);
      wallGrad.addColorStop(0, '#EAF4FF');
      wallGrad.addColorStop(0.55, '#FFF8EE');
      wallGrad.addColorStop(1, '#F6EAD7');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, w, fy);
    }

    // Polished wooden gym floor
    const floorGrad = ctx.createLinearGradient(0, fy, 0, h);
    floorGrad.addColorStop(0, '#E3A869');
    floorGrad.addColorStop(1, '#C68244');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, fy, w, h - fy);

    // Floor plank seams
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, fy + 26);
    ctx.lineTo(w, fy + 26);
    ctx.moveTo(0, fy + 56);
    ctx.lineTo(w, fy + 56);
    for (let x = 20; x < w; x += 110) {
      ctx.moveTo(x, fy);
      ctx.lineTo(x - 16, fy + 26);
      ctx.moveTo(x + 48, fy + 26);
      ctx.lineTo(x + 32, fy + 56);
      ctx.moveTo(x + 10, fy + 56);
      ctx.lineTo(x - 6, h);
    }
    ctx.stroke();

    // Top floor border outline
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(w, fy);
    ctx.stroke();
  }

  private drawPoster(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    pw: number,
    ph: number,
    bg: string,
    label: string
  ): void {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    this.roundRect(ctx, x, y, pw, ph, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bg;
    this.roundRect(ctx, x + 7, y + 7, pw - 14, ph - 14, 4);
    ctx.fill();

    // Little dumbbell icon on poster
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + pw * 0.3, y + 40, pw * 0.4, 5);
    ctx.fillRect(x + pw * 0.24, y + 33, 8, 19);
    ctx.fillRect(x + pw * 0.68, y + 33, 8, 19);

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 11px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + pw * 0.5, y + ph - 20);
    ctx.restore();
  }

  private drawSideGymProp(ctx: CanvasRenderingContext2D, x: number, fy: number): void {
    ctx.save();
    ctx.fillStyle = '#64748B';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    // Small kettlebell / mat stand
    ctx.fillRect(x, fy - 42, 40, 42);
    ctx.strokeRect(x, fy - 42, 40, 42);
    ctx.fillStyle = '#14B8A6';
    ctx.beginPath();
    ctx.arc(x + 20, fy - 52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawShadows(ctx: CanvasRenderingContext2D): void {
    const fy = this.floorY + 12;

    // Pug shadow
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.22)';
    ctx.beginPath();
    ctx.ellipse(this.pug.x, fy + 4, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball shadow (scales smoothly with height)
    const dist = Math.max(0, this.floorY - this.ball.y);
    const scale = clamp(1 - dist / 520, 0.32, 1);
    ctx.fillStyle = `rgba(30, 41, 59, ${0.26 * scale})`;
    ctx.beginPath();
    ctx.ellipse(this.ball.x, fy + 2, this.ball.radius * 1.15 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPug(ctx: CanvasRenderingContext2D): void {
    const p = this.pug;
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) {
      // Blink during invulnerability
      ctx.save();
      ctx.globalAlpha = 0.45;
      this.drawPugGraphic(ctx);
      ctx.restore();
      return;
    }
    this.drawPugGraphic(ctx);
  }

  private drawPugGraphic(ctx: CanvasRenderingContext2D): void {
    const p = this.pug;
    const outline = '#1E293B';
    const furLight = '#F2D2A9';
    const furMid = '#DFB27D';
    const muzzleColor = '#3F2E26';

    ctx.save();
    ctx.translate(p.x, p.y);
    const scaleX = 1 + (1 - p.squashY) * 0.55;
    ctx.scale(scaleX, p.squashY);

    // Subtle body lean when running
    const lean = clamp(p.vx * 0.00028, -0.14, 0.14);
    ctx.rotate(lean);

    // Curly tail behind body
    ctx.save();
    ctx.translate(-p.facing * 28, -28);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.fillStyle = furMid;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 1.65);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Little animated legs
    const stepL = Math.sin(p.runCycle) * 7;
    const stepR = -Math.sin(p.runCycle) * 7;
    this.drawPaw(ctx, -18 + stepL * 0.4, -6 + Math.min(0, stepL), furMid, outline);
    this.drawPaw(ctx, 18 + stepR * 0.4, -6 + Math.min(0, stepR), furMid, outline);

    // Chubby torso wearing Betyár's signature green knitted sweater/tank top
    ctx.fillStyle = '#15803D';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -31, 31, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle knitted rib lines on green sweater
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.6;
    for (let kx = -18; kx <= 18; kx += 9) {
      ctx.beginPath();
      ctx.moveTo(kx, -48);
      ctx.lineTo(kx, -10);
      ctx.stroke();
    }

    // Sweater neckline trim + BETYÁR lettering
    ctx.strokeStyle = '#ECFDF5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -52, 16, 0.25, Math.PI - 0.25);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10.5px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BETYÁR', 0, -24);
    ctx.font = '700 8.5px "Fredoka", sans-serif';
    ctx.fillStyle = '#BBF7D0';
    ctx.fillText('GYM', 0, -14);

    // Cute gym towel draped around neck with fluttering tails!
    ctx.save();
    ctx.translate(0, -49);
    // Left fluttering towel tail
    ctx.save();
    ctx.translate(-14, 4);
    ctx.rotate((p.towelSwing * Math.PI) / 180);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    this.roundRect(ctx, -8, 0, 14, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F97316';
    ctx.fillRect(-6, 15, 10, 4);
    ctx.restore();

    // Right fluttering towel tail
    ctx.save();
    ctx.translate(14, 4);
    ctx.rotate((p.towelSwing * 1.1 * Math.PI) / 180);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    this.roundRect(ctx, -6, 0, 14, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F97316';
    ctx.fillRect(-4, 13, 10, 4);
    ctx.restore();

    // Towel collar ring
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    this.roundRect(ctx, -23, -5, 46, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Betyár's Head (broad flat-topped bounce surface with real photo portrait!)
    ctx.save();
    ctx.translate(0, -70);

    if (this.betyarImg.complete && this.betyarImg.naturalWidth > 0) {
      const iw = this.betyarImg.naturalWidth;
      const ih = this.betyarImg.naturalHeight;
      const sx = iw * 0.305;
      const sy = ih * 0.15;
      const sw = iw * 0.25;
      const sh = ih * 0.26;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 29, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(this.betyarImg, sx, sy, sw, sh, -39, -30, 78, 60);
      ctx.restore();

      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 29, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Happy extra glow/tongue sparkle when catching a bone
      if (p.happyTimer > 0) {
        ctx.fillStyle = '#FB7185';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(3, 21, 5, 7, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Fallback cartoon pug head if image is still loading
      const earBounce = Math.sin(p.runCycle * 1.2) * 0.08;
      ctx.fillStyle = muzzleColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;

      ctx.save();
      ctx.translate(-29, -12);
      ctx.rotate(-0.35 + earBounce);
      ctx.beginPath();
      ctx.ellipse(0, 10, 10, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(29, -12);
      ctx.rotate(0.35 - earBounce);
      ctx.beginPath();
      ctx.ellipse(0, 10, 10, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = furLight;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 27, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = muzzleColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 10, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(0, 5, 6.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const dx = this.ball.x - p.x;
      const dy = this.ball.y - (p.y - 70);
      const angleToBall = Math.atan2(dy, dx);
      this.drawEye(ctx, -17, -2, Math.cos(angleToBall) * 2.6, Math.sin(angleToBall) * 2.6, p.dizzyTimer > 0);
      this.drawEye(ctx, 17, -2, Math.cos(angleToBall) * 2.6, Math.sin(angleToBall) * 2.6, p.dizzyTimer > 0);
    }

    // Dizzy stars when hit by dumbbell
    if (p.dizzyTimer > 0) {
      for (let i = 0; i < 3; i++) {
        const a = p.dizzyTimer * 8 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 32;
        const sy = -36 + Math.sin(a) * 8;
        this.drawTinyStar(ctx, sx, sy, 6, '#FACC15', outline);
      }
    }

    ctx.restore();
    ctx.restore();
  }

  private drawPaw(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    fill: string,
    outline: string
  ): void {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny sweatband on ankle/wrist!
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(x - 7, y - 9, 14, 5);
    ctx.strokeRect(x - 7, y - 9, 14, 5);
    ctx.restore();
  }

  private drawEye(
    ctx: CanvasRenderingContext2D,
    ex: number,
    ey: number,
    lookX: number,
    lookY: number,
    dizzy: boolean
  ): void {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (dizzy) {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3.5, -3.5);
      ctx.lineTo(3.5, 3.5);
      ctx.moveTo(3.5, -3.5);
      ctx.lineTo(-3.5, 3.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(lookX, lookY, 4.3, 0, Math.PI * 2);
      ctx.fill();

      // Specular sparkle
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(lookX - 1.5, lookY - 1.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBall(ctx: CanvasRenderingContext2D): void {
    const b = this.ball;
    ctx.save();
    ctx.translate(b.x, b.y);

    // Dotted drop guide while serving
    if (b.serveTimer > 0 && this.phase === 'PLAYING') {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, b.radius + 6);
      ctx.lineTo(0, 120);
      ctx.stroke();
      ctx.restore();
    }

    const sx = 1 + (1 - b.squash) * 0.4;
    ctx.scale(sx, b.squash);
    ctx.rotate(b.rotation);

    // Colorful cartoon volleyball/gym ball
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.fill();

    // Colored curved panels clipped inside ball
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, b.radius - 1, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(-b.radius * 0.72, 0, b.radius * 0.95, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(b.radius * 0.72, 0, b.radius * 0.95, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-b.radius * 0.72, 0, b.radius * 0.95, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.radius * 0.72, 0, b.radius * 0.95, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();

    // Outer crisp outline
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Highlight arc
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, b.radius - 6, -Math.PI * 0.78, -Math.PI * 0.42);
    ctx.stroke();

    ctx.restore();
  }

  private drawItems(ctx: CanvasRenderingContext2D): void {
    for (const item of this.items) {
      if (item.telegraphTimer > 0) {
        // Fair warning telegraph at top edge
        ctx.save();
        const pulse = 1 + Math.sin(item.telegraphTimer * 26) * 0.14;
        ctx.translate(item.x, 38);
        ctx.scale(pulse, pulse);

        ctx.fillStyle = item.kind === 'dumbbell' ? '#EF4444' : '#10B981';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 16px "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.kind === 'dumbbell' ? '!' : '+', 0, 1);

        // Down arrow
        ctx.fillStyle = item.kind === 'dumbbell' ? '#EF4444' : '#10B981';
        ctx.beginPath();
        ctx.moveTo(-6, 18);
        ctx.lineTo(6, 18);
        ctx.lineTo(0, 26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (item.kind === 'bone') {
        this.drawBone(ctx, item.x, item.y, item.rotation);
      } else {
        this.drawDumbbell(ctx, item.x, item.y, item.rotation);
      }
    }
  }

  private drawBone(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Soft emerald glow behind bonus bone
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.8;

    ctx.beginPath();
    ctx.rect(-13, -5, 26, 10);
    ctx.fill();
    ctx.stroke();

    const knobs = [
      [-14, -5],
      [-14, 5],
      [14, -5],
      [14, 5],
    ];
    for (const [kx, ky] of knobs) {
      ctx.beginPath();
      ctx.arc(kx, ky, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Re-fill center bar cleanly over inner circles
    ctx.fillRect(-13, -3.5, 26, 7);
    ctx.restore();
  }

  private drawDumbbell(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Subtle danger aura
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.8;

    // Metal bar
    ctx.fillStyle = '#94A3B8';
    this.roundRect(ctx, -18, -3.5, 36, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Heavy iron weight plates
    ctx.fillStyle = '#334155';
    this.roundRect(ctx, -22, -13, 9, 26, 3);
    ctx.fill();
    ctx.stroke();
    this.roundRect(ctx, 13, -13, 9, 26, 3);
    ctx.fill();
    ctx.stroke();

    // Outer small plates
    ctx.fillStyle = '#475569';
    this.roundRect(ctx, -26, -9, 5, 18, 2);
    ctx.fill();
    ctx.stroke();
    this.roundRect(ctx, 21, -9, 5, 18, 2);
    ctx.fill();
    ctx.stroke();

    // Subtle red stripe warning on plates
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-19, -7, 3, 14);
    ctx.fillRect(16, -7, 3, 14);

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.shape === 'star') {
        this.drawTinyStar(ctx, p.x, p.y, p.radius * 1.4, p.color, '#1E293B');
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D): void {
    for (const ft of this.floatingTexts) {
      const alpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);
      ctx.font = '700 18px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  private drawTinyStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    fill: string,
    stroke: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}
