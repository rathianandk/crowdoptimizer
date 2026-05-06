import { useCallback, useEffect, useRef, useState } from "react";
import { FIBONACCI } from "../constants";
import { Person, StallData, AgentThought } from "../types";

const INITIAL_STALLS: StallData[] = [
  { id: '1', queueId: 'Q-001', position: [0, 0.5, 0], queueCount: 5, capacity: 20 },
  { id: '2', queueId: 'Q-002', position: [10, 0.5, 10], queueCount: 8, capacity: 20 },
  { id: '3', queueId: 'Q-003', position: [-15, 0.5, 5], queueCount: 12, capacity: 20 },
];

export function useSimulation() {
  const [stalls, setStalls] = useState<StallData[]>(INITIAL_STALLS);
  const [people, setPeople] = useState<Person[]>([]);
  const [efficiency, setEfficiency] = useState(0.85);
  const [selectedStallId, setSelectedStallId] = useState<string | null>(null);
  const [hoveredStallId, setHoveredStallId] = useState<string | null>(null);
  const [thoughts, setThoughts] = useState<AgentThought[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const fibIndex = useRef(3); // Start after first few small fib numbers
  const lastUpdate = useRef(0);
  const lastThoughtTime = useRef(0);

  const addThought = useCallback((role: AgentThought['role'], content: string) => {
    const roles = {
      Analyzer: 'A-EYE',
      Planner: 'ARC-NAV',
      Strategist: 'CORE-S'
    };
    const names = ['ALPHA', 'BETA', 'GAMMA', 'DELTA', 'EPSILON'];
    const agentName = `${roles[role]}_${names[Math.floor(Math.random() * names.length)]}`;
    
    const newThought: AgentThought = {
      id: Math.random().toString(36),
      agentName,
      role,
      content,
      timestamp: Date.now()
    };
    setThoughts(prev => [newThought, ...prev].slice(0, 8));
  }, []);

  // Initialize people
  useEffect(() => {
    const initialPeople: Person[] = Array.from({ length: 150 }).map((_, i) => {
      const stall = INITIAL_STALLS[Math.floor(Math.random() * INITIAL_STALLS.length)];
      return {
        id: `p-${i}`,
        targetStallId: stall.id,
        position: [(Math.random() - 0.5) * 80, 0.1, (Math.random() - 0.5) * 80],
        velocity: [0, 0, 0],
      };
    });
    setPeople(initialPeople);
  }, []);

  const spawnStall = useCallback(() => {
    setStalls(prev => {
      const angle = prev.length * 2.4; // Golden angle
      const radius = prev.length * 4;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      const nextFib = FIBONACCI[fibIndex.current] || 999;
      fibIndex.current++;

      addThought('Strategist', `Resource deficit at Arc-${prev.length}. Spawning node Q-${nextFib}. Analyzing predictive Fibonacci spread.`);

      return [...prev, {
        id: `s-${prev.length + 1}`,
        queueId: `Q-${String(nextFib).padStart(3, '0')}`,
        position: [x, 0.5, z],
        queueCount: 0,
        capacity: 20,
        isNew: true
      }];
    });
  }, [addThought]);

  const updateSimulation = useCallback((time: number) => {
    const delta = time - lastUpdate.current;
    if (delta < 0.016) return; // Cap at ~60fps
    lastUpdate.current = time;

    // Reasoning loop
    if (time - lastThoughtTime.current > 4) {
      lastThoughtTime.current = time;
      const busyStall = stalls.find(s => s.queueCount > 12);
      if (busyStall) {
        addThought('Analyzer', `Density at ${busyStall.queueId} crossing Pareto threshold. Cluster analysis initialized.`);
        setTimeout(() => addThought('Planner', `Redirecting crowd vectors. Activating predictive Fibonacci spirals.`), 1500);
      } else {
        addThought('Strategist', `Steady state reached. Multi-agent consensus active. Global efficiency: ${(efficiency * 100).toFixed(1)}%.`);
      }
    }

    setPeople(prevPeople => {
      let updatedEfficiency = 0;
      
      const newPeople = prevPeople.map(person => {
        const stall = stalls.find(s => s.id === person.targetStallId);
        if (!stall) return person;

        // Steering logic
        const tx = stall.position[0] - person.position[0];
        const tz = stall.position[2] - person.position[2];
        const dist = Math.sqrt(tx * tx + tz * tz);

        const speed = 0.2;
        const vx = (tx / dist) * speed;
        const vz = (tz / dist) * speed;

        // Crowd vibration/avoidance
        const noiseX = (Math.random() - 0.5) * 0.1;
        const noiseZ = (Math.random() - 0.5) * 0.1;

        // Stop if close to stall
        const finalX = dist < 2 ? person.position[0] : person.position[0] + vx + noiseX;
        const finalZ = dist < 2 ? person.position[2] : person.position[2] + vz + noiseZ;

        return {
          ...person,
          position: [finalX, 0.1, finalZ] as [number, number, number],
          velocity: [vx, 0, vz] as [number, number, number]
        };
      });

      // AI Optimization: Reassign if a stall is too busy
      const stallCounts: Record<string, number> = {};
      stalls.forEach(s => stallCounts[s.id] = 0);
      newPeople.forEach(p => stallCounts[p.targetStallId]++);

      // If efficiency is low or stall overloaded, spawn or reassign
      const busyStall = stalls.find(s => stallCounts[s.id] > s.capacity);
      if (busyStall && Math.random() > 0.95) {
        spawnStall();
      }

      // Reassign people from busiest to least busy
      const sortedStalls = [...stalls].sort((a, b) => (stallCounts[a.id] || 0) - (stallCounts[b.id] || 0));
      const leastBusy = sortedStalls[0];
      const busiest = sortedStalls[sortedStalls.length - 1];
      
      const optimizedPeople = newPeople.map(p => {
        const currentStallCount = stallCounts[p.targetStallId];
        
        // Reassignment logic - trigger if current stall is busy AND there is a much better option
        const isCurrentlySlow = currentStallCount > 15;
        const potentialSavings = (currentStallCount - (stallCounts[leastBusy.id] || 0)) * 0.5; // Simple heuristic: 0.5m per person
        
        if (isCurrentlySlow && potentialSavings > 2 && Math.random() > 0.99) {
          // Trigger the specific requested notification
          if (!notification) {
            setNotification(`⚡ Faster option available — switch to Queue ${leastBusy.queueId} (${Math.floor(potentialSavings)} min saved)`);
            setTimeout(() => setNotification(null), 5000);
            addThought('Planner', `Redirecting agent cluster from ${p.targetStallId} to ${leastBusy.id} for ${Math.floor(potentialSavings)}m optimization.`);
          }
          return { ...p, targetStallId: leastBusy.id, isTransitioning: true };
        }

        // Arrival logic to clear transitioning state
        if (p.isTransitioning) {
          const stall = stalls.find(s => s.id === p.targetStallId);
          if (stall) {
            const dx = stall.position[0] - p.position[0];
            const dz = stall.position[2] - p.position[2];
            if (Math.sqrt(dx * dx + dz * dz) < 3) {
              return { ...p, isTransitioning: false };
            }
          }
        }
        
        return p;
      });


      // Update stall data with actual counts
      setStalls(prev => prev.map(s => ({ ...s, queueCount: stallCounts[s.id] || 0 })));

      return optimizedPeople;
    });

    setEfficiency(0.8 + Math.random() * 0.15);
  }, [stalls, spawnStall]);

  const addPerson = useCallback(() => {
    setPeople(prev => {
      const stall = stalls[Math.floor(Math.random() * stalls.length)];
      const newPerson: Person = {
        id: `p-manual-${Date.now()}-${prev.length}`,
        targetStallId: stall.id,
        position: [(Math.random() - 0.5) * 100, 0.1, (Math.random() - 0.5) * 100],
        velocity: [0, 0, 0],
      };
      return [...prev, newPerson];
    });
    addThought('Strategist', 'Manual influx detected. Recalculating crowd density models.');
  }, [stalls, addThought]);

  const removePerson = useCallback(() => {
    setPeople(prev => {
      if (prev.length === 0) return prev;
      return prev.slice(0, prev.length - 20); // Remove in chunks for visible impact
    });
    addThought('Strategist', 'System offloading. Reducing active agent count.');
  }, [addThought]);

  const removeStall = useCallback(() => {
    setStalls(prev => {
      if (prev.length <= 1) return prev;
      addThought('Planner', `Decommissioning node ${prev[prev.length - 1].queueId}. Re-routing traffic.`);
      return prev.slice(0, -1);
    });
  }, [addThought]);

  const avgWaitTime = Math.round(stalls.reduce((acc, s) => acc + (s.queueCount / 5), 0) / (stalls.length || 1));

  return { 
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
    addStall: spawnStall,
    removeStall
  };
}
