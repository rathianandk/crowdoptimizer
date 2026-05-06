import { motion, AnimatePresence } from "motion/react";
import { Terminal, BrainCircuit, MessageSquare, Cpu } from "lucide-react";
import { AgentThought } from "../types";

interface Props {
  thoughts: AgentThought[];
}

export function ReasoningTracePanel({ thoughts }: Props) {
  return (
    <div className="fixed top-2 right-2 w-64 flex flex-col gap-4 pointer-events-none select-none items-end">
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-950/60 backdrop-blur-md border border-sky-500/30 rounded-full w-fit">
        <BrainCircuit className="w-4 h-4 text-sky-400 animate-pulse" />
        <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest font-bold">Agent Trace</span>
      </div>

      <div className="bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-56">
        {/* Header */}
        <div className="px-4 py-2 border-b border-white/5 bg-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/40 font-mono">AGENT_COMM_LINK_v2</span>
          </div>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
          </div>
        </div>

        {/* Trace List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence initial={false}>
            {thoughts.map((thought) => (
              <motion.div
                key={thought.id}
                initial={{ opacity: 0, x: 20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-1 text-right"
              >
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-[8px] font-mono text-white/20">
                    {new Date(thought.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="text-[10px] font-bold text-white/60 tracking-wider">
                    {thought.agentName}
                  </span>
                  <AgentIcon role={thought.role} />
                </div>
                <div className="pr-6">
                  <p className="text-xs text-sky-300/90 font-mono leading-relaxed">
                    {thought.content}
                    <span className="text-sky-500 ml-2 opacity-50">&lt;</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {thoughts.length === 0 && (
            <div className="h-full flex items-center justify-center opacity-20 flex-col gap-2">
              <Cpu className="w-8 h-8 text-white" />
              <span className="text-[10px] font-mono uppercase tracking-tighter">Initializing neural link...</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-sky-500/5 border-t border-white/5">
          <div className="flex items-center gap-2 animate-pulse">
            <div className="w-1 h-1 rounded-full bg-sky-400" />
            <span className="text-[8px] text-sky-400 font-mono uppercase tracking-widest">Awaiting system input...</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentIcon({ role }: { role: AgentThought['role'] }) {
  switch (role) {
    case 'Analyzer':
      return <Cpu className="w-3 h-3 text-emerald-400" />;
    case 'Planner':
      return <MessageSquare className="w-3 h-3 text-sky-400" />;
    case 'Strategist':
      return <BrainCircuit className="w-3 h-3 text-orange-400" />;
    default:
      return null;
  }
}
