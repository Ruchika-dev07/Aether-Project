import { create } from 'zustand';

export type Mode = 'reality' | 'future' | 'alternative';
export type AppMode = 'universe' | 'matchbuddy';

export interface Shockwave {
  id: string;
  origin: [number, number, number];
  color: string;
  label: string;
  createdAt: number;
}

export interface EchoRing {
  id: string;
  position: [number, number, number];
  color: string;
  radius: number;
  rotation: [number, number, number];
}

interface AetherState {
  // App-level mode
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;

  // Universe sub-mode
  mode: Mode;
  setMode: (mode: Mode) => void;

  hoveredNode: string | null;
  setHoveredNode: (node: string | null) => void;
  selectedNode: string | null;
  setSelectedNode: (node: string | null) => void;
  momentum: number;
  setMomentum: (momentum: number) => void;
  showOpening: boolean;
  setShowOpening: (show: boolean) => void;

  // Match DNA panel
  matchDnaOpen: boolean;
  setMatchDnaOpen: (open: boolean) => void;

  // Freeze Time
  frozen: boolean;
  setFrozen: (frozen: boolean) => void;

  // Become the Ball
  insideBall: boolean;
  setInsideBall: (inside: boolean) => void;

  // Shockwaves — from goals/cards/key events
  shockwaves: Shockwave[];
  addShockwave: (sw: Omit<Shockwave, 'id' | 'createdAt'>) => void;
  removeShockwave: (id: string) => void;

  // Echo Rings — permanent event history
  echoRings: EchoRing[];
  addEchoRing: (ring: Omit<EchoRing, 'id'>) => void;

  // Space Vision mode
  spaceVisionActive: boolean;
  setSpaceVisionActive: (active: boolean) => void;

  // Opportunity mode — nodes drift toward football
  opportunityMode: boolean;
  setOpportunityMode: (active: boolean) => void;

  // Guided demo
  demoRunning: boolean;
  setDemoRunning: (running: boolean) => void;
  demoStep: number;
  setDemoStep: (step: number) => void;
}

let uid = 0;
const nextId = () => `${++uid}`;

export const useAetherState = create<AetherState>((set) => ({
  appMode: 'universe',
  setAppMode: (appMode) => set({ appMode }),

  mode: 'reality',
  setMode: (mode) => set({ mode }),
  hoveredNode: null,
  setHoveredNode: (hoveredNode) => set({ hoveredNode }),
  selectedNode: null,
  setSelectedNode: (selectedNode) => set({ selectedNode }),
  momentum: 0.2,
  setMomentum: (momentum) => set({ momentum }),
  showOpening: true,
  setShowOpening: (showOpening) => set({ showOpening }),

  matchDnaOpen: false,
  setMatchDnaOpen: (matchDnaOpen) => set({ matchDnaOpen }),

  frozen: false,
  setFrozen: (frozen) => set({ frozen }),

  insideBall: false,
  setInsideBall: (insideBall) => set({ insideBall }),

  shockwaves: [],
  addShockwave: (sw) =>
    set((s) => ({
      shockwaves: [...s.shockwaves, { ...sw, id: nextId(), createdAt: Date.now() }],
    })),
  removeShockwave: (id) =>
    set((s) => ({ shockwaves: s.shockwaves.filter((w) => w.id !== id) })),

  echoRings: [],
  addEchoRing: (ring) =>
    set((s) => ({
      echoRings: [...s.echoRings.slice(-15), { ...ring, id: nextId() }],
    })),

  spaceVisionActive: false,
  setSpaceVisionActive: (spaceVisionActive) => set({ spaceVisionActive }),

  opportunityMode: false,
  setOpportunityMode: (opportunityMode) => set({ opportunityMode }),

  demoRunning: false,
  setDemoRunning: (demoRunning) => set({ demoRunning }),
  demoStep: 0,
  setDemoStep: (demoStep) => set({ demoStep }),
}));
