export interface StallData {
  id: string;
  queueId: string;
  position: [number, number, number];
  queueCount: number;
  capacity: number;
  isNew?: boolean;
}

export interface Person {
  id: string;
  targetStallId: string;
  position: [number, number, number];
  velocity: [number, number, number];
  isTransitioning?: boolean;
}

export interface AgentThought {
  id: string;
  agentName: string;
  role: 'Analyzer' | 'Planner' | 'Strategist';
  content: string;
  timestamp: number;
}

export interface SimulationState {
  stalls: StallData[];
  people: Person[];
  efficiency: number;
  selectedStallId: string | null;
  thoughts: AgentThought[];
}
