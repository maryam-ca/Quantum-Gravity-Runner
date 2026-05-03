import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, RotateCcw, Pause, Shield, Sparkles, Heart, Zap, Trophy, Info, 
  ChevronLeft, ShoppingBag, Target, Star, Gift, Palette, Rocket, Lock,
  Settings, Volume2, VolumeX, Mic, MicOff
} from 'lucide-react';
import { GameState, SKINS, UPGRADES, MISSIONS, COLORS } from './constants';
import { GameStats, PlayerProfile } from './types';

interface OverlayProps {
  state: GameState;
  stats: GameStats;
  profile: PlayerProfile;
  onStart: () => void;
  onRestart: () => void;
  onResume: () => void;
  onNavigate: (state: GameState) => void;
  onSkinAction: (id: string, price: number) => void;
  onUpgrade: (id: string, cost: number) => void;
  onUpdateSettings: (settings: Partial<PlayerProfile['settings']>) => void;
}

export const GameOverlay: React.FC<OverlayProps> = ({ state, stats, profile, onStart, onRestart, onResume, onNavigate, onSkinAction, onUpgrade, onUpdateSettings }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center font-sans tracking-tight">
      <AnimatePresence mode="wait">
        {state === 'LOADING' && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto flex flex-col items-center">
             <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
             <span className="text-cyan-500 font-mono text-sm tracking-widest uppercase animate-pulse">Initializing Multiverse Protocols...</span>
          </motion.div>
        )}

        {state === 'STORY' && (
          <motion.div key="story" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto bg-black/90 p-12 rounded-[3rem] border border-cyan-500/30 text-center w-[600px]">
            <div className="mb-8">
               <span className="text-cyan-500 text-xs font-bold tracking-[0.3em] uppercase mb-4 block">Archive: Segment 01</span>
               <h2 className="text-4xl font-black text-white mb-4">THE SINGULARITY</h2>
               <p className="text-white/60 text-lg leading-relaxed italic">
                 "The experiment failed. The gravity wells expanded beyond control. You are the last survivor of Sector 7. Your only hope is to run deeper into the folds of the quantum field."
               </p>
            </div>
            <button onClick={() => onNavigate('START')} className="w-full bg-cyan-500 text-black font-black py-4 rounded-2xl hover:bg-cyan-400 transition-all">
               ACCEPT FATE
            </button>
          </motion.div>
        )}

        {state === 'INVENTORY' && (
          <motion.div key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto bg-black/90 p-10 rounded-[2.5rem] border border-white/10 w-[550px]">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
            <h2 className="text-4xl font-black text-white mb-8">INVENTORY</h2>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center">
                  <span className="text-[10px] text-purple-400 uppercase font-bold tracking-widest">XP MODULES</span>
                  <p className="text-3xl font-mono text-white mt-2">{profile.xp}</p>
               </div>
               <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center">
                  <span className="text-[10px] text-cyan-400 uppercase font-bold tracking-widest">QUANTUM CC</span>
                  <p className="text-3xl font-mono text-white mt-2">{profile.coins}</p>
               </div>
            </div>
            <p className="text-center text-[10px] text-white/20 mt-12 uppercase tracking-widest">More relics found in higher dimensions...</p>
          </motion.div>
        )}

        {state === 'SETTINGS' && (
          <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto bg-black/95 p-10 rounded-[2.5rem] border border-white/10 w-[500px]">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
            <h2 className="text-4xl font-black text-white mb-8 uppercase tracking-tighter">System Configuration</h2>
            
            <div className="space-y-6">
               <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3">
                     <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                        {profile.settings.voiceEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                     </span>
                     <div>
                        <p className="text-sm font-bold text-white">AI VOICE ASSISTANT</p>
                        <p className="text-[10px] text-white/40 uppercase">Mission updates & warnings</p>
                     </div>
                  </div>
                  <button 
                    onClick={() => onUpdateSettings({ voiceEnabled: !profile.settings.voiceEnabled })}
                    className={`w-12 h-6 rounded-full relative transition-colors ${profile.settings.voiceEnabled ? 'bg-cyan-500' : 'bg-white/10'}`}
                  >
                     <motion.div 
                        animate={{ x: profile.settings.voiceEnabled ? 26 : 2 }}
                        className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-lg"
                     />
                  </button>
               </div>

               <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <div className="flex justify-between items-center mb-4">
                     <div className="flex items-center gap-2 text-white/40">
                        <Volume2 size={16} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Master Volume</span>
                     </div>
                     <span className="text-cyan-400 font-mono text-xs">{Math.floor(profile.settings.sfxVolume * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.1" 
                    value={profile.settings.sfxVolume}
                    onChange={(e) => onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
               </div>

               <div className="bg-white/5 p-6 rounded-3xl border border-white/5 opacity-50">
                  <div className="flex justify-between items-center mb-4">
                     <div className="flex items-center gap-2 text-white/40">
                        <Trophy size={16} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Graphics Fidelity</span>
                     </div>
                     <span className="text-white font-mono text-xs">ULTRA</span>
                  </div>
                  <div className="flex gap-2">
                     {['LOW', 'MED', 'HIGH', 'ULTRA'].map(t => (
                        <div key={t} className={`flex-1 h-1 rounded-full ${t === 'ULTRA' ? 'bg-cyan-500' : 'bg-white/10'}`} />
                     ))}
                  </div>
               </div>
            </div>
            
            <p className="text-[8px] text-center text-white/20 mt-12 uppercase tracking-[0.3em]">Quantum Firmware v4.2.0-STABLE</p>
          </motion.div>
        )}

        {state === 'START' && (
          <motion.div 
            key="start"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-auto bg-black/80 backdrop-blur-xl p-10 rounded-[2.5rem] border-2 border-cyan-500/30 text-center shadow-[0_0_100px_rgba(0,243,255,0.1)] w-[500px]"
          >
             <div className="mb-8">
              <span className="text-[10px] text-cyan-500 font-bold tracking-[0.4em] uppercase mb-2 block animate-pulse">Multiverse Protocol Active</span>
              <h1 className="text-6xl font-black text-white leading-none tracking-tighter">
                QUANTUM<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">GRAVITY</span>
              </h1>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              <button onClick={onStart} className="w-full group relative flex items-center justify-center gap-3 bg-white text-black font-extrabold py-5 rounded-2xl hover:bg-cyan-400 transition-all transform active:scale-95 shadow-xl">
                <Play className="fill-current" /> INITIATE MISSION
              </button>
              
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => onNavigate('SHOP')} className="bg-white/5 border border-white/10 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
                  <ShoppingBag size={18} /> SKINS
                </button>
                <button onClick={() => onNavigate('UPGRADES')} className="bg-white/5 border border-white/10 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
                  <Rocket size={18} /> UPGRADES
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => onNavigate('STORY')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   DATABASE
                </button>
                <button onClick={() => onNavigate('INVENTORY')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   CARGO
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button onClick={() => onNavigate('MISSIONS')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   MISSIONS
                </button>
                <button onClick={() => onNavigate('LEADERBOARD')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   RANK
                </button>
                <button onClick={() => onNavigate('SETTINGS')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   SETTINGS
                </button>
                <button onClick={() => onNavigate('INSTRUCTIONS')} className="bg-white/5 border border-white/10 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs">
                   GUIDE
                </button>
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/5 flex justify-between items-center px-2">
              <div className="flex flex-col items-start gap-1">
                <span className="text-[8px] text-white/30 uppercase tracking-[0.2em]">Quantum Balance</span>
                <span className="text-xl font-mono text-cyan-400">{profile.coins}</span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[8px] text-white/30 uppercase tracking-[0.2em]">Sector Level</span>
                <span className="text-xl font-mono text-purple-400">{Math.floor(profile.xp / 1000) + 1}</span>
              </div>
            </div>
          </motion.div>
        )}

        {state === 'SHOP' && (
          <motion.div key="shop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto bg-black/90 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 w-[600px] max-h-[80vh] overflow-y-auto">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK TO TERMINAL</button>
            <div className="flex justify-between items-end mb-8">
              <h2 className="text-4xl font-black text-white">SKIN DEPOSITORY</h2>
              <div className="text-cyan-400 font-mono text-sm">{profile.coins} CC</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {SKINS.map((skin) => {
                const owned = profile.ownedSkins.includes(skin.id);
                const active = profile.activeSkin === skin.id;
                return (
                  <button 
                    key={skin.id}
                    onClick={() => onSkinAction(skin.id, skin.price)}
                    className={`p-6 rounded-3xl border text-left transition-all relative overflow-hidden group ${
                      active ? 'bg-cyan-500/20 border-cyan-500' : owned ? 'bg-white/5 border-white/10 hover:border-white/30' : 'bg-black/50 border-white/5'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 rounded-2xl bg-white/5" style={{ color: skin.color }}>
                        <Palette size={24} />
                      </div>
                      <span className={`text-[8px] font-bold px-2 py-1 rounded tracking-widest uppercase ${
                        skin.rarity === 'Legendary' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white/40'
                      }`}>
                        {skin.rarity}
                      </span>
                    </div>
                    <h3 className="font-bold text-white mb-1">{skin.name}</h3>
                    <div className="flex justify-between items-center text-xs">
                      {active ? (
                         <span className="text-cyan-400 font-bold">EQUIPPED</span>
                      ) : owned ? (
                        <span className="text-white/40">OWNED</span>
                      ) : (
                        <div className="flex items-center gap-1 font-mono text-cyan-500">
                          <Rocket size={12} /> {skin.price}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {state === 'UPGRADES' && (
          <motion.div key="upgrades" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto bg-black/90 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 w-[550px]">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
            <div className="flex justify-between items-end mb-8">
              <h2 className="text-4xl font-black text-white">UPGRADES</h2>
              <div className="text-cyan-400 font-mono text-sm">{profile.coins} CC</div>
            </div>
            <div className="space-y-4">
               {UPGRADES.map(up => {
                  const level = profile.upgrades[up.id];
                  const cost = (level + 1) * 300;
                  const isMax = level >= up.maxLevel;
                  return (
                    <div key={up.id} className="p-6 bg-white/5 border border-white/10 rounded-3xl flex justify-between items-center">
                       <div>
                          <h3 className="font-bold text-white">{up.name}</h3>
                          <p className="text-xs text-white/40 mt-1">{up.description}</p>
                          <div className="flex gap-1 mt-3">
                             {[...Array(up.maxLevel)].map((_, i) => (
                               <div key={i} className={`h-1 w-8 rounded-full ${i < level ? 'bg-cyan-400 shadow-[0_0_5px_rgba(0,243,255,0.5)]' : 'bg-white/10'}`} />
                             ))}
                          </div>
                       </div>
                       <button 
                        onClick={() => !isMax && onUpgrade(up.id, cost)}
                        disabled={isMax || profile.coins < cost}
                        className={`px-6 py-3 rounded-2xl font-bold transition-all ${
                          isMax ? 'bg-white/10 text-white/20 cursor-default' : 
                          profile.coins >= cost ? 'bg-white text-black hover:bg-cyan-400' : 'bg-white/5 text-white/20'
                        }`}
                       >
                          {isMax ? 'MAX' : `${cost} CC`}
                       </button>
                    </div>
                  );
               })}
            </div>
          </motion.div>
        )}

        {state === 'GAMEOVER' && (
          <motion.div key="gameover" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="pointer-events-auto bg-[#0A0000]/95 backdrop-blur-xl p-12 rounded-[2.5rem] border-2 border-red-500/30 text-center w-[500px] shadow-[0_0_100px_rgba(255,0,0,0.1)]">
            <h2 className="text-5xl font-black text-red-500 mb-2 leading-none">MISSION<br/>ABORTED</h2>
            <p className="text-red-500/40 uppercase tracking-widest text-[10px] mb-8 font-bold">Terminal desync detected</p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
               <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
                  <span className="text-cyan-400 text-[8px] uppercase tracking-widest font-bold mb-1 block">Quantum Score</span>
                  <p className="text-4xl font-mono text-white leading-none">{stats.score}</p>
               </div>
               <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
                  <span className="text-purple-400 text-[8px] uppercase tracking-widest font-bold mb-1 block">New Rank XP</span>
                  <p className="text-4xl font-mono text-white leading-none">+{Math.floor(stats.score * 0.1)}</p>
               </div>
            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/20 p-6 rounded-3xl mb-8 flex justify-between items-center text-left">
              <div>
                <span className="text-cyan-500 text-[8px] uppercase font-bold tracking-widest">Rewards Received</span>
                <div className="flex gap-4 mt-2">
                   <div className="flex items-center gap-2 text-white font-mono font-bold bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                      <Star size={14} className="text-purple-400"/> {stats.crystals} Crystals
                   </div>
                   <div className="flex items-center gap-2 text-white font-mono font-bold bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                      <Rocket size={14} className="text-cyan-400"/> {Math.floor(stats.score / 10)} Coins
                   </div>
                </div>
              </div>
              <div className="text-right">
                 <span className="text-white/20 text-[8px] font-mono block">Distance: {stats.distance}M</span>
                 <span className="text-white/20 text-[8px] font-mono block">Survival: {Math.floor(stats.survivalTime / 1000)}s</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={onRestart} className="flex-1 flex items-center justify-center gap-3 bg-red-500 text-black font-extrabold py-5 rounded-2xl hover:bg-red-400 transition-all transform active:scale-95 shadow-lg">
                <RotateCcw /> REBOOT
              </button>
              <button onClick={() => onNavigate('START')} className="px-6 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all">
                EXIT
              </button>
            </div>
          </motion.div>
        )}
        {state === 'MISSIONS' && (
          <motion.div key="missions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto bg-black/90 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 w-[500px]">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
            <h2 className="text-4xl font-black text-white mb-8">MISSION LOG</h2>
            <div className="space-y-4">
               {MISSIONS.map(m => (
                 <div key={m.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center group">
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
                          <Target size={20} />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-white">{m.description}</p>
                          <p className="text-[10px] text-white/40 mt-1">Reward: {m.reward} CC</p>
                       </div>
                    </div>
                    <div className="h-6 w-6 rounded-full border border-white/10 flex items-center justify-center">
                       <Lock size={10} className="text-white/20" />
                    </div>
                 </div>
               ))}
            </div>
          </motion.div>
        )}

        {state === 'INSTRUCTIONS' && (
          <motion.div key="instr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto bg-black/95 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 w-[500px]">
            <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
            <h2 className="text-4xl font-black text-white mb-8">BEYOND PROTOCOLS</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                 <div className="bg-white text-black p-3 rounded-xl font-bold text-xs h-fit min-w-[80px] text-center">SPACE</div>
                 <div>
                    <h4 className="text-white font-bold mb-1">REVERSE GRAVITY</h4>
                    <p className="text-xs text-white/40">Invert your dimensional alignment to navigate through quantum obstacles.</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 <div className="bg-white/10 text-white p-3 rounded-xl font-bold text-xs h-fit min-w-[80px] text-center">SHIFT</div>
                 <div>
                    <h4 className="text-white font-bold mb-1">DIMENSION DASH</h4>
                    <p className="text-xs text-white/40">Burst forward into the next spatial fold to escape tight situations.</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 <div className="bg-purple-500/20 text-purple-400 p-3 rounded-xl h-fit">
                    <Sparkles size={20} />
                 </div>
                 <div>
                    <h4 className="text-white font-bold mb-1">RESONANCE COMBO</h4>
                    <p className="text-xs text-white/40">Collecting crystals in quick succession stabilizes your score multiplier.</p>
                 </div>
              </div>
            </div>
          </motion.div>
        )}

        {state === 'LEADERBOARD' && (
           <motion.div key="leader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto bg-black/95 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 w-[500px]">
              <button onClick={() => onNavigate('START')} className="text-white/40 hover:text-white flex items-center gap-2 text-xs mb-6 transition-colors"><ChevronLeft size={14}/> BACK</button>
              <h2 className="text-4xl font-black text-white mb-8">RANK STATUS</h2>
              <div className="space-y-4">
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center">
                  <span className="text-white/40 font-mono text-sm uppercase tracking-widest">Personal Best</span>
                  <span className="text-cyan-400 text-2xl font-black font-mono">{stats.highScore}</span>
                </div>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-white/40 text-sm font-mono uppercase tracking-widest">Rank Progress</span>
                      <span className="text-purple-400 font-bold uppercase text-xs">Tier {(Math.floor(stats.xp / 1000) + 1)}</span>
                   </div>
                   <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500" style={{ width: `${(stats.xp % 1000) / 10}%` }} />
                   </div>
                </div>
                <p className="text-center text-[8px] text-white/20 mt-8 uppercase tracking-[0.4em]">Linking to global mainframe...</p>
              </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const GameHUD: React.FC<{ stats: GameStats; powerUps: any }> = ({ stats, powerUps }) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between font-mono">
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-3xl flex flex-col min-w-[120px]">
            <span className="text-[8px] text-cyan-500 font-bold uppercase mb-1 tracking-widest">Quantum Resonance</span>
            <span className="text-4xl text-white font-black leading-none">{stats.score}</span>
          </div>
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-3xl flex flex-col min-w-[80px]">
            <span className="text-[8px] text-cyan-500 font-bold uppercase mb-1 tracking-widest">Survival</span>
            <span className="text-2xl text-white font-black leading-none">{Math.floor(stats.survivalTime / 1000)}s</span>
          </div>
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-3xl flex flex-col min-w-[80px]">
            <span className="text-[8px] text-cyan-500 font-bold uppercase mb-1 tracking-widest">Sect. Dist</span>
            <span className="text-xl text-white font-bold leading-none">{stats.distance}M</span>
          </div>
        </div>

        <div className="flex gap-4">
          {stats.activeEvent !== 'NONE' && (
             <motion.div initial={{ scale: 0.8 }} animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity }} className="bg-red-500/20 border border-red-500/40 p-4 rounded-3xl flex flex-col items-center justify-center min-w-[100px]">
                <span className="text-[8px] text-red-500 font-bold uppercase mb-1">DANGER</span>
                <span className="text-[10px] text-white font-bold text-center leading-none tracking-tighter uppercase">{stats.activeEvent.replace('_', ' ')}</span>
             </motion.div>
          )}
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-3xl flex items-center gap-3">
             {[...Array(3)].map((_, i) => (
                <Heart key={i} size={20} className={i < stats.lives ? "fill-red-500 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "text-white/10"} />
             ))}
          </div>
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 px-6 rounded-3xl flex flex-col items-end">
            <span className="text-[8px] text-purple-500 font-bold uppercase tracking-widest">Dimension</span>
            <span className="text-2xl text-white font-black leading-none">{stats.level}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-4">
            <div className="flex gap-2">
               {stats.multiplier > 1 && (
                  <motion.div initial={{ scale: 0.8, x: -20 }} animate={{ scale: 1, x: 0 }} className="bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-2 border border-purple-400/50">
                    <Sparkles size={14}/> X{stats.multiplier.toFixed(1)} COMBO
                  </motion.div>
               )}
               {stats.crystals > 0 && (
                  <div className="bg-cyan-600 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border border-cyan-400/50">
                     <Star size={14}/> {stats.crystals} CRYSTALS
                  </div>
               )}
            </div>
            
            <div className="bg-black/60 backdrop-blur-md border border-white/10 p-5 rounded-[2rem] min-w-[250px]">
               <div className="flex justify-between items-center mb-2">
                  <span className="text-[8px] text-cyan-500 font-bold uppercase tracking-widest">Engine Load / XP</span>
                  <span className="text-[10px] text-white/40">{Math.floor(stats.speed * 10)}%</span>
               </div>
               <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-1">
                  <motion.div className="h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" initial={{ width: 0 }} animate={{ width: `${(stats.speed / 18) * 100}%` }} />
               </div>
               <div className="w-full h-1 bg-purple-500/20 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" initial={{ width: 0 }} animate={{ width: `${stats.levelProgress * 100}%` }} />
               </div>
               <div className="w-full h-1 bg-cyan-500/20 rounded-full overflow-hidden mt-1 opacity-40">
                  <motion.div className="h-full bg-cyan-400" initial={{ width: 0 }} animate={{ width: `${(stats.xp % 1000) / 10}%` }} />
               </div>
            </div>
        </div>

        <div className="flex gap-2 pb-2">
           {Object.entries(powerUps).map(([key, val]: [any, any]) => (
              val > 0 && (
                <motion.div key={key} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl text-white text-xs font-black flex items-center gap-3 backdrop-blur-xl shadow-2xl">
                   <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                   <span className="tracking-widest">{key.toUpperCase()}</span>
                   <span className="text-cyan-400 font-mono">{(val/1000).toFixed(1)}s</span>
                </motion.div>
              )
           ))}
        </div>
      </div>
    </div>
  );
};
