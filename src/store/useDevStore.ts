import { create } from 'zustand';
import { SimulatedErrorMode } from '@/api/contracts';
import { mockConfig } from '@/api/mockClient';

interface DevState {
  latencyMs: number;
  errorMode: SimulatedErrorMode;
  switcherOpen: boolean;
  setLatencyMs: (ms: number) => void;
  setErrorMode: (mode: SimulatedErrorMode) => void;
  setSwitcherOpen: (open: boolean) => void;
}

export const useDevStore = create<DevState>((set) => ({
  latencyMs: mockConfig.latencyMs,
  errorMode: mockConfig.errorMode,
  switcherOpen: false,
  setLatencyMs: (latencyMs) => {
    mockConfig.latencyMs = latencyMs;
    set({ latencyMs });
  },
  setErrorMode: (errorMode) => {
    mockConfig.errorMode = errorMode;
    set({ errorMode });
  },
  setSwitcherOpen: (switcherOpen) => set({ switcherOpen }),
}));
