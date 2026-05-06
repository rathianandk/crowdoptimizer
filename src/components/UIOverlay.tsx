import { motion } from "motion/react";
import { Activity, Brain, Clock, Users, Plus, Minus } from "lucide-react";

interface Props {
  efficiency: number;
  avgWaitTime: number;
  crowdCount: number;
  stallCount: number;
  notification: string | null;
  onAddPerson: () => void;
  onRemovePerson: () => void;
  onAddStall: () => void;
  onRemoveStall: () => void;
}

export function UIOverlay({ 
  efficiency, 
  avgWaitTime,
  crowdCount, 
  stallCount, 
  notification,
  onAddPerson,
  onRemovePerson,
  onAddStall,
  onRemoveStall
}: Props) {
  return (
    <div className="fixed inset-0 pointer-events-none select-none p-8 font-sans">
      {/* Top Left - System Status */}
      <div className="flex flex-col gap-4">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-slate-950/60 backdrop-blur-md border border-sky-500/30 p-4 rounded-lg flex items-center gap-4 w-fit"
        >
          <div className="h-10 w-10 rounded-full bg-sky-500/20 flex items-center justify-center animate-pulse">
            <Brain className="text-sky-400 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-medium text-lg tracking-tight">AI Crowd Optimizer</h1>
          </div>
        </motion.div>

        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-2"
        >
          <StatsCard 
            label="Efficiency" 
            value={`${(efficiency * 100).toFixed(1)}%`} 
            icon={<Activity className="w-4 h-4" />}
            color="text-emerald-400"
          />
          <StatsCard 
            label="Wait Time" 
            value={`~${avgWaitTime}m`} 
            icon={<Clock className="w-4 h-4" />}
            color="text-sky-400"
          />
        </motion.div>
      </div>

      {/* Bottom Right - Real-time Logs & Controls */}
      <div className="absolute bottom-8 right-8 flex flex-col gap-4 items-end">
        <div className="bg-slate-950/60 backdrop-blur-md border border-white/10 p-3 rounded-lg w-64 text-[10px] font-mono text-white/50 space-y-1">
          <p className="text-sky-400"># SYSTEM LOGS</p>
          <p>[{new Date().toLocaleTimeString()}] Analysis: Fibonacci clusters forming at Arc-7</p>
          <p>[{new Date().toLocaleTimeString()}] Success: Stall Q-089 spawned (Predicted: +12% flow)</p>
          <p>[{new Date().toLocaleTimeString()}] Optimizing path for {Math.floor(crowdCount * 0.2)} agents...</p>
        </div>
        
        <div className="flex gap-4 pointer-events-auto">
          {/* Crowd Controls */}
          <div className="flex items-center gap-3 bg-black/40 pr-2 pl-3 py-1.5 rounded-full border border-white/5 backdrop-blur-sm group hover:border-sky-500/30 transition-colors">
            <Users className="w-4 h-4 text-white/60" />
            <span className="text-white/80 text-sm font-medium tabular-nums min-w-[3ch]">{crowdCount}</span>
            <div className="flex items-center gap-1 border-l border-white/10 pl-2">
              <button 
                onClick={onRemovePerson}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                title="Remove People"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button 
                onClick={onAddPerson}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-emerald-500/20 text-white/40 hover:text-emerald-400 transition-colors"
                title="Add Person"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Stall Controls */}
          <div className="flex items-center gap-3 bg-black/40 pr-2 pl-3 py-1.5 rounded-full border border-white/5 backdrop-blur-sm group hover:border-orange-500/30 transition-colors">
            <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="text-white/80 text-sm font-medium tabular-nums">{stallCount} Stalls</span>
            <div className="flex items-center gap-1 border-l border-white/10 pl-2">
              <button 
                onClick={onRemoveStall}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-orange-500/20 text-white/40 hover:text-orange-400 transition-colors"
                title="Remove Stall"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button 
                onClick={onAddStall}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-orange-500/20 text-white/40 hover:text-orange-400 transition-colors"
                title="Add Stall"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Central Notification for Spawn or Rebalancing */}
      <motion.div
        key={notification || stallCount}
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: (notification || stallCount > 3) ? 1 : 0, y: 0, scale: 1 }}
        className="absolute top-8 left-1/2 -translate-x-1/2"
      >
        <div className={`
          backdrop-blur-xl px-8 py-3 rounded-2xl font-mono text-sm shadow-2xl flex items-center gap-3 border
          ${notification ? 'bg-amber-500/10 border-amber-400/50 text-amber-400 shadow-amber-500/20' : 'bg-sky-500/10 border-sky-400/50 text-sky-400 shadow-sky-500/20'}
        `}>
          {notification || `AI Suggestion: Ideal balance at Arc-${stallCount} reached. Monitoring flow.`}
        </div>
      </motion.div>
    </div>
  );
}

function StatsCard({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-slate-900/40 border border-white/5 p-3 rounded-lg">
      <div className="flex items-center gap-2 text-white/40 mb-1">
        {icon}
        <span className="text-[10px] uppercase tracking-wider font-bold">{label}</span>
      </div>
      <div className={cn("text-xl font-mono font-bold", color)}>{value}</div>
    </div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}
