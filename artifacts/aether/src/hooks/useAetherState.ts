import { create } from 'zustand';

export type Mode = 'reality' | 'future' | 'alternative';

interface AetherState {
  mode: Mode;
  setMode: (mode: Mode) => void;
  hoveredNode: string | null;
  setHoveredNode: (node: string | null) => void;
  selectedNode: string | null;
  setSelectedNode: (node: string | null) => void;
  momentum: number; // -1 to 1
  setMomentum: (momentum: number) => void;
  showOpening: boolean;
  setShowOpening: (show: boolean) => void;
}

export const useAetherState = create<AetherState>((set) => ({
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
}));
