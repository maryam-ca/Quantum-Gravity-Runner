export interface Point {
  x: number;
  y: number;
}

import { PowerUpType } from './constants';

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ObstacleType = 'LASER' | 'ROTATING' | 'ELECTRIC' | 'BARRIER';

export interface Obstacle extends Entity {
  type: ObstacleType;
  angle?: number;
  rotationSpeed?: number;
  id: string;
}

export interface Crystal extends Entity {
  id: string;
  collected: boolean;
}

export interface PowerUpItem extends Entity {
  type: PowerUpType;
  id: string;
  collected: boolean;
}

export interface Boss extends Entity {
  type: 'DRONE' | 'TITAN' | 'BEAST' | 'AI' | 'CORE';
  health: number;
  maxHealth: number;
  active: boolean;
  lasers: { x: number, y: number, vx: number, vy: number }[];
  attackCooldown: number;
  cycle: number;
}

export interface GameStats {
  score: number;
  distance: number;
  survivalTime: number;
  crystals: number;
  multiplier: number;
  combo: number;
  lives: number;
  level: number;
  highScore: number;
  coins: number;
  xp: number;
  rank: number;
  activeSkin: string;
  speed: number;
  activeEvent: WeatherType;
  levelProgress: number; // 0 to 1 in 60s
}

export interface PlayerProfile {
  xp: number;
  coins: number;
  highScore: number;
  ownedSkins: string[];
  activeSkin: string;
  upgrades: Record<string, number>;
  completedMissions: string[];
  achievements: string[];
  unlockedStory: number;
  settings: {
    voiceEnabled: boolean;
    musicVolume: number;
    sfxVolume: number;
  };
}

export type WeatherType = 'NONE' | 'METEOR_RAIN' | 'PLASMA_STORM' | 'GRAVITY_FOG' | 'ELECTRIC_STORM';

export interface Portal extends Entity {
  id: string;
  active: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
