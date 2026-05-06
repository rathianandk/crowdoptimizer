/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FestivalStage } from "./components/FestivalStage";
import { UIOverlay } from "./components/UIOverlay";
import { StallDetailsPanel } from "./components/StallDetailsPanel";
import { ReasoningTracePanel } from "./components/ReasoningTracePanel";
import { useSimulation } from "./hooks/useSimulation";

export default function App() {
  const { 
    stalls, 
    people, 
    efficiency, 
    avgWaitTime,
    selectedStallId, 
    setSelectedStallId, 
    hoveredStallId, 
    setHoveredStallId, 
    thoughts, 
    notification,
    updateSimulation,
    addPerson,
    removePerson,
    addStall,
    removeStall
  } = useSimulation();

  const selectedStall = stalls.find(s => s.id === selectedStallId) || null;

  return (
    <div className="w-full h-screen bg-slate-950 overflow-hidden relative">
      {/* 3D Scene */}
      <FestivalStage 
        stalls={stalls} 
        people={people} 
        selectedStallId={selectedStallId}
        onSelectStall={setSelectedStallId}
        hoveredStallId={hoveredStallId}
        onHoverStall={setHoveredStallId}
        onUpdate={updateSimulation} 
      />

      {/* 2D UI Overlay */}
      <UIOverlay 
        efficiency={efficiency} 
        avgWaitTime={avgWaitTime}
        crowdCount={people.length} 
        stallCount={stalls.length} 
        notification={notification}
        onAddPerson={addPerson}
        onRemovePerson={removePerson}
        onAddStall={addStall}
        onRemoveStall={removeStall}
      />

      {/* Multi-Agent Reasoning */}
      <ReasoningTracePanel thoughts={thoughts} />

      {/* Stall Detail Panel */}
      <StallDetailsPanel 
        stall={selectedStall} 
        onClose={() => setSelectedStallId(null)} 
      />

      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.05)_0%,transparent_70%)]" />
    </div>
  );
}

