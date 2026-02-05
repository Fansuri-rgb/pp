
export interface Vector {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  pos: Vector;
  radius: number;
  speed: number;
  color: string;
}

export interface Player extends Entity {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  angle: number;
}

export interface Enemy extends Entity {
  damage: number;
  lastHitTime: number;
}

export interface Bullet extends Entity {
  velocity: Vector;
  damage: number;
  life: number;
}

export type GameState = 'MENU' | 'PLAYING' | 'GAMEOVER';

export interface Particle {
    pos: Vector;
    vel: Vector;
    life: number;
    maxLife: number;
    color: string;
    size: number;
}
