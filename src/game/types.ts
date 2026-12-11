export type GamePhase = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  level: number;
  bounces: number;
  bonesCaught: number;
  isNewRecord: boolean;
}

export interface FallingItem {
  id: number;
  kind: 'bone' | 'dumbbell';
  x: number;
  y: number;
  vy: number;
  rotation: number;
  rotSpeed: number;
  telegraphTimer: number;
  swayPhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'circle' | 'star' | 'sweat';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}
