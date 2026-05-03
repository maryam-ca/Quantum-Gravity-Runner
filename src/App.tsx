/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './GameCanvas';
import { GameOverlay, GameHUD } from './GameUI';
import { GameState, COLORS, SKINS, UPGRADES, MISSIONS } from './constants';
import { GameStats, PlayerProfile } from './types';
import { voiceService } from './services/voiceService';
import { audioService } from './services/audioService';

const INITIAL_PROFILE: PlayerProfile = {
  xp: 0,
  coins: 5000, 
  highScore: 0,
  ownedSkins: ['neon'],
  activeSkin: 'neon',
  upgrades: { speed: 0, shield: 0, magnet: 0, xp: 0, health: 0 },
  completedMissions: [],
  achievements: [],
  unlockedStory: 1,
  settings: {
    voiceEnabled: true,
    musicVolume: 0.5,
    sfxVolume: 0.5
  }
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('LOADING');
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    const saved = localStorage.getItem('quantum_profile');
    const parsed = saved ? JSON.parse(saved) : INITIAL_PROFILE;
    // Ensure new settings are merged if they didn't exist in saved data
    return { ...INITIAL_PROFILE, ...parsed, settings: { ...INITIAL_PROFILE.settings, ...parsed.settings } };
  });

  useEffect(() => {
    voiceService.enabled = profile.settings.voiceEnabled;
    voiceService.volume = profile.settings.sfxVolume;
  }, [profile.settings]);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    distance: 0,
    survivalTime: 0,
    crystals: 0,
    multiplier: 1,
    combo: 0,
    lives: 3,
    level: 1,
    highScore: profile.highScore,
    coins: 0,
    xp: profile.xp,
    rank: Math.floor(profile.xp / 1000) + 1,
    activeSkin: profile.activeSkin,
    speed: 5,
    activeEvent: 'NONE',
    levelProgress: 0
  });

  const [activePowerUps, setActivePowerUps] = useState({
    shield: 0,
    slowMo: 0,
    doublePoints: 0,
    magnet: 0,
    timeFreeze: 0,
    invincible: 0,
  });

  useEffect(() => {
    if (gameState === 'LOADING') {
      const timer = setTimeout(() => {
        setGameState('START');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  useEffect(() => {
    localStorage.setItem('quantum_profile', JSON.stringify(profile));
  }, [profile]);

  const startGame = () => {
    audioService.resume();
    setGameState('PLAYING');
    voiceService.announceMissionStart();
  };

  const handleGameOver = (finalScore: number) => {
    setGameState('GAMEOVER');
    voiceService.announceMissionFailed();
    
    const earnedCoins = Math.floor(finalScore / 10) + stats.crystals;
    const earnedXp = Math.floor(finalScore * 0.1);
    
    setProfile(prev => {
      const newHighScore = Math.max(prev.highScore, finalScore);
      
      // Mission checks
      const newlyCompleted: string[] = [];
      MISSIONS.forEach(m => {
        if (prev.completedMissions.includes(m.id)) return;
        if (m.id === 'c1' && stats.crystals >= m.target) newlyCompleted.push(m.id);
        if (m.id === 's1' && stats.survivalTime >= m.target * 1000) newlyCompleted.push(m.id);
        if (m.id === 'b1' && stats.level >= 2) newlyCompleted.push(m.id); // Reached level 2 implies passing a boss segment or dimension shift
      });

      const missionReward = newlyCompleted.reduce((acc, mid) => {
        const m = MISSIONS.find(ms => ms.id === mid);
        return acc + (m?.reward || 0);
      }, 0);

      if (newlyCompleted.length > 0) voiceService.speak("Mission Log Updated");

      return {
        ...prev,
        coins: prev.coins + earnedCoins + missionReward,
        xp: prev.xp + earnedXp,
        highScore: newHighScore,
        completedMissions: [...prev.completedMissions, ...newlyCompleted]
      };
    });
  };

  const handleUpdate = (data: any) => {
    const { activePowerUps: newPowerUps, ...restStats } = data;
    setStats(prev => ({ ...prev, ...restStats }));
    if (newPowerUps) setActivePowerUps(newPowerUps);
  };

  const navigateTo = (state: GameState) => {
    setGameState(state);
  };

  const handleSkinPurchase = (skinId: string, price: number) => {
    if (profile.coins >= price && !profile.ownedSkins.includes(skinId)) {
      setProfile(prev => ({
        ...prev,
        coins: prev.coins - price,
        ownedSkins: [...prev.ownedSkins, skinId]
      }));
      audioService.playPowerUp();
    }
  };

  const selectSkin = (skinId: string) => {
    if (profile.ownedSkins.includes(skinId)) {
      setProfile(prev => ({ ...prev, activeSkin: skinId }));
    }
  };

  return (
    <main className="min-h-screen bg-[#020202] flex items-center justify-center p-4 md:p-8 font-sans selection:bg-cyan-500 selection:text-black">
      <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] ring-1 ring-white/10">
        <GameCanvas 
          gameState={gameState} 
          onGameOver={handleGameOver}
          onUpdate={handleUpdate}
          activeSkin={profile.activeSkin}
          upgradeLevels={profile.upgrades}
        />
        
        <GameOverlay 
          state={gameState} 
          stats={stats}
          profile={profile}
          onStart={startGame}
          onRestart={startGame}
          onResume={() => setGameState('PLAYING')}
          onNavigate={navigateTo}
          onSkinAction={(id, price) => profile.ownedSkins.includes(id) ? selectSkin(id) : handleSkinPurchase(id, price)}
          onUpdateSettings={(newSettings) => setProfile(prev => ({ ...prev, settings: { ...prev.settings, ...newSettings } }))}
          onUpgrade={(id, cost) => {
             if (profile.coins >= cost) {
               setProfile(prev => ({
                 ...prev,
                 coins: prev.coins - cost,
                 upgrades: { ...prev.upgrades, [id]: prev.upgrades[id] + 1 }
               }));
               voiceService.announceUpgrade();
             }
          }}
        />

        {gameState === 'PLAYING' && (
          <GameHUD 
            stats={stats}
            powerUps={activePowerUps}
          />
        )}

        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,255,0,0.03))] z-30 bg-[length:100%_4px,3px_100%]" />
      </div>

      <div className="fixed bottom-4 left-4 text-[10px] text-white/20 uppercase tracking-widest font-mono hidden md:block">
        Multiverse Status: Active // XP: {profile.xp} // Rank: {Math.floor(profile.xp / 1000) + 1}
      </div>
    </main>
  );
}
