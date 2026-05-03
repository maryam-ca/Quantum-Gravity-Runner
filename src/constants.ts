export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 450;

export const INITIAL_SPEED = 5;
export const MAX_SPEED = 25;
export const SPEED_INCREMENT = 0.0005;

export const GRAVITY_STRENGTH = 0.8;
export const JUMP_STRENGTH = -12;

export const LEVEL_DURATION = 60000; // 60s per level
export const BOSS_LEVEL_INTERVAL = 5; // Boss every 5 levels
export const XP_PER_SCORE = 0.1;
export const EVENT_INTERVAL = 45000;

export const COLORS = {
  player: '#00F3FF',
  crystal: '#FF00FF',
  obstacle: '#FF3D00',
  shield: '#00FF00',
  slowMo: '#FFFF00',
  doublePoints: '#0000FF',
  magnet: '#FF9500',
  blast: '#FF0000',
  dash: '#FFFFFF',
  ui: {
    primary: '#00F3FF',
    secondary: '#FF00FF',
    bg: '#050505',
    danger: '#FF3D00',
    gold: '#FFD700',
    xp: '#A855F7'
  },
  levels: [
    { name: 'Neon Tunnel', bg: '#050505', accent: '#00F3FF', obstacle: '#FF3D00', mechanic: 'BASIC' },
    { name: 'Plasma Factory', bg: '#0A0A1F', accent: '#00FF90', obstacle: '#FF00FF', mechanic: 'MOVING' },
    { name: 'Asteroid Field', bg: '#0D0D0D', accent: '#FF9500', obstacle: '#FFFFFF', mechanic: 'ASTEROIDS' },
    { name: 'Gravity Lab', bg: '#011A0D', accent: '#00FF00', obstacle: '#FFD700', mechanic: 'RANDOM_FLIP' },
    { name: 'Cyber City', bg: '#05001A', accent: '#FF00FF', obstacle: '#00F3FF', mechanic: 'DRONES' },
    { name: 'Dark Portal', bg: '#0D000D', accent: '#A855F7', obstacle: '#FF3D00', mechanic: 'TELEPORT' },
    { name: 'Electric Storm', bg: '#00001A', accent: '#FFFF00', obstacle: '#00FFFF', mechanic: 'LIGHTNING' },
    { name: 'Alien Core', bg: '#1A0000', accent: '#FF0055', obstacle: '#00FFEE', mechanic: 'SWARMS' },
    { name: 'Black Hole Zone', bg: '#000000', accent: '#FF3300', obstacle: '#FFFFFF', mechanic: 'REVERSE' },
    { name: 'Quantum Fortress', bg: '#1A1A1A', accent: '#00F3FF', obstacle: '#FF0000', mechanic: 'BOSS' },
  ],
};

export type GameState = 
  | 'LOADING' 
  | 'START' 
  | 'STORY' 
  | 'CHARACTER_SELECT' 
  | 'SHOP' 
  | 'INVENTORY' 
  | 'MISSIONS' 
  | 'UPGRADES' 
  | 'PLAYING' 
  | 'PAUSED' 
  | 'VICTORY' 
  | 'GAMEOVER' 
  | 'LEADERBOARD' 
  | 'SETTINGS'
  | 'INSTRUCTIONS';

export type PowerUpType = 'SHIELD' | 'SLOW_MO' | 'DOUBLE_POINTS' | 'MAGNET' | 'ENERGY_BLAST' | 'TIME_FREEZE' | 'INVINCIBILITY';

export const SKINS = [
  { id: 'neon', name: 'Neon Astronaut', color: '#00F3FF', price: 0, rarity: 'Common' },
  { id: 'cyber', name: 'Cyber Ninja', color: '#FF00FF', price: 1000, rarity: 'Rare' },
  { id: 'quantum', name: 'Quantum Robot', color: '#00FF00', price: 2500, rarity: 'Epic' },
  { id: 'galactic', name: 'Galactic Warrior', color: '#FFD700', price: 5000, rarity: 'Legendary' },
  { id: 'shield_pro', name: 'Aegis Vanguard', color: '#00FF90', price: 7500, rarity: 'Legendary' },
  { id: 'ai', name: 'AI Commander', color: '#FF3D00', price: 15000, rarity: 'Mythic' },
];

export const UPGRADES = [
  { id: 'speed', name: 'Phase Thrusters', description: 'Faster movement and dash recovery.', maxLevel: 99 },
  { id: 'shield', name: 'Energy Hull', description: 'Stronger shield capacity.', maxLevel: 99 },
  { id: 'magnet', name: 'Void Pull', description: 'Increased crystal attraction range.', maxLevel: 99 },
  { id: 'xp', name: 'Neural Link', description: 'XP gain multiplier.', maxLevel: 99 },
  { id: 'health', name: 'Life Support', description: 'Start with more energy/lives.', maxLevel: 5 },
];

export const MISSIONS = [
  { id: 'c1', description: 'Collect 50 crystals in one run', target: 50, reward: 200 },
  { id: 's1', description: 'Survive 3 minutes', target: 180, reward: 500 },
  { id: 'g1', description: 'Reverse gravity 100 times', target: 100, reward: 300 },
  { id: 'b1', description: 'Defeat one dimension boss', target: 1, reward: 1000 },
];
