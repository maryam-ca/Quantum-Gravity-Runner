import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  INITIAL_SPEED, 
  GRAVITY_STRENGTH, 
  COLORS, 
  LEVEL_DURATION,
  BOSS_LEVEL_INTERVAL,
  EVENT_INTERVAL,
  GameState,
  PowerUpType,
  SKINS
} from './constants';
import { Obstacle, Crystal, PowerUpItem, Portal, Particle, Boss, WeatherType } from './types';
import { checkCollision, randomRange, drawGlowRect, drawNeonLine } from './lib/utils';
import { voiceService } from './services/voiceService';
import { audioService } from './services/audioService';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onUpdate: (stats: any) => void;
  activeSkin: string;
  upgradeLevels: Record<string, number>;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onGameOver, onUpdate, activeSkin, upgradeLevels }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const stateRef = useRef({
    player: { x: 100, y: GAME_HEIGHT / 2, width: 30, height: 30, vy: 0, gravityInverted: false, shield: 0, lives: 3, dashCooldown: 0, dashing: 0, color: '#00F3FF' },
    obstacles: [] as Obstacle[],
    crystals: [] as Crystal[],
    powerUps: [] as PowerUpItem[],
    portals: [] as Portal[],
    particles: [] as Particle[],
    boss: { x: GAME_WIDTH + 200, y: 200, width: 80, height: 80, health: 100, maxHealth: 100, active: false, lasers: [], attackCooldown: 0, cycle: 0, type: 'DRONE' } as Boss,
    stars: Array.from({ length: 50 }, () => ({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      size: Math.random() * 2,
      speed: Math.random() * 0.5 + 0.1
    })),
    trail: [] as { x: number, y: number, opacity: number }[],
    weather: 'NONE' as WeatherType,
    lastEventShift: 0,
    survivalTime: 0,
    shake: 0,
    speed: INITIAL_SPEED,
    score: 0,
    distance: 0,
    crystalCount: 0,
    multiplier: 1,
    combo: 0,
    time: 0,
    levelIndex: 0,
    lastLevelShift: 0,
    flash: 0,
    slowMo: 0,
    doublePoints: 0,
    magnet: 0,
    timeFreeze: 0,
    invincible: 0,
  });

  const [level, setLevel] = useState(COLORS.levels[0]);

  useEffect(() => {
    const skin = SKINS.find(s => s.id === activeSkin);
    if (skin) stateRef.current.player.color = skin.color;
  }, [activeSkin]);

  const resetGame = useCallback(() => {
    stateRef.current = {
      ...stateRef.current,
      player: { 
        x: 100, 
        y: GAME_HEIGHT / 2, 
        width: 30, 
        height: 30, 
        vy: 0, 
        gravityInverted: false, 
        shield: upgradeLevels.shield * 1000, 
        lives: 3, 
        dashCooldown: 0, 
        dashing: 0,
        color: SKINS.find(s => s.id === activeSkin)?.color || '#00F3FF'
      },
      obstacles: [],
      crystals: [],
      powerUps: [],
      particles: [],
      trail: [],
      shake: 0,
      speed: INITIAL_SPEED + (upgradeLevels.speed * 0.5),
      score: 0,
      distance: 0,
      crystalCount: 0,
      multiplier: 1,
      combo: 0,
      time: 0,
      levelIndex: 0,
      lastLevelShift: 0,
      lastEventShift: 0,
      survivalTime: 0,
      flash: 0,
      slowMo: 0,
      doublePoints: 0,
      magnet: 0,
      timeFreeze: 0,
      invincible: 0,
      boss: { x: GAME_WIDTH + 200, y: 200, width: 80, height: 80, health: 100, maxHealth: 100, active: false, lasers: [], attackCooldown: 0, cycle: 0, type: 'DRONE' }
    };
    setLevel(COLORS.levels[0]);
  }, [activeSkin, upgradeLevels]);

  const createParticles = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      stateRef.current.particles.push({
        x, y,
        vx: randomRange(-3, 3),
        vy: randomRange(-3, 3),
        life: 1.0,
        color,
        size: randomRange(1, 4)
      });
    }
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      resetGame();
    }
  }, [gameState, resetGame]);

  const handleInput = useCallback((e?: KeyboardEvent | React.MouseEvent | MouseEvent) => {
    if (gameState !== 'PLAYING') return;
    const s = stateRef.current;
    
    // Check if clicking boss
    if (e && 'clientX' in e && s.boss.active) {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (GAME_WIDTH / rect.width);
        const my = (e.clientY - rect.top) * (GAME_HEIGHT / rect.height);
        
        if (mx > s.boss.x && mx < s.boss.x + s.boss.width && my > s.boss.y && my < s.boss.y + s.boss.height) {
          s.boss.health -= 10 + (upgradeLevels.speed * 2);
          createParticles(mx, my, '#FF0000', 5);
          audioService.playTone(400, 'square', 0.1, 0.05);
          if (s.boss.health <= 0) {
            s.boss.active = false;
            s.score += 1000 * s.boss.cycle;
            voiceService.announceVictory();
            createParticles(s.boss.x + 40, s.boss.y + 40, '#FFFFFF', 50);
            audioService.playPowerUp();
          }
          return;
        }
      }
    }

    const keyEvent = e && 'code' in e ? (e as KeyboardEvent) : null;
    
    if (keyEvent?.code === 'ShiftLeft' || keyEvent?.code === 'KeyE') {
      if (s.player.dashCooldown <= 0) {
        s.player.dashing = 200;
        s.player.dashCooldown = 2000;
        createParticles(s.player.x, s.player.y + 15, COLORS.dash, 20);
        audioService.playTone(800, 'sine', 0.2, 0.1);
      }
      return;
    }

    s.player.gravityInverted = !s.player.gravityInverted;
    s.player.vy = 0;
    audioService.playFlip();
    voiceService.announceGravityShift();
    createParticles(s.player.x + 15, s.player.y + (s.player.gravityInverted ? 0 : 30), s.player.color, 5);
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'KeyE') {
        e.preventDefault();
        handleInput(e);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  const spawnPowerUp = useCallback(() => {
    const types: PowerUpType[] = ['SHIELD', 'SLOW_MO', 'DOUBLE_POINTS', 'MAGNET', 'ENERGY_BLAST', 'TIME_FREEZE', 'INVINCIBILITY'];
    const type = types[Math.floor(Math.random() * types.length)];
    stateRef.current.powerUps.push({
      x: GAME_WIDTH + 100,
      y: randomRange(50, GAME_HEIGHT - 50),
      width: 25,
      height: 25,
      type,
      collected: false,
      id: Math.random().toString(36).substr(2, 9)
    });
  }, []);

  const spawnObstacle = useCallback(() => {
    const type: Obstacle['type'] = ['LASER', 'ROTATING', 'BARRIER', 'ELECTRIC'][Math.floor(Math.random() * 4)] as any;
    const y = Math.random() > 0.5 ? 20 : GAME_HEIGHT - 70;
    const obstacle: Obstacle = {
      x: GAME_WIDTH + 100,
      y: type === 'BARRIER' ? randomRange(100, 300) : y,
      width: type === 'BARRIER' ? 10 : 30,
      height: type === 'BARRIER' ? 100 : 50,
      type,
      angle: 0,
      rotationSpeed: randomRange(0.02, 0.05),
      id: Math.random().toString(36).substr(2, 9)
    };
    stateRef.current.obstacles.push(obstacle);
  }, []);

  const spawnCrystal = useCallback(() => {
    const crystal: Crystal = {
      x: GAME_WIDTH + 100,
      y: randomRange(50, GAME_HEIGHT - 50),
      width: 15,
      height: 15,
      collected: false,
      id: Math.random().toString(36).substr(2, 9)
    };
    stateRef.current.crystals.push(crystal);
  }, []);

  const update = useCallback((deltaTime: number) => {
    if (gameState !== 'PLAYING') return;

    const s = stateRef.current;
    s.time += deltaTime;
    s.survivalTime += deltaTime;
    s.distance += (s.speed * deltaTime) / 1000;

    if (s.shake > 0) s.shake -= deltaTime * 0.1;
    if (s.player.dashCooldown > 0) s.player.dashCooldown -= deltaTime;
    if (s.player.dashing > 0) s.player.dashing -= deltaTime;

    // Difficulty scaling
    const difficultyFactor = 1 + (s.time / 300000); // Scaling up over 5 mins
    const timescale = s.slowMo > 0 ? 0.5 : (s.timeFreeze > 0 ? 0.05 : 1);
    const currentSpeed = s.speed * timescale;
    s.speed += (0.0002 * difficultyFactor) * timescale;

    // Level Progression Logic (60s cycles)
    const levelTime = s.time % LEVEL_DURATION;
    const currentLevelIndex = Math.floor(s.time / LEVEL_DURATION);
    const levelProgress = levelTime / LEVEL_DURATION;
    
    if (currentLevelIndex !== s.levelIndex) {
      s.levelIndex = currentLevelIndex;
      const newLevel = s.levelIndex + 1;
      voiceService.announceLevelUp();
      s.flash = 0.8;
      
      // Boss segment every 5 levels
      if (newLevel % BOSS_LEVEL_INTERVAL === 0 && !s.boss.active) {
        s.boss.active = true;
        s.boss.cycle++;
        s.boss.x = GAME_WIDTH + 200;
        s.boss.maxHealth = 100 + (s.boss.cycle * 150);
        s.boss.health = s.boss.maxHealth;
        const bossTypes: Boss['type'][] = ['DRONE', 'TITAN', 'BEAST', 'AI', 'CORE'];
        s.boss.type = bossTypes[(s.boss.cycle - 1) % bossTypes.length];
        voiceService.announceBoss();
        audioService.playSiren();
      }
    }

    // Dynamic Spawning based on Level Theme
    const levelTheme = COLORS.levels[s.levelIndex % COLORS.levels.length];
    if (Math.random() < (0.02 + (s.levelIndex * 0.005)) * timescale * difficultyFactor) {
      if (levelTheme.mechanic === 'ASTEROIDS') {
        s.particles.push({ 
          x: GAME_WIDTH + 200, y: Math.random() * GAME_HEIGHT, 
          vx: -15, vy: (Math.random() - 0.5) * 5, life: 1, color: '#FF9500', size: 15 
        });
      } else if (levelTheme.mechanic === 'MOVING') {
         spawnObstacle(); // Existing spawn was random, but we could make it more specific
      }
      
      if (s.time % 2000 < 16) spawnObstacle();
    }

    if (levelTheme.mechanic === 'RANDOM_FLIP' && Math.random() < 0.005 * timescale) {
      s.player.gravityInverted = !s.player.gravityInverted;
      voiceService.speak("Gravity Anomaly");
      s.shake = 10;
    }

    // Gravity & Movement
    let customGravity = (s.player.gravityInverted ? -GRAVITY_STRENGTH : GRAVITY_STRENGTH);
    if (s.weather === 'GRAVITY_FOG' || levelTheme.mechanic === 'DISTORTION') customGravity *= 0.5;
    
    s.player.vy += customGravity;
    s.player.y += s.player.vy;
    
    if (s.player.dashing > 0) {
      s.player.x = Math.min(350, s.player.x + 12);
      s.invincible = Math.max(s.invincible, 200);
    } else {
      s.player.x = Math.max(100, s.player.x - 2);
    }
    if (s.player.y < 0) { s.player.y = 0; s.player.vy = 0; }
    if (s.player.y > GAME_HEIGHT - s.player.height) { s.player.y = GAME_HEIGHT - s.player.height; s.player.vy = 0; }

    // Weather Events
    if (s.time - s.lastEventShift > EVENT_INTERVAL) {
      s.lastEventShift = s.time;
      const weathers: WeatherType[] = ['NONE', 'METEOR_RAIN', 'PLASMA_STORM', 'GRAVITY_FOG', 'ELECTRIC_STORM'];
      s.weather = weathers[Math.floor(Math.random() * weathers.length)];
      if (s.weather !== 'NONE') {
        voiceService.speak(`${s.weather.replace('_', ' ')} Detected`);
        s.flash = 0.5;
      }
    }

    if (s.weather === 'METEOR_RAIN' && Math.random() < 0.05 * timescale) {
      s.particles.push({ 
        x: randomRange(GAME_WIDTH, GAME_WIDTH + 200), y: -50, 
        vx: -10, vy: 10, life: 1, color: '#FF3300', size: 10 
      });
    }

    // Level-specific obstacle spawning logic handled above
    s.stars.forEach(star => {
      star.x -= star.speed * currentSpeed;
      if (star.x < 0) star.x = GAME_WIDTH;
    });

    s.obstacles.forEach(obs => {
      obs.x -= currentSpeed;
      if (obs.type === 'ROTATING') obs.angle! += obs.rotationSpeed! * timescale;
    });

    s.crystals.forEach(c => {
      if (s.magnet > 0) {
        const dx = s.player.x - c.x;
        const dy = s.player.y - c.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 200) {
          c.x += (dx / dist) * 8;
          c.y += (dy / dist) * 8;
        }
      }
      c.x -= currentSpeed;
    });

    s.powerUps.forEach(p => p.x -= currentSpeed);

    s.particles.forEach(p => {
      p.x += p.vx * timescale;
      p.y += p.vy * timescale;
      p.life -= 0.02 * timescale;
    });
    s.particles = s.particles.filter(p => p.life > 0);

    // Boss logic is handled in the unified level system above

    if (s.boss.active) {
      s.boss.x = Math.max(GAME_WIDTH - 150, s.boss.x - 2);
      s.boss.y = 150 + Math.sin(s.time * 0.002) * 100;
      s.boss.attackCooldown -= deltaTime;
      if (s.boss.attackCooldown <= 0) {
        s.boss.lasers.push({ x: s.boss.x, y: s.boss.y + 40, vx: -8, vy: 0 });
        s.boss.attackCooldown = 2000;
      }
      s.boss.lasers.forEach(l => { 
        l.x += l.vx; 
        if (checkCollision({ x: l.x, y: l.y, width: 20, height: 5 }, s.player)) {
          if (s.player.shield > 0) s.player.shield = 0;
          else { s.player.lives--; s.shake = 15; }
          l.x = -100;
        }
      });
      s.boss.lasers = s.boss.lasers.filter(l => l.x > -50);
    }

    // Collisions
    s.obstacles.forEach(obs => {
      if (checkCollision(s.player, obs)) {
        if (s.invincible > 0) {
          obs.x = -200;
          createParticles(obs.x, obs.y, level.obstacle, 10);
          return;
        }
        if (s.player.shield > 0) {
          s.player.shield = 0;
          obs.x = -200;
          createParticles(s.player.x, s.player.y, COLORS.shield, 20);
        } else {
          s.player.lives--;
          s.shake = 10;
          obs.x = -200;
          audioService.playCollision();
          if (s.player.lives === 1) voiceService.announceCritical();
          if (s.player.lives <= 0) onGameOver(Math.floor(s.score));
        }
      }
    });

    s.crystals.forEach(c => {
      if (!c.collected && checkCollision(s.player, c)) {
        c.collected = true;
        s.score += 10 * s.multiplier * (s.doublePoints > 0 ? 2 : 1);
        s.combo++;
        s.multiplier = 1 + Math.floor(s.combo / 5) * 0.5;
        s.crystalCount++;
        audioService.playCollect();
        createParticles(c.x, c.y, COLORS.crystal, 5);
        if (s.combo % 5 === 0) voiceService.announceCombo();
      }
    });

    s.powerUps.forEach(p => {
      if (!p.collected && checkCollision(s.player, p)) {
        p.collected = true;
        voiceService.announcePowerUp();
        if (p.type === 'SHIELD') s.player.shield = 5000;
        if (p.type === 'SLOW_MO') s.slowMo = 5000;
        if (p.type === 'DOUBLE_POINTS') s.doublePoints = 5000;
        if (p.type === 'MAGNET') s.magnet = 8000;
        if (p.type === 'TIME_FREEZE') s.timeFreeze = 3000;
        if (p.type === 'INVINCIBILITY') { s.invincible = 5000; voiceService.speak("Invincibility Mode Activated"); }
        if (p.type === 'ENERGY_BLAST') {
          s.obstacles.forEach(obs => { 
            if (obs.x < GAME_WIDTH) { createParticles(obs.x, obs.y, COLORS.blast, 10); obs.x = -200; }
          });
        }
        audioService.playPowerUp();
      }
    });

    // Spawn logic
    if (Math.random() < 0.015 * timescale) spawnObstacle();
    if (Math.random() < 0.02 * timescale) spawnCrystal();
    if (Math.random() < 0.003 * timescale) spawnPowerUp();

    // Level Progress is tracked at the top of update

    // Cleanup
    s.obstacles = s.obstacles.filter(o => o.x > -100);
    s.crystals = s.crystals.filter(c => !c.collected && c.x > -100);
    s.powerUps = s.powerUps.filter(p => !p.collected && p.x > -100);

    // Timers
    if (s.flash > 0) s.flash -= deltaTime * 0.002;
    if (s.player.shield > 0) s.player.shield -= deltaTime;
    if (s.slowMo > 0) s.slowMo -= deltaTime;
    if (s.doublePoints > 0) s.doublePoints -= deltaTime;
    if (s.magnet > 0) s.magnet -= deltaTime;
    if (s.timeFreeze > 0) s.timeFreeze -= deltaTime;
    if (s.invincible > 0) s.invincible -= deltaTime;

    onUpdate({
      score: Math.floor(s.score),
      distance: Math.floor(s.distance),
      survivalTime: s.survivalTime,
      crystals: s.crystalCount,
      multiplier: s.multiplier,
      combo: s.combo,
      lives: s.lives,
      level: s.levelIndex + 1,
      speed: s.speed,
      activeEvent: s.weather,
      levelProgress: s.time % LEVEL_DURATION / LEVEL_DURATION,
      activePowerUps: {
        shield: s.player.shield,
        slowMo: s.slowMo,
        doublePoints: s.doublePoints,
        magnet: s.magnet,
        timeFreeze: s.timeFreeze,
        invincible: s.invincible
      }
    });

  }, [gameState, onGameOver, onUpdate, spawnObstacle, spawnCrystal, spawnPowerUp]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = stateRef.current;

    ctx.save();
    if (s.shake > 0) ctx.translate(randomRange(-s.shake, s.shake), randomRange(-s.shake, s.shake));

    // Base Background
    ctx.fillStyle = level.bg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Stars
    ctx.fillStyle = '#FFFFFF';
    s.stars.forEach(star => {
      ctx.globalAlpha = star.speed * 1.5;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.globalAlpha = 1.0;

    // Grid System
    ctx.strokeStyle = `${level.accent}15`;
    const xOff = (s.time * 0.1) % 40;
    for (let i = -40; i < GAME_WIDTH + 40; i += 40) {
      ctx.beginPath(); ctx.moveTo(i - xOff, 0); ctx.lineTo(i - xOff, GAME_HEIGHT); ctx.stroke();
    }
    for (let i = 0; i < GAME_HEIGHT; i += 40) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(GAME_WIDTH, i); ctx.stroke();
    }

    // Entities
    s.trail.forEach(t => {
      ctx.globalAlpha = t.opacity;
      drawGlowRect(ctx, t.x, t.y, 30, 30, COLORS.player, 5);
    });
    ctx.globalAlpha = 1.0;

    drawGlowRect(ctx, s.player.x, s.player.y, s.player.width, s.player.height, s.player.color);
    if (s.player.shield > 0) {
      ctx.strokeStyle = COLORS.shield;
      ctx.lineWidth = 2 + Math.sin(s.time * 0.01) * 2;
      ctx.beginPath(); ctx.arc(s.player.x + 15, s.player.y + 15, 25, 0, Math.PI*2); ctx.stroke();
    }

    s.particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1.0;

    s.obstacles.forEach(obs => {
      ctx.save();
      if (obs.type === 'ROTATING') {
        ctx.translate(obs.x + 15, obs.y + 25); ctx.rotate(obs.angle!);
        drawGlowRect(ctx, -15, -25, 30, 50, level.obstacle);
      } else if (obs.type === 'LASER') {
        drawNeonLine(ctx, obs.x, obs.y, obs.x, obs.y + obs.height, level.obstacle, 4);
      } else {
        drawGlowRect(ctx, obs.x, obs.y, obs.width, obs.height, level.obstacle);
      }
      ctx.restore();
    });

    s.crystals.forEach(c => {
      ctx.save(); ctx.translate(c.x + 7, c.y + 7); ctx.rotate(s.time * 0.005);
      drawGlowRect(ctx, -7, -7, 14, 14, COLORS.crystal); ctx.restore();
    });

    s.powerUps.forEach(p => {
      const color = COLORS[p.type.toLowerCase() as keyof typeof COLORS] as string || COLORS.magnet;
      drawGlowRect(ctx, p.x, p.y, p.width, p.height, color);
    });

    if (s.boss.active) {
      drawGlowRect(ctx, s.boss.x, s.boss.y, s.boss.width, s.boss.height, COLORS.ui.danger, 20);
      s.boss.lasers.forEach(l => drawGlowRect(ctx, l.x, l.y, 20, 5, '#FF0000', 10));
    }

    if (s.flash > 0) {
      ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = s.flash;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); ctx.globalAlpha = 1.0;
    }

    ctx.restore();
  }, [level]);

  const loop = useCallback((time: number) => {
    update(16); // ~60fps
    draw();
    requestRef.current = requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden rounded-xl border-4 border-cyan-500/50 shadow-[0_0_30px_rgba(0,243,255,0.2)]">
      <canvas 
        ref={canvasRef} 
        width={GAME_WIDTH} 
        height={GAME_HEIGHT}
        className="w-full h-auto cursor-pointer"
        onClick={handleInput}
      />
    </div>
  );
};

export default GameCanvas;
