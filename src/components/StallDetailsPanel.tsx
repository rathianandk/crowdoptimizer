import { motion, AnimatePresence } from "motion/react";
import { X, Users, BarChart3, Clock, TrendingUp } from "lucide-react";
import { StallData } from "../types";
import { THEME } from "../constants";

interface Props {
  stall: StallData | null;
  onClose: () => void;
}

export function StallDetailsPanel({ stall, onClose }: Props) {
  return (
    <AnimatePresence>
      {stall && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          className="fixed top-8 right-8 w-80 bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl pointer-events-auto"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 bg-gradient-to-r from-sky-500/10 to-transparent flex justify-between items-center">
            <div>
              <h2 className="text-white font-bold text-xl tracking-tight">{stall.queueId}</h2>
              <p className="text-sky-400/60 text-[10px] font-mono font-bold tracking-widest uppercase">Dynamic Queue Node</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stats Grid */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <DetailStat 
                label="Current Queue" 
                value={stall.queueCount} 
                icon={<Users className="w-4 h-4 text-sky-400" />} 
              />
              <DetailStat 
                label="Capacity" 
                value={stall.capacity} 
                icon={<BarChart3 className="w-4 h-4 text-emerald-400" />} 
              />
              <DetailStat 
                label="Wait Time" 
                value={`${Math.ceil(stall.queueCount / 5)}m`} 
                icon={<Clock className="w-4 h-4 text-orange-400" />} 
              />
              <DetailStat 
                label="Status" 
                value={stall.queueCount > 15 ? "Congested" : "Optimal"} 
                icon={<TrendingUp className="w-4 h-4 text-sky-400" />} 
              />
            </div>

            {/* Capacity Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-white/40">Load Intensity</span>
                <span className="text-sky-400">{Math.round((stall.queueCount / stall.capacity) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((stall.queueCount / stall.capacity) * 100, 100)}%` }}
                  className="h-full bg-gradient-to-r from-sky-500 to-sky-400"
                />
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-sky-500/5 border border-sky-400/20 p-4 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-sky-400">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">AI Optimizer Insights</span>
              </div>
              <p className="text-xs text-white/70 leading-relaxed italic">
                {stall.queueCount > 15 
                  ? "Node experiencing high volatility. Recommending redirection to adjacent Fibonacci arcs."
                  : "Flow stability confirmed. Queue efficiency within optimal Fibonacci parameters."}
              </p>
            </div>
          </div>

          {/* Footer - System Info */}
          <div className="px-6 py-4 bg-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-3 h-3 text-white/20" />
              <span className="text-[10px] text-white/20 font-mono">NODE_HASH: {Math.random().toString(16).slice(2, 10)}</span>
            </div>
            <div className="flex gap-1">
              <div className="w-1 h-1 rounded-full bg-sky-500 animate-pulse" />
              <div className="w-1 h-1 rounded-full bg-sky-500 animate-pulse delay-75" />
              <div className="w-1 h-1 rounded-full bg-sky-500 animate-pulse delay-150" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DetailStat({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-white/30">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-mono font-bold text-white tracking-tight">{value}</div>
    </div>
  );
}
